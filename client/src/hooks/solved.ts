import { type SessionState, loadSession, recordEvent, updateSession } from "../store/index.js";
import { workIn } from "./hidden.js";

const MAX_WAITING = 20;

/** Remembers which command failed when a card was shown for it. */
export function waitForFix(session: SessionState, cardId: string, command: string): void {
	const work = workIn(command);
	if (work.length === 0) return;
	const others = (session.waiting ?? []).filter((w) => w.card_id !== cardId);
	session.waiting = [...others, { card_id: cardId, work }].slice(-MAX_WAITING);
}

/**
 * After a command passed: records that an error was solved if this command failed earlier and got
 * a card. Agents rarely report how a card did, so Tree of Knowledge watches for the result itself. It says that
 * the error went away after the card, not which fix did it.
 */
export async function recordSolved(sessionId: string, command: string): Promise<void> {
	if (!(await loadSession(sessionId)).waiting?.length) return;
	const passed = workIn(command);
	// The fix can add to the command, as in `git push` and then `git push -u origin HEAD`.
	const ran = (work: string) => passed.some((p) => p === work || p.startsWith(`${work} `));
	const solved = await updateSession(sessionId, (session) => {
		const waiting = session.waiting ?? [];
		const done = waiting.filter((w) => w.work.every(ran));
		session.waiting = waiting.filter((w) => !done.includes(w));
		return done;
	});
	for (const { card_id } of solved) await recordEvent({ type: "solved", card_id });
}
