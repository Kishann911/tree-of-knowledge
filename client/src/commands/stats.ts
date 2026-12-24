import { loadCards } from "../lookup.js";
import { computeStats } from "../stats.js";

const SOURCE_NAME: Record<string, string> = {
	prompt: "prompt",
	failure: "failed command",
	edit: "file edit",
};

export async function handleStats(): Promise<void> {
	const stats = await computeStats();
	const cards = await loadCards(process.cwd());
	const titles = new Map(cards.map((c) => [c.id, c.title]));
	console.log(`Cards available: ${cards.length}`);
	console.log(`Cards shown to your agent: ${stats.cards_injected}`);
	for (const [source, count] of Object.entries(stats.by_source)) {
		console.log(`  after a ${SOURCE_NAME[source] ?? source}: ${count}`);
	}
	if (stats.commands_passed_after_card > 0) {
		console.log(`Failed commands that passed after a card: ${stats.commands_passed_after_card}`);
	}
	for (const [outcome, count] of Object.entries(stats.feedback)) {
		console.log(`Feedback ${outcome}: ${count}`);
	}
	if (stats.loops_interrupted > 0) {
		console.log(`Times a repeated error was interrupted: ${stats.loops_interrupted}`);
	}
	if (stats.cards_shared > 0)
		console.log(`Cards shared with Tree of Knowledge: ${stats.cards_shared}`);
	if (stats.top_cards.length > 0) console.log("Most used:");
	for (const { card_id, count } of stats.top_cards) {
		console.log(`  ${titles.get(card_id) ?? card_id} (${count}x)`);
	}
}
