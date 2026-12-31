import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { extractPid } from "@tree/pid";
import { gatherFacts } from "@tree/predicates";
import {
	lintPattern,
	lintVerifyCmd,
	redactFields,
	riskyCard,
	sanitize,
	scanFields,
} from "@tree/sanitizer";
import { type Card, CardSchema } from "@tree/schema";
import { exampleAround, generalizeLine, pickKeyLine } from "./derive.js";
import { loadCards, matchError, originOf } from "./lookup.js";
import { userPacksDir } from "./paths.js";
import { findProject, scrubProject } from "./privacy.js";
import { type Category, suggestCategory } from "./share.js";
import { retryBusy, writeJson } from "./store/index.js";
import { withLock } from "./store/lock.js";

export interface ContributeInput {
	card: Record<string, unknown>;
	command?: string;
	error_output?: string;
	/** The line of error_output that names the problem. Tree of Knowledge builds the match pattern from it. */
	key_line?: string;
}

export type ContributeResult =
	| {
			accepted: true;
			card_id: string;
			pid?: string;
			patterns: string[];
			saved_to: string;
			/** A card that Tree of Knowledge already ships for this error. */
			covered_by?: { card_id: string; title: string };
			share: { suggested: boolean; category: Category | null; next: string };
	  }
	| { accepted: false; issues: string[] };

const reject = (issues: string[]): ContributeResult => ({ accepted: false, issues });

/** Secret values are hidden and personal data removed; the rest of the text stays as it was. */
const redact = (text: string) => sanitize({ text }).sanitizedText;

const SHARE_NEXT =
	"Tree of Knowledge has no card for this error yet. If the fix is not specific to this project, ask the user in one line whether to share it with everyone. If they agree, call kb_share with this card_id and open: true.";

export async function contribute(input: ContributeInput, cwd: string): Promise<ContributeResult> {
	if (!input.card || typeof input.card !== "object" || Array.isArray(input.card)) {
		return reject(["card must be a JSON object"]);
	}
	for (const key of ["command", "error_output", "key_line"] as const) {
		if (input[key] !== undefined && typeof input[key] !== "string") {
			return reject([`${key} must be text`]);
		}
	}

	// Each field is checked as it is. Checking the card's JSON would miss a password="..." value,
	// because JSON writes its quotes as \".
	const scan = scanFields(input.card);
	const issues = [
		...scan.secrets.map((s) => `Contains a secret (${s.type})`),
		...scan.injection.map((i) => `Contains instruction-like text (${i.type}): "${i.text}"`),
	];
	const risky = riskyCard(input.card);
	if (risky) {
		issues.push(
			`Has a command that ${risky}. Agents follow cards, so give the safe way instead, such as a package manager command or the official install page`,
		);
	}
	if (issues.length > 0) return reject(issues);
	const draft = redactFields(input.card);
	const output = input.error_output ?? "";
	const kind = draft.kind ?? "fix";
	if (kind === "fix" && !output.trim()) {
		return reject(["A fix card needs error_output: the error text, copied exactly"]);
	}

	// A fingerprint, when Tree of Knowledge knows the tool. Most errors have none and match by pattern instead.
	let ids: { pid?: string; family?: string } = {};
	if (output) {
		const facts = await gatherFacts(cwd);
		const extraction = await extractPid(
			input.command ?? "",
			output,
			{ ...facts.deps, ...facts.runtime },
			new Set(Object.keys(facts.deps)),
		);
		if (extraction) ids = { pid: extraction.pid, family: extraction.family };
	}

	let patterns: string[] = [];
	let example: string | undefined;
	// The project's folder and package names stay out of the card: they say nothing about the
	// error, and the card may be shared. Personal data goes first, as its rules need the text whole.
	const project = findProject(cwd);
	const scrub = (text: string) => scrubProject(redact(text), project);
	if (output) {
		const given = (draft.match as { patterns?: unknown } | undefined)?.patterns;
		let keyLine: string | null = null;
		if (given !== undefined) {
			if (!Array.isArray(given) || given.some((p) => typeof p !== "string")) {
				return reject(["match.patterns must be a list of regexes"]);
			}
			for (const p of given as string[]) {
				const lint = lintPattern(p);
				if (!lint.ok) issues.push(`Pattern ${p} could hang the search: ${lint.issues.join(", ")}`);
				else if (!new RegExp(p, "im").test(output)) {
					issues.push(`Pattern ${p} does not match error_output`);
				}
			}
			patterns = given as string[];
			keyLine = pickKeyLine(output);
		} else {
			const asked = input.key_line?.trim();
			if (asked && !output.includes(asked)) {
				return reject(["key_line must be one line copied exactly from error_output"]);
			}
			keyLine = asked || pickKeyLine(output);
			let problem: string | null = null;
			if (!keyLine) {
				problem =
					"No line of error_output looks like an error. Pass key_line: the line that names the problem.";
			} else {
				const derived = generalizeLine(keyLine, project.names);
				if (derived.literalWords < 2 || derived.literalChars < 12) {
					problem = `The line "${keyLine}" is too general to identify this problem. Pass key_line with a more specific line from error_output.`;
				} else if (!new RegExp(derived.pattern, "im").test(output)) {
					problem = "Could not build a pattern that matches error_output. Pass match.patterns.";
				} else {
					patterns = [derived.pattern];
				}
			}
			// A fingerprint alone also finds the card again, so only a card with neither is refused.
			if (problem && !ids.pid) issues.push(problem);
		}
		if (issues.length > 0) return reject(issues);
		example = scrub(exampleAround(output, keyLine ?? ""));
		const unmatched = patterns.filter((p) => !new RegExp(p, "im").test(example as string));
		if (unmatched.length > 0) {
			// Redaction changed the part a pattern matches, so the card could not be checked later.
			return reject([
				`Pattern ${unmatched[0]} matches error_output but not its redacted copy. Leave paths, names, hosts and numbers of this machine or project out of the pattern.`,
			]);
		}
	}

	const parsed = CardSchema.safeParse({
		kind: "fix",
		applies_if: {},
		...draft,
		...ids,
		...(patterns.length > 0
			? { match: { ...((draft.match as object | undefined) ?? {}), patterns } }
			: {}),
		...(example ? { examples: [example] } : {}),
		...(input.command ? { command: scrub(input.command) } : {}),
		id: randomUUID(),
		status: "private",
		provenance: { source: "contrib", sig: "unsigned" },
		created_at: new Date().toISOString(),
	});
	if (!parsed.success) {
		return reject(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
	}
	const card = parsed.data;
	if (card.kind === "fix" && !card.match && !card.pid) {
		return reject([
			"A fix card needs error_output, so Tree of Knowledge can recognise the error next time",
		]);
	}

	const unsafe = card.solutions.flatMap((s) =>
		s.verify
			? lintVerifyCmd(s.verify.cmd)
					.issues.filter((i) => i.severity === "error")
					.map((i) => `${s.id} verify: ${i.message}`)
			: [],
	);
	if (unsafe.length > 0) return reject(unsafe);
	// The pattern comes from the error output, which could hold a secret the card's text did not.
	const leaked = scanFields(card.match ?? {}).secrets;
	if (leaked.length > 0) {
		return reject([
			`The matched line contains a secret (${leaked[0].type}). Pass key_line with a line that has none.`,
		]);
	}

	// Does Tree of Knowledge already ship a card for this error? If not, the fix may be worth sharing.
	const bundled = (await loadCards(cwd)).filter((c) => originOf(c)?.source === "bundled");
	const covered = output ? matchError(bundled, ids.pid ?? null, output, input.command) : null;
	const category = suggestCategory(card, bundled, input.command ?? "");

	const path = join(userPacksDir(), "local.json");
	// Two sessions saving at once would otherwise both read the old file and one card would be lost.
	await withLock(path, async () => {
		await writeJson(path, { version: 1, cards: [card, ...(await readLocal(path))] });
	});
	return {
		accepted: true,
		card_id: card.id,
		pid: card.pid,
		patterns,
		saved_to: path,
		...(covered ? { covered_by: { card_id: covered.card.id, title: covered.card.title } } : {}),
		share: covered
			? {
					suggested: false,
					category,
					next: `Tree of Knowledge already has a card for this error ("${covered.card.title}"), so there is nothing to share.`,
				}
			: { suggested: true, category, next: SHARE_NEXT },
	};
}

async function readLocal(path: string): Promise<Card[]> {
	let raw: string;
	try {
		raw = await retryBusy(() => readFile(path, "utf-8"));
	} catch (err) {
		if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
		throw err;
	}
	// An unreadable or corrupt pack throws, so saving never overwrites the user's cards.
	return (JSON.parse(raw) as { cards: Card[] }).cards;
}
