import { readFile, readdir } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { type EnvironmentFacts, evaluate, gatherFacts } from "@tree/predicates";
import type { Card } from "@tree/schema";
import { cardRecords, rankByFeedback } from "../feedback.js";
import { formatCard } from "../format.js";
import { findByCodeWritten, loadCards } from "../lookup.js";
import { recordEvent, updateSession } from "../store/index.js";
import { type Harness, type HookInput, sessionIdOf } from "./payload.js";

interface Written {
	path: string;
	/** Only what was added, so code the agent is removing is not reported. */
	text: string;
}

/** Codex writes files with a patch: `*** Update File: a.js`, then lines starting with +, - or a space. */
export function readPatch(patch: string): Written[] {
	const files: Written[] = [];
	for (const line of patch.split("\n")) {
		const file = /^\*\*\* (?:Add|Update) File: (.+)$/.exec(line);
		const moved = /^\*\*\* Move to: (.+)$/.exec(line);
		const current = files.at(-1);
		if (file) files.push({ path: file[1].trim(), text: "" });
		else if (moved && current) current.path = moved[1].trim();
		else if (line.startsWith("+") && current) current.text += `${line.slice(1)}\n`;
	}
	return files;
}

export function writtenFiles(harness: Harness, input: HookInput): Written[] {
	if (harness === "antigravity") {
		const args = input.toolCall?.args;
		const text = args?.Content ?? args?.Replacement;
		return args?.Path && text && !input.error ? [{ path: args.Path, text }] : [];
	}
	const tool = input.tool_input;
	if (harness === "codex") return tool?.command ? readPatch(tool.command) : [];
	const text =
		tool?.content ?? tool?.new_string ?? tool?.edits?.map((e) => e.new_string ?? "").join("\n");
	return tool?.file_path && text ? [{ path: tool.file_path, text }] : [];
}

/** Installed and generated files. */
const NOT_SOURCE = /(?:^|\/)(?:node_modules|site-packages|\.venv|venv|vendor|dist|build|\.next)\//;
const MAX_TEXT = 400_000;
const MAX_CARDS = 2;

/** The file's folder and those above it, up to the folder the agent works in. */
function foldersOf(path: string, cwd: string): string[] {
	const root = resolve(cwd);
	const folders: string[] = [];
	let dir = dirname(path);
	const inside = !relative(root, dir).startsWith("..") && !isAbsolute(relative(root, dir));
	while (inside && dir !== root && folders.length < 12) {
		folders.push(dir);
		dir = dirname(dir);
	}
	return inside ? [...folders, root] : [dir];
}

const pythonName = (name: string) => name.toLowerCase().replace(/[-_.]+/g, "-");

/** The version that is installed, which is more certain than the range a manifest allows. */
async function installedVersion(name: string, folders: string[]): Promise<string | null> {
	for (const dir of folders) {
		try {
			const file = join(dir, "node_modules", name, "package.json");
			return JSON.parse(await readFile(file, "utf-8")).version ?? null;
		} catch {
			// Not installed here.
		}
		for (const venv of [".venv", "venv"]) {
			for (const lib of [["lib"], ["Lib", "site-packages"]]) {
				const found = await sitePackage(join(dir, venv, ...lib), name);
				if (found) return found;
			}
		}
	}
	return null;
}

async function sitePackage(lib: string, name: string): Promise<string | null> {
	let entries: string[];
	try {
		entries = await readdir(lib);
		const python = entries.find((e) => /^python3\.\d+$/.test(e));
		if (python) entries = await readdir(join(lib, python, "site-packages"));
	} catch {
		return null;
	}
	for (const entry of entries) {
		const m = /^(.+)-(\d[^-]*)\.dist-info$/.exec(entry);
		if (m && pythonName(m[1]) === pythonName(name)) return m[2];
	}
	return null;
}

/** The packages a card's condition asks about. */
function packagesIn(rule: unknown): string[] {
	if (Array.isArray(rule)) return rule.flatMap(packagesIn);
	if (!rule || typeof rule !== "object") return [];
	const { dep, ...rest } = rule as { dep?: { name: string } };
	return [...(dep ? [dep.name] : []), ...Object.values(rest).flatMap(packagesIn)];
}

/** What the project uses, from the manifests next to the file and above it. The nearest one wins. */
async function factsFor(folders: string[], packages: string[]): Promise<EnvironmentFacts> {
	const [nearest, ...above] = await Promise.all(folders.map(gatherFacts));
	const deps: Record<string, string> = {};
	for (const facts of [...above.reverse(), nearest]) Object.assign(deps, facts.deps);
	const byName = new Map(Object.entries(deps).map(([k, v]) => [pythonName(k), v]));
	for (const name of packages) {
		const version = (await installedVersion(name, folders)) ?? byName.get(pythonName(name));
		if (version) deps[name] = version;
	}
	return { ...nearest, deps };
}

/**
 * After an agent writes a file: warns about code that looks right but is wrong for the version
 * this project uses, such as an API that was removed. Models often write the older form, and it
 * can fail without any error. A card is shown only when its version condition certainly holds.
 */
export async function handleEdit(harness: Harness, input: HookInput): Promise<object> {
	const cwd = input.cwd || input.workspacePaths?.[0] || process.cwd();
	const files = writtenFiles(harness, input)
		.map((f) => ({ ...f, path: resolve(cwd, f.path) }))
		.filter((f) => f.text.length <= MAX_TEXT && !NOT_SOURCE.test(f.path.replaceAll("\\", "/")));
	if (files.length === 0) return {};

	const cards = await loadCards(cwd, "gotcha-");
	const found: { card: Card; path: string; uses: string }[] = [];
	for (const file of files) {
		const hits = findByCodeWritten(cards, file.path, file.text).filter(
			(card) => !found.some((f) => f.card.id === card.id),
		);
		if (hits.length === 0) continue;
		const packages = [...new Set(hits.flatMap((c) => packagesIn(c.applies_if)))];
		const facts = await factsFor(foldersOf(file.path, cwd), packages);
		for (const card of hits) {
			const rule = card.applies_if ?? {};
			if (Object.keys(rule).length > 0 && evaluate(rule, facts) !== "true") continue;
			const uses = packagesIn(rule)
				.flatMap((name) => (facts.deps[name] ? [`${name} ${facts.deps[name]}`] : []))
				.join(", ");
			const path = (relative(cwd, file.path) || file.path).replaceAll("\\", "/");
			found.push({ card, path, uses });
		}
	}
	if (found.length === 0) return {};

	const records = await cardRecords();
	const chosen = await updateSession(sessionIdOf(input), (session) => {
		const picked = rankByFeedback(found, records)
			.filter((f) => !session.injectedCardIds.includes(f.card.id))
			.slice(0, MAX_CARDS);
		session.injectedCardIds.push(...picked.map((f) => f.card.id));
		return picked;
	});
	if (chosen.length === 0) return {};

	const blocks: string[] = [];
	for (const { card, path, uses } of chosen) {
		const where = `File: ${path}.${uses ? ` This project uses ${uses}.` : ""}`;
		blocks.push(formatCard(card, null, "written", [where], records.get(card.id)));
		await recordEvent({
			type: "injected",
			card_id: card.id,
			pid: null,
			match: "written",
			source: "edit",
		});
	}
	const text = blocks.join("\n\n");
	if (harness === "antigravity") return { overwriteResult: `${input.result ?? ""}\n\n${text}` };
	const hookEventName = harness === "gemini" ? "AfterTool" : "PostToolUse";
	return { hookSpecificOutput: { hookEventName, additionalContext: text } };
}
