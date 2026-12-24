import { findByPattern, findByPid, loadCards, searchCards } from "../lookup.js";

export async function handleSearch(args: string[]): Promise<void> {
	const query = args.join(" ").trim();
	if (!query) {
		console.error("Usage: tree-of-knowledge search <query or PID>");
		process.exit(1);
	}

	const cards = await loadCards(process.cwd());
	if (query.startsWith("tree:")) {
		const found = findByPid(cards, query);
		console.log(found ? JSON.stringify(found.card, null, 2) : `No card found for PID: ${query}`);
		return;
	}

	const byPattern = findByPattern(cards, query);
	const results = [
		...byPattern,
		...searchCards(cards, query, 5).filter((c) => !byPattern.includes(c)),
	].slice(0, 5);
	if (results.length === 0) console.log(`No cards found for "${query}"`);
	for (const card of results) {
		console.log(`${card.title}\n  ${card.family ?? card.kind}\n  ${card.summary}\n`);
	}
}
