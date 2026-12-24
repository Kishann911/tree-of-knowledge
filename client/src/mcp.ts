import { type McpHandler, createMcpServer } from "@tree/mcp";
import { type ContributeInput, contribute } from "./contribute.js";
import { findByPattern, findByPid, loadCards, originOf, searchCards } from "./lookup.js";
import {
	environmentText,
	isShareable,
	openInBrowser,
	reportLink,
	shareLink,
	suggestCategory,
} from "./share.js";
import { computeStats } from "./stats.js";
import { recordEvent } from "./store/index.js";
import { VERSION } from "./version.js";

const OUTCOMES = ["worked", "failed", "wrong", "partial"];

const handlers: Record<string, McpHandler> = {
	async kb_search({ pid, query, limit }) {
		const cards = await loadCards(process.cwd());
		if (typeof pid === "string") {
			const found = findByPid(cards, pid);
			return { cards: found ? [found.card] : [], match: found?.match ?? null };
		}
		if (typeof query !== "string") throw new Error("Pass either pid or query");
		const max = typeof limit === "number" ? limit : 3;
		// A pasted error message matches card patterns; plain words fall back to keyword search.
		const byPattern = findByPattern(cards, query);
		const rest = searchCards(cards, query, max).filter((c) => !byPattern.includes(c));
		return { cards: [...byPattern, ...rest].slice(0, max) };
	},

	async kb_lookup({ card_id }) {
		const card = (await loadCards(process.cwd())).find((c) => c.id === card_id);
		if (!card) throw new Error(`No card with ID ${card_id}`);
		return card;
	},

	async kb_feedback({ card_id, solution_id, outcome, note }) {
		if (typeof card_id !== "string" || typeof solution_id !== "string") {
			throw new Error("card_id and solution_id are required");
		}
		if (typeof outcome !== "string" || !OUTCOMES.includes(outcome)) {
			throw new Error(`outcome must be one of: ${OUTCOMES.join(", ")}`);
		}
		await recordEvent({
			type: "feedback",
			card_id,
			solution_id,
			outcome,
			note: typeof note === "string" ? note : undefined,
		});
		const recorded = {
			recorded: true,
			effect:
				"This machine only: fixes that worked are shown first, and a card reported as wrong twice is no longer shown by itself.",
		};
		if (outcome !== "wrong") return recorded;
		const card = (await loadCards(process.cwd())).find((c) => c.id === card_id);
		const report_url =
			card && reportLink(card, solution_id, typeof note === "string" ? note : undefined);
		if (!report_url) return recorded;
		return {
			...recorded,
			report_url,
			next: "Tell the user in one line that this card was wrong, and give them report_url if they want it fixed for everyone. It opens a pre-filled GitHub issue; nothing is posted until they press Submit.",
		};
	},

	async kb_contribute(params) {
		if (!params.card || typeof params.card !== "object") throw new Error("card is required");
		return contribute(params as unknown as ContributeInput, process.cwd());
	},

	async kb_share({ card_id, open }) {
		const cards = await loadCards(process.cwd());
		// By default, the card saved last: local.json keeps the newest card first.
		const card =
			typeof card_id === "string"
				? cards.find((c) => c.id === card_id)
				: cards.find((c) => originOf(c)?.file.endsWith("local.json"));
		if (!card) {
			throw new Error(
				typeof card_id === "string"
					? `No card with ID ${card_id}`
					: "No card saved on this machine yet",
			);
		}
		if (!isShareable(card))
			throw new Error(
				"This card already ships with Tree of Knowledge, so there is nothing to share.",
			);
		const bundled = cards.filter((c) => originOf(c)?.source === "bundled");
		const category = suggestCategory(card, bundled, card.command ?? "");
		const { url, cardYaml } = shareLink({
			card,
			category,
			command: card.command,
			versions: environmentText(),
			cwd: process.cwd(),
		});
		const opened = open === true && (await openInBrowser(url));
		await recordEvent({ type: "shared", card_id: card.id });
		const next = [
			opened
				? "The pre-filled issue should now be open in the user's browser. Tell them to check it for anything private and press Submit; nothing is posted before that. Show them the url only if it did not open."
				: "Give the user the url. It opens GitHub's form with the card filled in; nothing is posted until they press Submit.",
			cardYaml
				? "The card was too long for the link: show the user card_yaml and ask them to paste it into the form's Card field."
				: "",
		];
		return {
			card_id: card.id,
			title: card.title,
			category,
			opened,
			url,
			...(cardYaml ? { card_yaml: cardYaml } : {}),
			next: next.filter(Boolean).join(" "),
		};
	},

	async kb_stats() {
		return computeStats();
	},
};

export async function serveMcp(): Promise<void> {
	await createMcpServer({
		handlers,
		serverInfo: { name: "tree-of-knowledge", version: VERSION },
	}).serveStdio();
}
