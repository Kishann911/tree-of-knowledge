/**
 * Builds a match pattern from real error output, so a fix can be saved for any error, including
 * the many that Tree of Knowledge cannot fingerprint (git, Docker, shell tools and more). It picks the line that
 * names the problem and turns it into a regex that matches the same error with other paths,
 * names and numbers: words stay as they are, and each part that varies becomes \S+.
 *
 * Parts that vary are always whole words separated by whitespace (\S+\s+\S+), so the pattern
 * cannot backtrack badly however long the output is.
 */

// biome-ignore lint/suspicious/noControlCharactersInRegex: matches terminal colour codes
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;

/** Lines that are never the error: stack frames, code frames, carets, hints and log footers. */
const NOT_THE_ERROR = [
	/^at\s/,
	/^File "/,
	/^[\s^~|*=+\-_.>]*$/,
	/^\d+\s*\|/,
	/^hint:/i,
	/^Traceback \(most recent call last\)/,
	/^Exit code \d+$/,
	/^npm (?:ERR!|error) (?:code \S+$|errno|syscall|path|command|cwd|signal|A complete log|Log files)/i,
];

/** Summaries that tools print after the real error. They say nothing about which problem it was. */
const GENERIC = [
	/^error: failed to push some refs/i,
	/^make(?:\[\d+\])?: \*\*\*/,
	/\bELIFECYCLE\b/,
	/^error Command failed with exit code/i,
	/^npm (?:ERR!|error) (?:Lifecycle|Failed at the)/i,
	/exited with (?:exit )?code \d+/i,
	/^Process completed with exit code/i,
	/^FAILURE: Build failed with an exception/i,
	/^BUILD FAILED/i,
	/^ERROR: failed to solve/i,
	/^Error: Command failed/i,
	/^error: (?:could not compile|aborting due to)/i,
	/^\d+ errors? (?:generated|found)/i,
	/^Found \d+ errors?/i,
];

const STRONG =
	/^(?:[\w.$]*(?:Error|Exception)\b|error\b|fatal\b|panic\b|E\d{3,}\b|ERR_|\[ERROR\]|FAIL(?:ED)?\b|✖|×|Caused by:)|\berror(?:\[\w+\])?:|^[\w.-]+:\s+(?:fatal|panic)\b|^npm (?:ERR!|error) /i;
const PROBLEM =
	/\b(?:fail(?:s|ed|ure)?|denied|refused|not found|cannot|can't|couldn't|could not|unable|invalid|no such|not allowed|conflict|unexpected|undefined|missing|rejected|timed out|exceeded|forbidden|unauthorized|already|does not|doesn't|is not|not a|not supported|unknown|incompatible|mismatch|out of)\b/i;
const ERROR_CODE = /^(?:[A-Z][A-Z_]*\d[A-Z\d_]*|\d+[A-Z][A-Z\d]*|[A-Z]+-\d+)$/;

const lines = (output: string) =>
	output
		.replace(ANSI, "")
		.split(/\r?\n/)
		.map((l) => l.trim());

function score(line: string): number {
	if (line.length < 8 || line.length > 500 || NOT_THE_ERROR.some((re) => re.test(line))) {
		return Number.NEGATIVE_INFINITY;
	}
	let s = 0;
	if (STRONG.test(line)) s += 4;
	if (PROBLEM.test(line)) s += 2;
	if (line.split(/\s+/).some((t) => ERROR_CODE.test(t.replace(/^\W+|\W+$/g, "")))) s += 1;
	if (GENERIC.some((re) => re.test(line))) s -= 6;
	if (line.length > 300) s -= 2;
	return s;
}

/** The line of the output that names the problem, or null if no line looks like an error. */
export function pickKeyLine(output: string): string | null {
	let best: { line: string; score: number } | null = null;
	for (const line of lines(output)) {
		const s = score(line);
		if (s > 0 && (!best || s > best.score)) best = { line, score: s };
	}
	return best?.line ?? null;
}

// A quoted name, path or value: the quote opens after a non-word character, so the apostrophe
// in "can't" is not a quote.
const QUOTED = /(^|[^\w])(?:'[^'\n]*'|"[^"\n]*"|`[^`\n]*`|‘[^’\n]*’|“[^”\n]*”)(?=[^\w]|$)/g;
const QUOTE_MARK = "\u0000";

/** A host name. The same error happens with other hosts, and a host can be private. */
const HOST =
	/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|net|org|io|dev|app|cloud|ai|co|internal|local|localdomain|corp|lan|intranet|private|xyz|tech|info|biz|eu|us|uk|de|fr|jp|cn|ru|br|au|ca|nl|se|ch|es|pl)$/i;

function isVariable(token: string): boolean {
	if (token.includes(QUOTE_MARK) || /[/\\@<>]/.test(token)) return true;
	const core = token.replace(/^[([{]+|[)\]},.:;!?]+$/g, "");
	if (/^['"`]|['"`]$/.test(core) || core.length > 40 || HOST.test(core)) return true;
	return /\d/.test(core) && !ERROR_CODE.test(core);
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const MAX_TOKENS = 16;

export interface DerivedPattern {
	pattern: string;
	/** Words kept as they are, and their length: a pattern needs some to be specific. */
	literalWords: number;
	literalChars: number;
}

/**
 * Turns one line into a pattern: words stay, each part that varies becomes \S+. `names` are words
 * that vary too, such as the project's own name: the same error happens in other projects.
 */
export function generalizeLine(line: string, names: string[] = []): DerivedPattern {
	const marked = line.replace(QUOTED, (_m, before: string) => `${before}${QUOTE_MARK}`);
	const lower = names.map((n) => n.toLowerCase());
	const isName = (t: string) => lower.some((n) => t.toLowerCase().includes(n));
	let tokens: (string | null)[] = marked
		.trim()
		.split(/\s+/)
		.map((t) => (isVariable(t) || isName(t) ? null : escapeRegex(t)));
	// Leading parts that vary (timestamps, paths) add nothing, and neither do trailing ones.
	while (tokens.length > 0 && tokens[0] === null) tokens.shift();
	tokens = tokens.slice(0, MAX_TOKENS);
	while (tokens.length > 0 && tokens[tokens.length - 1] === null) tokens.pop();
	const literals = tokens.filter((t) => t !== null);
	return {
		pattern: tokens.map((t) => t ?? "\\S+").join("\\s+"),
		literalWords: literals.length,
		literalChars: literals.join("").replace(/\\/g, "").length,
	};
}

/**
 * The output to keep as the card's example: the key line with the lines before it, up to about
 * 2,000 characters, without colour codes or the "Exit code N" line Claude Code adds.
 */
export function exampleAround(output: string, keyLine: string): string {
	const all = output.replace(ANSI, "").split(/\r?\n/);
	const at = all.findIndex((l) => l.trim() === keyLine);
	const end = at === -1 ? all.length : at + 4;
	const picked = all.slice(Math.max(0, (at === -1 ? all.length : at) - 25), end);
	while (picked.length > 0 && /^Exit code \d+$/.test(picked[0].trim())) picked.shift();
	let text = picked.join("\n").trim();
	if (text.length > 2000) text = text.slice(text.length - 2000);
	return text;
}
