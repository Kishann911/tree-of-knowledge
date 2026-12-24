import type { Card, Solution } from "@tree/schema";
import { readEvents } from "./store/index.js";

/** What happened on this machine when an agent used a card. */
export interface CardRecord {
	/** How often it was reported as wrong since it last worked. */
	wrong: number;
	/** The last outcome of each fix. */
	fixes: Map<string, "worked" | "failed">;
}

/** Reported as wrong this often since it last worked, a card is no longer shown by itself. */
const HIDE_AFTER = 2;

/** The outcomes reported with kb_feedback, by card. */
export async function cardRecords(): Promise<Map<string, CardRecord>> {
	const records = new Map<string, CardRecord>();
	for (const e of await readEvents()) {
		if (e.type !== "feedback") continue;
		const r = records.get(e.card_id) ?? { wrong: 0, fixes: new Map() };
		records.set(e.card_id, r);
		if (e.outcome === "wrong") {
			r.wrong++;
			r.fixes.set(e.solution_id, "failed");
		} else if (e.outcome === "failed") {
			r.fixes.set(e.solution_id, "failed");
		} else if (e.outcome === "worked") {
			r.wrong = 0;
			r.fixes.set(e.solution_id, "worked");
		}
	}
	return records;
}

/**
 * Puts cards that were wrong on this machine after the others, and leaves out those that were
 * wrong repeatedly. The order is otherwise unchanged. kb_search still finds every card.
 */
export function rankByFeedback<T extends { card: Card }>(
	matches: T[],
	records: Map<string, CardRecord>,
): T[] {
	const wrong = (m: T) => records.get(m.card.id)?.wrong ?? 0;
	return [
		...matches.filter((m) => wrong(m) === 0),
		...matches.filter((m) => wrong(m) > 0 && wrong(m) < HIDE_AFTER),
	];
}

const ORDER = { worked: 0, unknown: 1, failed: 2 };

/** A card's fixes, with the ones that worked here first and the ones that did not last. */
export function orderFixes(fixes: Solution[], record: CardRecord | undefined): Solution[] {
	if (!record) return fixes;
	const rank = (s: Solution) => ORDER[record.fixes.get(s.id) ?? "unknown"];
	return [...fixes].sort((a, b) => rank(a) - rank(b));
}
