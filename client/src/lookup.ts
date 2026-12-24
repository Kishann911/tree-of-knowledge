import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { lintPattern, riskyCard, scanFields } from "@tree/sanitizer";
import { type Card, LocalCardSchema } from "@tree/schema";
import { bundledPacksDir, treeHome, userPacksDir } from "./paths.js";

/** How a card was found, from most to least certain. */
export type MatchLevel = "exact" | "family" | "pattern" | "code" | "keywords" | "written";

export interface CardMatch {
	card: Card;
	match: MatchLevel;
}

/** Where a card came from: the project's pack, the user's own packs, or the plugin. */
export type CardSource = "project" | "user" | "bundled";

export interface CardOrigin {
	source: CardSource;
	file: string;
	/** For cards shipped with the plugin: the seed file and the area it belongs to. */
	seed?: string;
	area?: string;
}

const origins = new WeakMap<Card, CardOrigin>();

export function originOf(card: Card): CardOrigin | undefined {
	return origins.get(card);
}

interface PackFile {
	cards: unknown[];
	seed?: string;
	area?: string;
}

async function readPack(path: string): Promise<PackFile | null> {
	try {
		const pack = JSON.parse(await readFile(path, "utf-8")) as Partial<PackFile> | null;
		return pack && Array.isArray(pack.cards) ? (pack as PackFile) : null;
	} catch {
		return null;
	}
}

async function packFiles(dir: string): Promise<string[]> {
	try {
		return (await readdir(dir))
			.filter((f) => f.endsWith(".json") && f !== "manifest.json")
			.sort()
			.map((f) => join(dir, f));
	} catch {
		return [];
	}
}

// Retired cards and solutions stay in a pack for the record but are never shown.
const RETIRED = new Set(["quarantined", "archived", "superseded"]);

export function activeSolutions(card: Card): Card["solutions"] {
	return card.solutions.filter((s) => s.status !== "deprecated" && s.status !== "quarantined");
}

function isUsable(card: Card): boolean {
	return !RETIRED.has(card.status) && activeSolutions(card).length > 0;
}

/**
 * A card someone wrote or saved by hand. Anyone could have written it, so it is checked here:
 * a card that is malformed, contains a secret or reads as instructions to the agent is skipped,
 * and a pattern that could hang the hook is dropped. Returns the card or why it was skipped.
 */
function checkLocalCard(raw: unknown, file: string, index: number): Card | string {
	if (!raw || typeof raw !== "object" || Array.isArray(raw))
		return `cards[${index}] is not an object`;
	const input = raw as Record<string, unknown>;
	// A card without an ID still needs one that stays the same, so it is shown once per session.
	const id =
		typeof input.id === "string" && input.id
			? input.id
			: `local-${createHash("sha256")
					.update(`${file}\n${String(input.title)}`)
					.digest("hex")
					.slice(0, 12)}`;
	const parsed = LocalCardSchema.safeParse({ ...input, id });
	if (!parsed.success) {
		const [issue] = parsed.error.issues;
		return `cards[${index}].${issue.path.join(".")}: ${issue.message}`;
	}
	const card = parsed.data as Card;
	const { secrets, injection } = scanFields(card);
	if (secrets.length > 0) return `cards[${index}] contains a secret (${secrets[0].type})`;
	if (injection.length > 0) return `cards[${index}] contains instructions to the agent`;
	// A project's cards come with the code, from whoever wrote it, and agents may follow them.
	const risky = riskyCard(card);
	if (risky) return `cards[${index}] has a command that ${risky}`;
	if (card.match) {
		const patterns = card.match.patterns.filter((p) => lintPattern(p).ok);
		if (patterns.length < card.match.patterns.length) {
			console.error(
				`[tree-of-knowledge] ${file}: cards[${index}]: dropped a pattern that could hang the search`,
			);
		}
		card.match = patterns.length > 0 ? { ...card.match, patterns } : undefined;
	}
	const code = card.code;
	if (code && [...code.patterns, ...code.files].some((p) => !lintPattern(p).ok)) {
		return `cards[${index}] has a code pattern that could hang the search`;
	}
	return card;
}

async function readLocalPacks(files: string[], source: CardSource): Promise<Card[]> {
	const cards: Card[] = [];
	for (const file of files) {
		const pack = await readPack(file);
		if (!pack) continue;
		const skipped: string[] = [];
		pack.cards.forEach((raw, i) => {
			const checked = checkLocalCard(raw, file, i);
			if (typeof checked === "string") skipped.push(checked);
			else if (isUsable(checked)) {
				origins.set(checked, { source, file });
				cards.push(checked);
			}
		});
		if (skipped.length > 0) {
			console.error(
				`[tree-of-knowledge] Skipped ${skipped.length} card(s) in ${file}: ${skipped.join("; ")}`,
			);
		}
	}
	return cards;
}

/** Bundled packs were validated when the plugin was built, so they are only read. */
async function readBundledPacks(dir: string, prefix = ""): Promise<Card[]> {
	const cards: Card[] = [];
	for (const file of await packFiles(dir)) {
		if (!basename(file).startsWith(prefix)) continue;
		const pack = await readPack(file);
		for (const card of (pack?.cards ?? []) as Card[]) {
			if (!isUsable(card)) continue;
			origins.set(card, { source: "bundled", file, seed: pack?.seed, area: pack?.area });
			cards.push(card);
		}
	}
	return cards;
}

/**
 * The nearest folder at or above cwd with a .tree-of-knowledge/pack.json, so a command run in a subfolder of
 * the project still finds the project's cards. Tree of Knowledge's own home folder (~/.tree-of-knowledge) does not count.
 */
export function findProjectDir(cwd: string): string | null {
	const home = resolve(treeHome());
	let dir = resolve(cwd);
	for (;;) {
		const treeDir = join(dir, ".tree-of-knowledge");
		if (treeDir !== home && existsSync(join(treeDir, "pack.json"))) return dir;
		const parent = dirname(dir);
		if (parent === dir) return null;
		dir = parent;
	}
}

/**
 * Most specific source first: the project's cards, then the user's, then the plugin's. `packs`
 * limits the plugin's cards to the packs whose file name starts with it.
 */
export async function loadCards(cwd: string, packs = ""): Promise<Card[]> {
	const projectDir = findProjectDir(cwd);
	const [project, user, bundled] = await Promise.all([
		projectDir
			? readLocalPacks([join(projectDir, ".tree-of-knowledge", "pack.json")], "project")
			: [],
		packFiles(userPacksDir()).then((files) => readLocalPacks(files, "user")),
		readBundledPacks(bundledPacksDir(), packs),
	]);
	return [...project, ...user, ...bundled];
}

const PID_RE = /^tree:([^/]+\/[^/@]+)(?:@[^/]+)?\/([^/]+)(?:\/([0-9a-f]{8}))?$/;

function parsePid(pid: string): { code: string; family: string | null } | null {
	const m = PID_RE.exec(pid);
	if (!m) return null;
	const code = `tree:${m[1]}/${m[2]}`;
	return { code, family: m[3] ? `${code}/${m[3]}` : null };
}

/** Exact PID, then the same problem on any version. */
function findSpecific(cards: Card[], pid: string): CardMatch[] {
	const target = parsePid(pid);
	return [
		...cards.filter((c) => c.pid === pid).map((card) => ({ card, match: "exact" as const })),
		...(target?.family
			? cards
					.filter((c) => c.pid !== pid && c.family === target.family)
					.map((card) => ({ card, match: "family" as const }))
			: []),
	];
}

/** Cards written for a whole error code. */
function findByCode(cards: Card[], pid: string): CardMatch[] {
	const target = parsePid(pid);
	if (!target) return [];
	return cards
		.filter((c) => c.family === target.code)
		.map((card) => ({ card, match: "code" as const }));
}

export function findByPid(cards: Card[], pid: string): CardMatch | null {
	return findSpecific(cards, pid)[0] ?? findByCode(cards, pid)[0] ?? null;
}

// Compiled once per card per process.
const compiled = new WeakMap<Card, { patterns: RegExp[]; commands: RegExp[] }>();

function regexes(card: Card): { patterns: RegExp[]; commands: RegExp[] } {
	let entry = compiled.get(card);
	if (!entry) {
		const build = (sources: string[] | undefined) =>
			(sources ?? []).flatMap((s) => {
				try {
					return [new RegExp(s, "im")];
				} catch {
					return [];
				}
			});
		entry = { patterns: build(card.match?.patterns), commands: build(card.match?.commands) };
		compiled.set(card, entry);
	}
	return entry;
}

/** Gotchas that fit code just written to a file, whatever versions they are for. */
export function findByCodeWritten(cards: Card[], path: string, text: string): Card[] {
	const file = path.replaceAll("\\", "/");
	return cards.filter(({ code }) => {
		if (!code) return false;
		try {
			return (
				code.files.some((f) => new RegExp(f).test(file)) &&
				code.patterns.some((p) => new RegExp(p, "m").test(text))
			);
		} catch {
			return false;
		}
	});
}

/** Long outputs: the error is nearly always at the start or the end. */
function clip(text: string, max = 24_000): string {
	return text.length <= max ? text : `${text.slice(0, max / 2)}\n${text.slice(-max / 2)}`;
}

const SOURCE_RANK: Record<CardSource, number> = { project: 0, user: 1, bundled: 2 };

/**
 * Cards whose patterns match the text, best first. The project's and the user's own cards come
 * before the plugin's, because someone saved them for this very error. Among the rest, the one
 * with the longest matched text wins, because a longer match is a more specific description.
 * `command` is given for failed commands and checked against the card's `commands`.
 */
export function findByPattern(cards: Card[], text: string, command?: string): Card[] {
	const haystack = clip(text);
	const hits: { card: Card; length: number; fallback: boolean; rank: number }[] = [];
	for (const card of cards) {
		const { patterns, commands } = regexes(card);
		if (patterns.length === 0) continue;
		if (command !== undefined && commands.length > 0 && !commands.some((r) => r.test(command))) {
			continue;
		}
		let best = 0;
		for (const re of patterns) {
			const m = re.exec(haystack);
			if (m && m[0].length > best) best = m[0].length;
		}
		if (best > 0) {
			const rank = SOURCE_RANK[originOf(card)?.source ?? "bundled"];
			hits.push({ card, length: best, fallback: card.match?.fallback === true, rank });
		}
	}
	return hits
		.sort(
			(a, b) => a.rank - b.rank || Number(a.fallback) - Number(b.fallback) || b.length - a.length,
		)
		.map((h) => h.card);
}

/** The line of the text where the card's longest pattern match starts, or null. */
export function matchedLine(card: Card, text: string): string | null {
	const haystack = clip(text);
	let best: RegExpExecArray | null = null;
	for (const re of regexes(card).patterns) {
		const m = re.exec(haystack);
		if (m && (!best || m[0].length > best[0].length)) best = m;
	}
	if (!best) return null;
	// A pattern can start with the line break before the message.
	const at = best.index + (/^\s*/.exec(best[0])?.[0].length ?? 0);
	const start = haystack.lastIndexOf("\n", at - 1) + 1;
	const end = haystack.indexOf("\n", at);
	return haystack.slice(start, end === -1 ? undefined : end);
}

/**
 * Every card that fits an error, best first: exact PID, the same problem on another version,
 * cards whose patterns match the output, and last cards written for the whole error code.
 * The hooks take the first one whose applies_if fits the project.
 */
export function matchErrorAll(
	cards: Card[],
	pid: string | null,
	output: string,
	command?: string,
): CardMatch[] {
	const all = [
		...(pid ? findSpecific(cards, pid) : []),
		...findByPattern(cards, output, command).map((card) => ({ card, match: "pattern" as const })),
		...(pid ? findByCode(cards, pid) : []),
	];
	return all.filter((m, i) => all.findIndex((o) => o.card === m.card) === i);
}

/** The best card for an error. */
export function matchError(
	cards: Card[],
	pid: string | null,
	output: string,
	command?: string,
): CardMatch | null {
	return matchErrorAll(cards, pid, output, command)[0] ?? null;
}

// Only plain-language text that sounds like a problem gets the keyword match.
export const PROBLEM_WORDS =
	/\b(error|errors|fail(s|ed|ing|ure)?|broken|crash(es|ed|ing)?|exception|not working|(doesn|didn)'?t work|won'?t|can'?t|cannot|unable|stuck|bug|issue|throws?|refused|denied|timeout|timed out|missing|not found|(is|are) not defined|(is|are|was|were|returns?|gets?) undefined|expired|already exists|already in use|exceeded|invalid|inconsistent|mismatch|out of memory|too many|blocked|lost|blank (page|screen)|(went|goes|turns?|turned) (black|blank|white)|keeps (crashing|restarting|failing|dying|getting|exiting)|exit(s|ed|ing)? with (code|status)|bad gateway|forbidden|unauthorized|reject(s|ed|ing)?|panic(s|ked)?)\b/i;

/** The most prose a keyword match looks at: a problem described in a few sentences. */
const MAX_PROSE = 400;

/** The most pasted text (code, logs, errors) next to it, in characters other than spaces. */
const MAX_PASTED = 200;

/** A line of code, a command's output or a log line rather than a sentence someone wrote. */
const CODE_LINE = new RegExp(
	[
		String.raw`^import\s+(?:[\w*{][\w\s{},*]*\s+from\s+)?['"]`,
		String.raw`^import\s+[\w.]+(?:\s+as\s+\w+)?(?:\s*,\s*[\w.]+(?:\s+as\s+\w+)?)*\s*$`,
		String.raw`^from\s+[\w.]+\s+import\s`,
		String.raw`^(?:export\s+)?(?:async\s+)?(?:def|function\*?)\s*\w*\s*\(`,
		String.raw`^class\s+\w+(?:\s*[(:{]|\s+extends\b)`,
		String.raw`^(?:export\s+)?(?:const|let|var)\s+[\w{[][^=]*=`,
		String.raw`^[A-Za-z_][\w.[\]'"]*\s*[-+*/]?=\s*[^=\s]`,
		String.raw`^(?:FROM|RUN|COPY|ADD|CMD|ENTRYPOINT|ENV|ARG|WORKDIR|EXPOSE|USER|VOLUME|LABEL)\s`,
		String.raw`^(?:\d{4}[-/.]\d\d[-/.]\d\d|\d\d:\d\d:\d\d|\[?(?:INFO|WARN(?:ING)?|DEBUG|TRACE|ERROR|FATAL|CRITICAL)\b)`,
		String.raw`[;{]\s*$`,
		String.raw`\S {3,}\S`,
	].join("|"),
);

/** A line of error output, such as "ImportError: ..." or "tool: error: ...". */
const ERROR_LINE =
	/^(?:[\w.$]*(?:Error|Exception|Warning)\b[^:\s]*:|(?:[\w.-]+:\s+)?(?:error|fatal|warning|panic)(?:\[\w+\])?:)/i;

/**
 * The lines a person wrote, without pasted code, stack traces or log output. Keywords are
 * matched only in these: in a pasted log or file, words such as "version", "import", "key" or
 * "permission" appear by chance and would pick a wrong card. Pasted errors are found by their
 * patterns instead.
 */
export function proseOf(text: string): string {
	const lines = text.replace(/```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)/g, "\n").split("\n");
	const prose: string[] = [];
	for (const line of lines) {
		const t = line.trim();
		// Indented lines are code or stack frames; these starts are logs, prompts and comments.
		if (!t || /^(?: {2,}|\t)/.test(line)) continue;
		if (/^(?:at |File "|Traceback|Caused by|\$ |> |#|\/\/|\d{4}-\d\d-\d\d|\[|\w+:\d+:)/.test(t))
			continue;
		// Error output such as "ImportError: ..." or "tool: error: ...". A pasted error that no
		// pattern caught has no card, and its words would only guess one.
		if (ERROR_LINE.test(t) || CODE_LINE.test(t)) continue;
		const chars = t.replace(/\s/g, "").length;
		const letters = (t.match(/\p{L}/gu) ?? []).length;
		// Parentheses and backticks are ordinary punctuation in a developer's sentence.
		const symbols = (t.match(/[{}[\];=<>\\|$#*^~]/g) ?? []).length;
		if (t.split(/\s+/).length < 3 || letters < chars * 0.55 || symbols > 3) continue;
		prose.push(t);
	}
	return prose.join("\n");
}

/**
 * The words of a problem described in a few sentences, or null when the text is long or mostly
 * pasted code, logs or errors. A pasted error that no pattern caught has no card, and a card
 * guessed from the words around it is mostly wrong.
 */
export function describedProblem(text: string): string | null {
	const prose = proseOf(text);
	const pasted = text.replace(/\s/g, "").length - prose.replace(/\s/g, "").length;
	return prose && prose.length <= MAX_PROSE && pasted <= MAX_PASTED ? prose : null;
}

/**
 * A request to write code about an error ("add handling for ECONNREFUSED") rather than a report
 * of one. Such a prompt gets a card only for error output pasted below the request. The verb
 * must take an object such as "a", "the" or "tests", because error lines can start with the same
 * words ("Parse error:", "document is not defined").
 */
export const WRITING_REQUEST =
	/^(?:(?:please|pls|can you|could you|now|also|then|let'?s|(?:i|we) (?:want|need|have) to)\s+)*(?:write|add|create|implement|handle|throw|raise|return|show|display|generate|mock|simulate|document|catch|retry|validate|parse|detect|print|emit|log|test|wrap|define|extend|support|refactor)\s+(?:a|an|the|some|this|that|these|those|my|our|its|it|them|another|more|proper|better|new|(?:error|exception) handling|handling|logic|code|support|tests?|checks?|validation|logging|retries|retry|unit tests?|integration tests?|docs|documentation|comments?)\b(?!:)/i;

// Tools that do the same job. A card for one of them is wrong for a prompt that names another.
const TOOL_GROUPS = [
	["npm", "pnpm", "yarn", "bun"],
	["pip", "poetry", "uv", "conda", "pipenv"],
	["jest", "vitest", "mocha"],
	["react", "vue", "svelte", "angular"],
	["nextjs", "nuxt", "remix", "sveltekit", "astro"],
	["postgres", "mysql", "sqlite", "mongodb"],
	["docker", "podman"],
	["webpack", "vite", "esbuild", "turbopack"],
	["github-actions", "gitlab-ci", "circleci", "jenkins"],
	["aws", "gcp", "azure"],
];

// Tags that are also everyday words in requests; on their own they do not point at one problem.
const GENERIC_TAGS = new Set([
	"api",
	"build",
	"column",
	"config",
	"data",
	"date",
	"deploy",
	"file",
	"form",
	"image",
	"install",
	"key",
	"list",
	"loop",
	"name",
	"page",
	"parse",
	"path",
	"port",
	"process",
	"query",
	"script",
	"server",
	"string",
	"test",
	"token",
	"type",
	"types",
	"update",
	"user",
	"version",
	"workflow",
]);

const STOPWORDS = new Set(
	"the a an and or of to in on for with is it my i me this that when how why what not can cant can't does doesnt don't get got have has from at by be are was error errors fail fails failed failing fix issue problem help please".split(
		" ",
	),
);

export function terms(text: string): string[] {
	return (text.toLowerCase().match(/[\p{L}\p{N}_.+#-]{2,}/gu) ?? []).filter(
		(t) => !STOPWORDS.has(t),
	);
}

// Whole words, so "err" from "npm ERR!" does not count as a hit inside "inferred".
function wordSet(text: string): Set<string> {
	return new Set(terms(text).map((t) => t.replace(/\.+$/, "")));
}

function hasWord(words: Set<string>, t: string): boolean {
	return words.has(t) || words.has(`${t}s`) || (t.endsWith("s") && words.has(t.slice(0, -1)));
}

export function searchCards(cards: Card[], query: string, limit: number): Card[] {
	const words = [...wordSet(query)];
	const indexed = cards.map((card) => ({
		card,
		title: wordSet(`${card.title} ${card.family ?? ""} ${(card.tags ?? []).join(" ")}`),
		body: wordSet(`${card.summary} ${card.root_cause ?? ""}`),
	}));
	// A rare word ("wheel") says more about which card is meant than a common one ("pip", "fails").
	const weight = new Map(
		words.map((t) => {
			const n = indexed.filter((c) => hasWord(c.title, t) || hasWord(c.body, t)).length;
			return [t, Math.log(1 + indexed.length / (1 + n))];
		}),
	);
	return indexed
		.map(({ card, title, body }) => {
			const score = words.reduce(
				(sum, t) =>
					sum + (weight.get(t) ?? 0) * ((hasWord(title, t) ? 3 : 0) + (hasWord(body, t) ? 1 : 0)),
				0,
			);
			return { card, score };
		})
		.filter((r) => r.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, limit)
		.map((r) => r.card);
}

// Words in a card's title that say nothing about what went wrong.
const PLAIN_WORDS = new Set(
	"no yes all any some more only also then there which while will would should could may might must so but if than too very just still after before into out over up down each other such same own both its our your their them they we you he she one do did done".split(
		" ",
	),
);

/**
 * Strict keyword match for prompts that describe a problem in words. A card's title says what
 * went wrong and its tags mostly name tools, so a prompt that shares only tool words with a card
 * ("windows", "docker", "copy") is about something else. A card qualifies when at least two of
 * its tags appear in the prompt and the prompt also repeats two words of its title, or one title
 * word and two specific tags of which one is rare (used by at most three cards), or four specific
 * tags. Ordinary requests and broad words like
 * "npm" stay quiet, and a card for another tool of the same kind (pnpm when the prompt says npm)
 * is skipped.
 */
export function findByTags(cards: Card[], text: string): Card | null {
	if (!PROBLEM_WORDS.test(text.replace(/`/g, ""))) return null;
	// Next.js and Node.js are the nextjs and nodejs tags, and the flag --frozen-lockfile has the
	// words frozen and lockfile.
	const words = new Set(
		terms(text).flatMap((t) => [
			t,
			...(t.includes(".") ? [t.replaceAll(".", "")] : []),
			...(t.startsWith("--")
				? t
						.slice(2)
						.split("-")
						.filter((p) => p.length >= 2)
				: []),
		]),
	);
	const spaced = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
	// A tag is in the prompt as a word or, for a hyphenated tag such as github-pages, as separate
	// words. A singular or plural form (lifetime for lifetimes) also counts as a hit, but is too
	// loose to make the match specific on its own.
	const exact = (t: string) =>
		words.has(t) || (t.includes("-") && spaced.includes(` ${t.replace(/-/g, " ")} `));
	const hasTag = (t: string) =>
		exact(t) ||
		words.has(`${t}s`) ||
		(t.length > 3 && t.endsWith("s") && words.has(t.slice(0, -1)));
	const tagSets = cards.map((card) => new Set((card.tags ?? []).map((t) => t.toLowerCase())));
	const frequency = new Map<string, number>();
	for (const tags of tagSets) {
		for (const tag of tags) frequency.set(tag, (frequency.get(tag) ?? 0) + 1);
	}
	const named = TOOL_GROUPS.map((group) => group.filter((t) => exact(t)));
	let best: { card: Card; score: number; fallback: boolean } | null = null;
	for (const [i, card] of cards.entries()) {
		const tags = tagSets[i];
		// A pnpm card for a prompt about npm, or a React card for one about Vue.
		const conflict = TOOL_GROUPS.some((group, g) => {
			const own = group.filter((t) => tags.has(t));
			return named[g].length > 0 && own.length > 0 && !own.some((t) => named[g].includes(t));
		});
		if (conflict) continue;
		const tagHits = [...tags].filter(hasTag);
		// Words of a hyphenated tag (github and actions for github-actions) are not title hits.
		const tagWords = new Set([...tags].flatMap((t) => [t, ...t.split("-")]));
		const titleHits = new Set(
			terms(card.title).filter((t) => words.has(t) && !tagWords.has(t) && !PLAIN_WORDS.has(t)),
		).size;
		// Only tags written in full, and not everyday words ("file", "build", "server"), make a
		// match specific.
		const specific = tagHits.filter(
			(t) => exact(t) && !GENERIC_TAGS.has(t) && !GENERIC_TAGS.has(t.replace(/s$/, "")),
		);
		const rare = specific.some((t) => (frequency.get(t) ?? 0) <= 3);
		if (tagHits.length < 2) continue;
		if (
			!(titleHits >= 2 || (titleHits >= 1 && specific.length >= 2 && rare) || specific.length >= 4)
		) {
			continue;
		}
		const score = tagHits.length * 2 + titleHits;
		const fallback = card.match?.fallback === true;
		// On a tie, a specific card beats a broad fallback card.
		if (!best || score > best.score || (score === best.score && best.fallback && !fallback)) {
			best = { card, score, fallback };
		}
	}
	return best?.card ?? null;
}
