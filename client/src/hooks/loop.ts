import { createHash } from "node:crypto";
import { pickKeyLine } from "../derive.js";
import type { SessionState } from "../store/index.js";

/** The same error this many times means the attempts in between did not help. */
const LOOP_AFTER = 3;

/** An error last seen longer ago than this starts again at one. */
const FORGET_AFTER_MS = 45 * 60 * 1000;

const MAX_ERRORS = 60;

// biome-ignore lint/suspicious/noControlCharactersInRegex: matches terminal colour codes
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;

/**
 * A short ID for an error that stays the same when only times, line numbers, process IDs or
 * counts differ. Names stay: `Cannot find module 'a'` and then `'b'` is progress, not a loop.
 */
export function errorSignature(output: string): string {
	const clean = output.replace(ANSI, "");
	const line =
		pickKeyLine(clean) ??
		clean
			.split("\n")
			.map((l) => l.trim())
			.filter((l) => l && !/^Exit code \d+$/.test(l))
			.slice(-3)
			.join("\n");
	const same = line
		.toLowerCase()
		.replace(/\d{4}-\d\d-\d\d[t ]\d\d:\d\d(?::\d\d(?:[.,]\d+)?)?z?|\b\d\d:\d\d:\d\d\b/g, "#")
		.replace(/\b0x[0-9a-f]+\b|\b[0-9a-f]{8}-[0-9a-f-]{27}\b/g, "#")
		.replace(/\b\d+(?:\.\d+)?\s?(?:ms|s|sec|seconds|minutes|[kmg]i?b|%)(?![\w])/g, "#")
		.replace(/\b\d+ (?=(?:errors?|warnings?|problems?|tests?|failures?|failed)\b)/g, "# ")
		.replace(/:\d+(?::\d+)?(?=\D|$)|\bline \d+/g, "#")
		.replace(/\b\d{4,}\b/g, "#")
		.replace(/\s+/g, " ");
	return createHash("sha256").update(same).digest("hex").slice(0, 12);
}

/** Counts the error in the session and returns how often it has come back, this time included. */
export function countError(session: SessionState, signature: string, now = Date.now()): number {
	session.errors ??= {};
	const seen = session.errors[signature];
	const count = seen && now - seen.at < FORGET_AFTER_MS ? seen.count + 1 : 1;
	session.errors[signature] = { count, at: now };
	const all = Object.entries(session.errors);
	if (all.length > MAX_ERRORS) {
		const newest = all.sort((a, b) => b[1].at - a[1].at).slice(0, MAX_ERRORS);
		session.errors = Object.fromEntries(newest);
	}
	return count;
}

/** The 3rd, 6th, 12th, 24th... time: often enough to help, not on every failure. */
export function isLoop(count: number): boolean {
	return count >= LOOP_AFTER && count % LOOP_AFTER === 0 && Number.isInteger(Math.log2(count / 3));
}

const ORDINAL = new Intl.PluralRules("en", { type: "ordinal" });
const SUFFIX: Record<string, string> = { one: "st", two: "nd", few: "rd", other: "th" };
const nth = (n: number) => `${n}${SUFFIX[ORDINAL.select(n)]}`;

/** What the agent is told when it keeps hitting the same error. The error is not quoted. */
export function loopMessage(count: number, hasCard: boolean): string {
	const start = `[Tree of Knowledge] This is the ${nth(count)} time this session that a command failed with this same error, so what you changed in between did not fix it. Do not run it again yet. Change your approach:`;
	const steps = hasCard
		? [
				"List what you already tried for this error and what each attempt changed.",
				'Pick a fix from the card below that is not on that list. Skip everything under "Don\'t try".',
				"If you have tried every fix, or none fits this project, question the diagnosis: read the full error from the top, check the installed versions, and read the official docs for those versions.",
			]
		: [
				"List what you already tried for this error and what each attempt changed.",
				"Read the full error from the top. The first error is usually the cause, and later ones follow from it.",
				"Check your assumptions instead of guessing again: the installed version of the tool or library, that the file you edit is the one being run, and the official docs for that version.",
				"Search Tree of Knowledge with kb_search, using the error code or the key words of the message.",
			];
	const last =
		"If that does not lead to a new idea, stop and tell the user what you tried and what you need from them.";
	return [start, ...[...steps, last].map((s, i) => `${i + 1}. ${s}`)].join("\n");
}
