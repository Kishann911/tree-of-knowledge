import { readFile, stat } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";

/**
 * Finds failures that a shell command hides. Agents often write `npm ci; echo "exit=$?"; ls` or
 * `npm test 2>&1 | tail -40`. The shell then reports the last command's success, so the tool
 * calls the whole line a success and no failure hook runs, although the output shows the error.
 */

/**
 * Programs that show or search text, where an error in the output happened somewhere else, and
 * small file commands, whose own failures are rarely what went wrong.
 */
const READERS = new Set(
	`: [ [[ ag awk basename bat cat cd chmod cmp cp cut date diff dirname du echo egrep env export false fd fgrep
	file find grep head hexdump jq kill less ln ls mkdir more mv pkill printf pwd readlink realpath rg rm sed set sleep sort stat
	strings tac tail tee test touch tr tree true type uniq wait wc which xxd yq zcat zgrep`.split(
		/\s+/,
	),
);

/** The same for subcommands of larger tools, such as `git log` or `docker logs`. */
const READING_SUBCOMMAND =
	/^(?:git\s+(?:-\S+\s+)*(?:blame|branch|diff|grep|log|reflog|remote|rev-parse|show|status|tag)|(?:docker|podman|kubectl|heroku|vercel|fly|flyctl)\s+(?:compose\s+)?logs?|gh\s+(?:run|issue|pr|api)|npm\s+(?:info|view|ls|list|outdated)|pip3?\s+(?:show|list|freeze))\b/;

type Connector = ";" | "&" | "&&" | "||" | "|" | "";

interface Part {
	text: string;
	/** The operator after this command. */
	next: Connector;
}

/** Splits a command line at its operators, leaving quotes, `$(...)` and heredoc bodies whole. */
export function splitCommand(command: string): Part[] {
	const line = command
		// The body of a heredoc is a file, not commands.
		.replace(/(<<-?\s*(['"]?)([\w-]+)\2[^\n]*)\n[\s\S]*?\n[ \t]*\3(?=\s|$)/g, "$1")
		.replace(/\\\n/g, " ");
	const parts: Part[] = [];
	let text = "";
	let quote = "";
	let depth = 0;
	const end = (next: Connector) => {
		if (text.trim()) parts.push({ text: text.trim(), next });
		// `a; ; b` or a newline after `&&`: keep the operator already there.
		text = "";
	};
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === "\\" && quote !== "'") {
			text += c + (line[++i] ?? "");
		} else if (quote) {
			if (c === quote) quote = "";
			text += c;
		} else if (c === "'" || c === '"' || c === "`") {
			quote = c;
			text += c;
		} else if (c === "$" && line[i + 1] === "(") {
			depth++;
			text += "$(";
			i++;
		} else if (depth > 0) {
			if (c === "(") depth++;
			if (c === ")") depth--;
			text += c;
		} else if (c === "&" && (line[i + 1] === ">" || /[<>]$/.test(text))) {
			text += c; // 2>&1 and &>file
		} else if (c === "|" && />$/.test(text)) {
			text += c; // >|file
		} else if ((c === "&" || c === "|") && line[i + 1] === c) {
			end(c === "&" ? "&&" : "||");
			i++;
		} else if (c === "|") {
			end("|");
			if (line[i + 1] === "&") i++;
		} else if (c === ";" || c === "\n") {
			end(";");
		} else if (c === "&") {
			end("&");
		} else {
			text += c;
		}
	}
	end("");
	return parts;
}

/** The command without what comes before the program: brackets, variables, `sudo`, `timeout 60`. */
function programOf(text: string): string {
	return text
		.replace(/^(?:[({!]\s*|(?:then|do|else|if|while)\s+)+/, "")
		.replace(
			/^(?:(?:\w+=(?:"[^"]*"|'[^']*'|\S*)|sudo|time|nice|nohup|command|exec|timeout\s+(?:-\S+\s+)*\S+)\s+)+/,
			"",
		);
}

function onlyReads(text: string): boolean {
	const program = programOf(text);
	const [name = ""] = program.split(/\s/, 1);
	return (
		!name ||
		READERS.has(name.replace(/^.*\//, "")) ||
		/^\w+=\S*$/.test(name) ||
		/^[)}]|^(?:fi|done|esac|for|case)\b/.test(name) ||
		READING_SUBCOMMAND.test(program)
	);
}

/** Programs that print what is in files. */
const PRINTS_FILES =
	/^(?:\S*\/)?(?:ag|awk|bat|cat|egrep|fgrep|grep|head|jq|less|more|rg|sed|strings|tac|tail|yq|zcat|zgrep)\s|^git\s+(?:-\S+\s+)*(?:blame|diff|grep|log|show)\b/;

/** The commands in a line that print the text of a file, as in `npm ci; cat notes.md`. */
function filePrinters(command: string): { text: string; folder: string }[] {
	const parts = splitCommand(command);
	let folder = ".";
	return parts.flatMap((p, i) => {
		const text = programOf(p.text);
		const cd = /^cd\s+(?:"([^"]+)"|'([^']+)'|(\S+))$/.exec(text);
		const dir = cd?.[1] ?? cd?.[2] ?? cd?.[3];
		if (dir) folder = isAbsolute(dir) ? dir : join(folder, dir);
		// After a pipe these only pass on what the program before them printed.
		if (parts[i - 1]?.next === "|" || !PRINTS_FILES.test(text)) return [];
		// `cat > file <<EOF` writes
		return /<<|^cat\s*>/.test(text) ? [] : [{ text, folder }];
	});
}

const MAX_FILE = 1_000_000;

/**
 * The output without the lines of the files that the command printed, so an error message inside
 * a file is not taken for a failure. Null when the files cannot be told, for example with
 * `git diff`, a search through a folder, or a variable in the name.
 */
export async function withoutFileText(
	command: string,
	output: string,
	cwd: string,
): Promise<string | null> {
	const printers = filePrinters(command);
	if (printers.length === 0) return output;
	const lines = new Set<string>();
	for (const { text, folder } of printers) {
		if (/^git\b|[`$*?]/.test(text)) return null;
		let files = 0;
		for (const word of text.match(/"[^"]*"|'[^']*'|[^\s"']+/g)?.slice(1) ?? []) {
			const path = resolve(cwd, folder, word.replace(/^(["'])(.*)\1$/, "$2"));
			const info = await stat(path).catch(() => null);
			if (!info || word.startsWith("-")) continue;
			if (!info.isFile() || info.size > MAX_FILE) return null;
			for (const line of (await readFile(path, "utf-8")).split("\n")) lines.add(line.trim());
			files++;
		}
		if (files === 0) return null;
	}
	// `grep -n` and `cat -n` put a line number, and maybe the file's name, before the text.
	const shown = (line: string) =>
		lines.has(line.trim()) || lines.has(line.replace(/^(?:[\w./-]+[:-])?\s*\d+[:\t-]/, "").trim());
	return output
		.split("\n")
		.filter((line) => !shown(line))
		.join("\n");
}

/** Whether some command in the line can fail while the line as a whole reports success. */
export function canHideFailure(command: string): boolean {
	const parts = splitCommand(command);
	const pipefail = /\bpipefail\b/.test(command);
	return parts.some((part, i) => {
		if (onlyReads(part.text)) return false;
		if (part.next === "|" && !pipefail) return true;
		// Where the shell goes when this command fails: past every `&&`, to the next operator.
		let j = i;
		while (j < parts.length && (parts[j].next === "&&" || parts[j].next === "|")) j++;
		const next = parts[j]?.next;
		if (next === "&") return true;
		if (next === ";") return j + 1 < parts.length;
		// `|| true` hides the failure. `|| npm install` is a second attempt, and it worked.
		if (next === "||") return onlyReads(parts[j + 1]?.text ?? "");
		return false;
	});
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The exit codes the command printed itself, with `echo "exit=$?"` or the like. */
export function printedExitCodes(command: string, output: string): number[] {
	const codes: number[] = [];
	for (const { text } of splitCommand(command)) {
		const said = /^(?:echo|printf)\s+(?:-\w+\s+)*([\s\S]*)$/.exec(programOf(text))?.[1];
		const at = said?.search(/\$\{?(?:\?|PIPESTATUS\b)/) ?? -1;
		if (!said || at === -1) continue;
		// The fixed text just before the code. Another variable or a line break ends it.
		const before = said
			.slice(0, at)
			.replace(/^["']/, "")
			.split(/\$\{?\w+\}?|\\n/)
			.pop() as string;
		const re = before.trim()
			? new RegExp(`${escapeRegex(before.trimStart())}(\\d{1,3})\\b`, "g")
			: /^(\d{1,3})$/gm;
		for (const m of output.matchAll(re)) codes.push(Number(m[1]));
	}
	return codes;
}

/** A test or build summary that says everything went well. */
const ALL_WELL =
	/\b0 (?:failed|failures|failing|errors?)\b|\b\d+ (?:passed|passing)\b|\b(?:compiled|built) successfully\b|\bBUILD SUCCESSFUL\b/i;
const SOME_FAILED = /\b[1-9]\d* (?:failed|failures?|failing|errors?)\b|\bBUILD FAILED\b/i;

export interface HiddenFailure {
	/** Set when the command printed a code other than 0, so it certainly failed. */
	exitCode?: number;
}

/**
 * A failure that a "successful" command hid, or null. Without a printed exit code this only means
 * that one is possible, so the caller must still find a known error in the output, without the
 * text of files that the command printed (see withoutFileText).
 */
export function hiddenFailure(command: string, output: string): HiddenFailure | null {
	if (!output.trim() || !canHideFailure(command)) return null;
	const codes = printedExitCodes(command, output);
	const failed = codes.find((c) => c !== 0);
	if (failed !== undefined) return { exitCode: failed };
	// `npm ci | tail; echo $?` prints the code of tail, so a 0 proves nothing after a pipe.
	const piped = splitCommand(command).some((p) => p.next === "|" && !onlyReads(p.text));
	if (codes.length > 0 && !(piped && !/\bpipefail\b|PIPESTATUS/.test(command))) return null;
	if (ALL_WELL.test(output) && !SOME_FAILED.test(output)) return null;
	return {};
}

/**
 * Whether a command line that reported success really passed. A pipe or `;` can hide a failure
 * that printed nothing Tree of Knowledge knows, so those lines need a printed exit code or a clean summary.
 */
export function certainlyPassed(command: string, output: string): boolean {
	if (!canHideFailure(command)) return true;
	if (hiddenFailure(command, output)) return false;
	return printedExitCodes(command, output).length > 0 || ALL_WELL.test(output);
}

/** The commands in a line that do some work, without redirections, to recognize them again. */
export function workIn(command: string): string[] {
	return splitCommand(command)
		.filter((p) => !onlyReads(p.text))
		.map((p) =>
			programOf(p.text)
				.replace(/\s*(?:\d?>>?|&>>?|<)\s*(?:&\d|[^\s&|;]+)/g, "")
				.replace(/\s+/g, " ")
				.trim(),
		)
		.filter(Boolean);
}
