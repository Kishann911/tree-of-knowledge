import { readEvents } from "./store/index.js";

export async function computeStats() {
	const events = await readEvents();
	const outcomes: Record<string, number> = {};
	const cards: Record<string, number> = {};
	const sources: Record<string, number> = {};
	const shared = new Set<string>();
	let injected = 0;
	let loops = 0;
	let solved = 0;
	for (const e of events) {
		if (e.type === "injected") {
			injected++;
			cards[e.card_id] = (cards[e.card_id] ?? 0) + 1;
			const source = e.source ?? "failure";
			sources[source] = (sources[source] ?? 0) + 1;
		} else if (e.type === "loop") {
			loops++;
		} else if (e.type === "solved") {
			solved++;
		} else if (e.type === "feedback") {
			outcomes[e.outcome] = (outcomes[e.outcome] ?? 0) + 1;
		} else if (e.type === "shared") {
			shared.add(e.card_id);
		}
	}
	const top_cards = Object.entries(cards)
		.sort((a, b) => b[1] - a[1])
		.slice(0, 5)
		.map(([card_id, count]) => ({ card_id, count }));
	return {
		cards_injected: injected,
		by_source: sources,
		feedback: outcomes,
		top_cards,
		cards_shared: shared.size,
		loops_interrupted: loops,
		commands_passed_after_card: solved,
	};
}
