import { spawn } from "node:child_process";
import type { Card } from "@tree/schema";
import { activeSolutions, originOf, terms } from "./lookup.js";
import { type Project, findProject, scrubForSharing, scrubPattern } from "./privacy.js";
import { readEvents, recordEvent } from "./store/index.js";

/** Where shared cards go. People open an issue; a maintainer adds the card to a seed file. */
export const REPO_URL = "https://github.com/Kishann911/tree-of-knowledge";
const ISSUE_FORM = `${REPO_URL}/issues/new`;

// GitHub fails a request once its link and headers together pass about 7 KB. Measured on
// 2026-12-23: with no cookies a 6,840-character link works and 6,870 fails, and a 2 KB cookie
// brings the limit under 5,500. A signed-in browser sends 2 KB or so of cookies and headers. A
// signed-out one is sent to /login?return_to=<the link, encoded again>, about 1.4 times longer.
export const MAX_LINK = 3600;
export const MAX_LOGIN_LINK = 5600;
const LOGIN = "https://github.com/login?return_to=";
export const linkFits = (url: string) =>
	url.length <= MAX_LINK && LOGIN.length + encodeURIComponent(url).length <= MAX_LOGIN_LINK;

export interface Category {
	/** The seed file the card belongs in, such as git.yaml. */
	seed: string;
	/** The area of the README's coverage chart, such as "Git, GitHub and CI". */
	area: string;
}

/** The words of a card's patterns, without the regex syntax. */
function patternWords(card: Card): string {
	return (card.match?.patterns ?? [])
		.join(" ")
		.replace(/\\[sSdDwW][+*]?/g, " ")
		.replace(/\\(.)/g, "$1");
}

/**
 * The seed file whose cards look most like this one, so the maintainer knows where it goes. The
 * cards that share the most tags and title words vote; `context` adds words such as the command.
 */
export function suggestCategory(card: Card, cards: Card[], context = ""): Category | null {
	const words = new Set(
		terms(`${card.title} ${(card.tags ?? []).join(" ")} ${patternWords(card)} ${context}`),
	);
	const scored = cards
		.flatMap((c) => {
			const origin = originOf(c);
			if (origin?.source !== "bundled" || !origin.seed || !origin.area) return [];
			const tags = (c.tags ?? []).filter((t) => words.has(t.toLowerCase())).length;
			const title = terms(c.title).filter((t) => words.has(t)).length;
			const score = tags * 2 + title;
			return score >= 2 ? [{ seed: origin.seed, area: origin.area, score }] : [];
		})
		.sort((a, b) => b.score - a.score)
		.slice(0, 8);
	const votes = new Map<string, { category: Category; total: number }>();
	for (const { seed, area, score } of scored) {
		const v = votes.get(seed) ?? { category: { seed, area }, total: 0 };
		v.total += score;
		votes.set(seed, v);
	}
	return [...votes.values()].sort((a, b) => b.total - a.total)[0]?.category ?? null;
}

const q = (s: string) => JSON.stringify(s);
const slugify = (s: string) =>
	s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 60)
		.replace(/-+$/, "");

/**
 * The card in the seed file's short YAML form (see seeds/README.md), indented to paste
 * under `cards:`. Text is double-quoted and patterns single-quoted, so no value can break the YAML.
 */
export function toSeedYaml(card: Card, category: Category | null, example?: string): string {
	const out: string[] = [];
	if (category) out.push(`# Add to seeds/${category.seed} (${category.area})`);
	out.push(`  - slug: ${slugify(card.title) || "new-card"}`, `    title: ${q(card.title)}`);
	if (card.summary) out.push(`    summary: ${q(card.summary)}`);
	if (card.match?.patterns.length) {
		out.push("    match:", ...card.match.patterns.map((p) => `      - '${p.replace(/'/g, "''")}'`));
	}
	const text = example ?? card.examples?.[0];
	if (text) {
		out.push("    example: |2", ...text.split("\n").map((l) => (l.trim() ? `      ${l}` : "")));
	}
	if (card.root_cause) out.push(`    cause: ${q(card.root_cause)}`);
	if (card.dead_ends?.length) {
		out.push("    avoid:");
		for (const d of card.dead_ends) {
			out.push(`      - tried: ${q(d.tried)}`);
			if (d.why) out.push(`        why: ${q(d.why)}`);
		}
	}
	out.push("    fixes:");
	for (const s of activeSolutions(card)) {
		out.push(
			`      - title: ${q(s.title)}`,
			"        steps:",
			...s.steps.map((t) => `          - ${q(t)}`),
		);
		if (s.limits) out.push(`        limits: ${q(s.limits)}`);
	}
	if (card.tags?.length) out.push(`    tags: [${card.tags.map(q).join(", ")}]`);
	return out.join("\n");
}

/** The fix in plain Markdown, for the issue's "What fixed it" field. */
function fixText(card: Card): string {
	const parts: string[] = [];
	if (card.root_cause) parts.push(`**Why it happens:** ${card.root_cause}`);
	for (const s of activeSolutions(card)) {
		parts.push(
			[`**${s.title}**`, ...s.steps.map((t, i) => `${i + 1}. ${t}`)].join("\n") +
				(s.limits ? `\n\nLimits: ${s.limits}` : ""),
		);
	}
	for (const d of card.dead_ends ?? []) {
		parts.push(`**Doesn't help:** ${d.tried}${d.why ? ` (${d.why})` : ""}`);
	}
	return parts.join("\n\n");
}

export interface ShareInput {
	card: Card;
	category: Category | null;
	command?: string;
	versions?: string;
	/** Where the agent runs, to find the project whose names must not be shared. */
	cwd?: string;
}

export interface ShareLink {
	url: string;
	/** The card in seed YAML when it was too long for the link, to paste into the form by hand. */
	cardYaml?: string;
}

/** The card as it may be posted publicly: without the project's names, private hosts or paths. */
function forSharing(card: Card, project: Project): Card {
	const prose = (t: string) => scrubForSharing(t, project, "prose");
	return {
		...card,
		title: prose(card.title),
		summary: card.summary && prose(card.summary),
		root_cause: card.root_cause && prose(card.root_cause),
		dead_ends: card.dead_ends?.map((d) => ({
			...d,
			tried: prose(d.tried),
			why: d.why && prose(d.why),
		})),
		solutions: card.solutions.map((s) => ({
			...s,
			title: prose(s.title),
			steps: s.steps.map(prose),
			limits: s.limits && prose(s.limits),
		})),
		tags: card.tags?.map(prose),
		examples: card.examples?.map((e) => scrubForSharing(e, project, "output")),
		...(card.match
			? {
					match: {
						...card.match,
						patterns: card.match.patterns.map((p) => scrubPattern(p, project)),
					},
				}
			: {}),
	};
}

/**
 * The fewest lines of the example that each pattern still matches. The card's YAML gets these, a
 * complete example for the tests, and the issue's Error field gets all of the output.
 */
export function minimalExample(example: string, patterns: string[]): string {
	const lines = example.split("\n");
	const keep = new Set<number>();
	for (const p of patterns) {
		const re = new RegExp(p, "im");
		let found = false;
		for (let size = 1; size <= 3 && !found; size++) {
			for (let i = 0; i + size <= lines.length && !found; i++) {
				if (re.test(lines.slice(i, i + size).join("\n"))) {
					for (let j = i; j < i + size; j++) keep.add(j);
					found = true;
				}
			}
		}
		if (!found) return example;
	}
	if (keep.size === 0) return example;
	return [...keep]
		.sort((a, b) => a - b)
		.map((i) => lines[i])
		.join("\n");
}

const cut = (text: string, max: number) =>
	text.length > max ? `${text.slice(0, max - 1)}…` : text;

/** The end of the output, where the error usually is, with the lines the patterns need. */
function lastPart(text: string, keep: number, key: string): string {
	const tail = text.slice(text.length - keep);
	const fromLine = tail.slice(tail.indexOf("\n") + 1);
	return key && !fromLine.includes(key) ? `${key}\n…\n${fromLine}` : `…\n${fromLine}`;
}

const SEE_CARD = "The cause, the steps and what not to try are in the card below.";

/**
 * A link to Tree of Knowledge's "Share a card" issue form with every field filled in, without the project's
 * names, private hosts or paths. Nothing is sent until the user opens the link, and nothing is
 * posted until they press Submit. When the card is long, the fix appears only in the card and
 * the error output is shortened; if the card still does not fit, it comes back as cardYaml.
 */
export function shareLink({ card, category, command, versions, cwd }: ShareInput): ShareLink {
	const project = findProject(cwd ?? process.cwd());
	const shown = forSharing(card, project);
	const cmd = command ? cut(scrubForSharing(command, project, "output"), 500) : undefined;
	const full = shown.examples?.[0] ?? "";
	const key = minimalExample(full, shown.match?.patterns ?? []);
	const yaml = toSeedYaml(shown, category, key);
	const fix = fixText(shown);
	const title = `[card] ${cut(shown.title, 120)}`;
	const link = (error: string, fixField: string, withCard: boolean) => {
		const params = new URLSearchParams({ template: "share-a-card.yml", title });
		if (cmd) params.set("command", cmd);
		if (error.trim()) params.set("error", error);
		params.set("fix", fixField);
		if (versions) params.set("versions", versions);
		if (category) params.set("area", `${category.area} (seeds/${category.seed})`);
		if (withCard) params.set("card", yaml);
		return `${ISSUE_FORM}?${params}`;
	};
	const errors = [
		full,
		...[1500, 1000, 600, 300].filter((n) => full.length > n).map((n) => lastPart(full, n, key)),
		cut(key, 600),
	];
	// Keep as much error output as possible: the fix text repeats the card, so it goes first.
	for (const error of errors) {
		for (const fixField of [fix, SEE_CARD]) {
			const url = link(error, fixField, true);
			if (linkFits(url)) return { url };
		}
	}
	for (const error of errors) {
		for (const n of [fix.length, 1500, 800, 400, 150]) {
			const url = link(error, cut(fix, n), false);
			if (linkFits(url)) return { url, cardYaml: yaml };
		}
	}
	return { url: link(cut(key, 200), cut(fix, 100), false), cardYaml: yaml };
}

/**
 * A link to Tree of Knowledge's "Report a card" issue form for a card that turned out wrong, without the
 * project's names, private hosts or paths in the note. Nothing is posted until the user presses
 * Submit. Null for a card Tree of Knowledge does not ship: only its author can fix it.
 */
export function reportLink(card: Card, solutionId: string, note = "", cwd = process.cwd()) {
	if (isShareable(card)) return null;
	const fix = card.solutions.find((s) => s.id === solutionId)?.title;
	const what = [
		fix ? `Fix tried: ${fix}` : "",
		cut(scrubForSharing(note, findProject(cwd), "prose"), 1200),
	];
	const params = new URLSearchParams({
		template: "card-problem.yml",
		title: `[card problem] ${card.title}`,
		card: `${card.title} (${card.id})`,
		what: what.filter(Boolean).join("\n\n"),
		versions: environmentText(),
	});
	return `${ISSUE_FORM}?${params}`;
}

/**
 * Opens the share link in the user's browser, so the agent never has to copy a long link by hand.
 * TREE_OF_KNOWLEDGE_BROWSER replaces the browser (a .js file is run with Node), which the tests use. Over SSH,
 * or on Linux without a display, a browser would open on another machine or not at all, so
 * nothing is tried there and the caller shows the link instead.
 */
export function openInBrowser(url: string): Promise<boolean> {
	if (!url.startsWith(`${ISSUE_FORM}?`)) return Promise.resolve(false);
	const custom = process.env.TREE_OF_KNOWLEDGE_BROWSER;
	const env = process.env;
	const remote = Boolean(env.SSH_CONNECTION || env.SSH_TTY);
	const headless =
		process.platform === "linux" && !env.DISPLAY && !env.WAYLAND_DISPLAY && !env.WSL_DISTRO_NAME;
	if (!custom && (remote || headless)) return Promise.resolve(false);
	const [command, args]: [string, string[]] = custom
		? /\.[cm]?js$/.test(custom)
			? [process.execPath, [custom, url]]
			: [custom, [url]]
		: process.platform === "darwin"
			? ["open", [url]]
			: process.platform === "win32"
				? ["rundll32", ["url.dll,FileProtocolHandler", url]]
				: ["xdg-open", [url]];
	return new Promise((resolve) => {
		let settled = false;
		let timer: NodeJS.Timeout | undefined;
		const done = (opened: boolean) => {
			if (!settled) {
				settled = true;
				clearTimeout(timer);
				resolve(opened);
			}
		};
		try {
			const child = spawn(command, args, { stdio: "ignore", detached: true });
			child.once("error", () => done(false));
			// An opener that fails, such as xdg-open with no browser, exits with an error at once.
			// One still running after a moment has handed the link to a browser.
			child.once("exit", (code) => done(code === 0));
			timer = setTimeout(() => {
				child.unref();
				done(true);
			}, 1500);
		} catch {
			done(false);
		}
	});
}

/** The Node version and platform, for the issue's "Versions" field. */
export function environmentText(): string {
	const os = { darwin: "macOS", win32: "Windows", linux: "Linux" }[process.platform as string];
	return `${os ?? process.platform} ${process.arch}, Node.js ${process.versions.node}`;
}

/** Whether a card can be shared: the user's own or the project's, not one Tree of Knowledge already ships. */
export function isShareable(card: Card): boolean {
	const source = originOf(card)?.source;
	return source === "user" || source === "project";
}

const REUSE_NOTE =
	"Tree of Knowledge does not ship this card yet. If its fix works again, tell the user in one line that they can share it with everyone: kb_share opens a pre-filled GitHub issue.";

/**
 * When a card saved on this machine or in the project helps again, and Tree of Knowledge ships no card for the
 * error, the agent may offer to share it. That is the moment a card has proven itself. The note
 * is added once per card, so it never nags.
 */
export async function reuseNotes(card: Card, coveredByBundled: boolean): Promise<string[]> {
	if (!isShareable(card) || coveredByBundled) return [];
	const seen = (await readEvents()).some(
		(e) => (e.type === "share_suggested" || e.type === "shared") && e.card_id === card.id,
	);
	if (seen) return [];
	await recordEvent({ type: "share_suggested", card_id: card.id });
	return [REUSE_NOTE];
}
