import { createHash } from "node:crypto";
import { type EnvironmentFacts, evaluate, gatherFacts } from "@tree/predicates";
import { cardRecords, rankByFeedback } from "../feedback.js";
import { formatCard } from "../format.js";
import { type CardMatch, loadCards, originOf } from "../lookup.js";
import { MAX_CARDS, errorPart, matchMessage } from "../message.js";
import { reuseNotes } from "../share.js";
import { loadSession, recordEvent, updateSession } from "../store/index.js";
import { type Harness, type HookInput, sessionIdOf } from "./payload.js";

function promptOf(harness: Harness, input: HookInput): string {
	return (harness === "antigravity" ? input.lastUserInput : input.prompt) ?? "";
}

/**
 * Checks what the user typed (often a pasted error) against the cards, so the agent starts
 * with the known fix instead of finding it again.
 */
export async function handlePrompt(harness: Harness, input: HookInput): Promise<object> {
	const prompt = promptOf(harness, input).trim();
	if (prompt.length < 8) return {};

	const sessionId = sessionIdOf(input);
	// Antigravity runs this before every model call; check each prompt once.
	const hash = createHash("sha256").update(prompt).digest("hex").slice(0, 16);
	if ((await loadSession(sessionId)).lastPrompt === hash) return {};

	const part = errorPart(prompt);
	if (!part) return {};

	const cwd = input.cwd || input.workspacePaths?.[0] || process.cwd();
	const cards = await loadCards(cwd);
	const { candidates, pid } = await matchMessage(cards, part);

	// Only cards whose applies_if fits the project. The project is read only if a card asks.
	let facts: EnvironmentFacts | undefined;
	const fitting: CardMatch[] = [];
	for (const m of candidates) {
		const rule = m.card.applies_if ?? {};
		if (Object.keys(rule).length > 0) {
			facts ??= await gatherFacts(cwd);
			if (evaluate(rule, facts) === "false") continue;
		}
		fitting.push(m);
	}

	const records = await cardRecords();
	const ranked = rankByFeedback(fitting, records);
	const chosen = await updateSession(sessionId, (session) => {
		if (session.lastPrompt === hash) return [];
		session.lastPrompt = hash;
		const picked = ranked
			.filter((m) => !session.injectedCardIds.includes(m.card.id))
			.slice(0, MAX_CARDS);
		session.injectedCardIds.push(...picked.map((m) => m.card.id));
		return picked;
	});
	if (chosen.length === 0) return {};

	const covered = candidates.some((m) => originOf(m.card)?.source === "bundled");
	const blocks: string[] = [];
	for (const m of chosen) {
		await recordEvent({
			type: "injected",
			card_id: m.card.id,
			pid,
			match: m.match,
			source: "prompt",
		});
		const notes = await reuseNotes(m.card, covered);
		blocks.push(formatCard(m.card, pid, m.match, notes, records.get(m.card.id)));
	}
	const context = blocks.join("\n\n");
	if (harness === "antigravity") {
		return { injectSteps: [{ systemMessage: { systemMessage: context } }] };
	}
	const hookEventName = harness === "gemini" ? "BeforeAgent" : "UserPromptSubmit";
	return { hookSpecificOutput: { hookEventName, additionalContext: context } };
}
