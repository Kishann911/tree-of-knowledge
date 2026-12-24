import { extractPid, shouldIgnore } from "@tree/pid";
import { evaluate, gatherFacts } from "@tree/predicates";
import { cardRecords, rankByFeedback } from "../feedback.js";
import { formatCard } from "../format.js";
import { type CardMatch, loadCards, matchErrorAll, matchedLine, originOf } from "../lookup.js";
import { reuseNotes } from "../share.js";
import { recordEvent, updateSession } from "../store/index.js";
import { countError, errorSignature, isLoop, loopMessage } from "./loop.js";
import { type Harness, type HookInput, parseCommand } from "./payload.js";
import { recordSolved, waitForFix } from "./solved.js";

/** The hook event each tool runs on a failed shell command. */
const FAILURE_EVENT: Record<Exclude<Harness, "antigravity">, string> = {
	claude: "PostToolUseFailure",
	codex: "PostToolUse",
	gemini: "AfterTool",
};

const HIDDEN_NOTE = {
	certain: "The command line ended in success, but this part of it failed.",
	possible:
		"The command line reported success, but its output shows this error. Check whether that part failed.",
};

/**
 * Which matches to trust when the command may well have succeeded. Its output can mention errors
 * without having failed: a log, a list, a test's fixtures. So the error's own text must match, on
 * a line that reads like a tool's message, and output that matches many cards is about errors.
 */
export function sureMatches(matches: CardMatch[], output: string): CardMatch[] {
	const byText = matches.filter((m) => m.match !== "code" && m.card.match?.fallback !== true);
	if (byText.length > MAX_ERRORS_IN_ONE_FAILURE) return [];
	return byText.filter((m) => {
		const line = matchedLine(m.card, output);
		return line !== null && !QUOTED_LINE.test(line);
	});
}

const MAX_ERRORS_IN_ONE_FAILURE = 2;

/** List items, table rows, JSON, diffs, comments, search results, and text inside a string. */
const QUOTED_LINE =
	/^\s*(?:[-+*•#>|{}[\]"'`,]|\/\/|\d+[-:.)\t|]|[\w./-]+-\d+-|[\w./-]+\.\w+:\d+:(?!\d+(?::| - )\s*(?:fatal )?error)|\w+: ["'[{|])|\\n|","|"\w+":/;

export async function handleFailure(harness: Harness, input: HookInput): Promise<object> {
	const ran = await parseCommand(harness, input);
	if (!ran) return {};
	const { sessionId, cwd, command, output, exitCode, hidden, passed } = ran;
	if (passed) {
		await recordSolved(sessionId, command);
		return {};
	}
	if (exitCode !== undefined && shouldIgnore(command, exitCode)) return {};

	const facts = await gatherFacts(cwd);
	const extraction = await extractPid(
		command,
		output,
		{ ...facts.deps, ...facts.runtime },
		new Set(Object.keys(facts.deps)),
	);
	const pid = extraction?.pid ?? null;

	// The best card whose applies_if fits this project; a card ruled out leaves room for the next.
	const [cards, records] = await Promise.all([loadCards(cwd), cardRecords()]);
	const all = matchErrorAll(cards, pid, output, command);
	const matches = rankByFeedback(hidden === "possible" ? sureMatches(all, output) : all, records);
	const found = matches.find((m) => evaluate(m.card.applies_if ?? {}, facts) !== "false") ?? null;

	// Without a known error, a command that may have succeeded is taken at its word.
	if (!found && hidden === "possible") return {};

	const { isNew, count } = await updateSession(sessionId, (session) => {
		session.failureCount++;
		const count = countError(session, errorSignature(output));
		if (!found) session.uncovered = (session.uncovered ?? 0) + 1;
		else if (isLoop(count)) session.loopedOnCard = true;
		const isNew = found !== null && !session.injectedCardIds.includes(found.card.id);
		if (isNew) session.injectedCardIds.push(found.card.id);
		if (found) waitForFix(session, found.card.id, command);
		return { isNew, count };
	});
	const looping = isLoop(count);
	if (!isNew && !looping) return {};

	const parts: string[] = [];
	if (looping) {
		parts.push(loopMessage(count, found !== null));
		await recordEvent({ type: "loop", card_id: found?.card.id ?? null, count });
	}
	if (found) {
		const covered = matches.some((m) => originOf(m.card)?.source === "bundled");
		const notes = isNew ? await reuseNotes(found.card, covered) : [];
		if (hidden) notes.unshift(HIDDEN_NOTE[hidden]);
		parts.push(formatCard(found.card, pid, found.match, notes, records.get(found.card.id)));
	}
	if (found && isNew) {
		await recordEvent({
			type: "injected",
			card_id: found.card.id,
			pid,
			match: found.match,
			source: "failure",
		});
	}
	const block = parts.join("\n\n");

	if (harness === "antigravity") {
		return { overwriteResult: `${input.result || input.error}\n\n${block}` };
	}
	return {
		hookSpecificOutput: {
			// Claude Code runs this for failed commands and, to catch hidden failures, for the others.
			hookEventName:
				harness === "claude" && input.hook_event_name === "PostToolUse"
					? "PostToolUse"
					: FAILURE_EVENT[harness],
			additionalContext: block,
		},
	};
}
