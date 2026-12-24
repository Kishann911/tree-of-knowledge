import { updateSession } from "../store/index.js";
import { type Harness, type HookInput, sessionIdOf } from "./payload.js";

const FAILURES_WORTH_SAVING = 3;

const NO_CARD =
	"[Tree of Knowledge] This session hit several errors that the knowledge base had no card for. If you solved one, ask the user in one line whether to save the fix. If they agree, use the card-writer skill. Otherwise finish normally.";

const CARD_NOT_ENOUGH =
	"[Tree of Knowledge] In this session the same error kept coming back although Tree of Knowledge had a card for it. If you solved it in a way the card does not mention, ask the user in one line whether to save that fix. If they agree, use the card-writer skill. Otherwise finish normally.";

export async function handleStop(harness: Harness, input: HookInput): Promise<object> {
	if (input.stop_hook_active || input.continuationActive) return {};

	const suggest = await updateSession(sessionIdOf(input), (session) => {
		if (session.saveSuggested) return null;
		// A card for one error says nothing about the others, so only errors without one count.
		const reason =
			(session.uncovered ?? 0) >= FAILURES_WORTH_SAVING
				? NO_CARD
				: session.loopedOnCard
					? CARD_NOT_ENOUGH
					: null;
		if (reason) session.saveSuggested = true;
		return reason;
	});
	if (!suggest) return {};
	// Claude Code, Codex and Gemini CLI (AfterAgent) all continue the turn on "block".
	return { decision: harness === "antigravity" ? "continue" : "block", reason: suggest };
}
