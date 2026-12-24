import { extractPid } from "@tree/pid";
import type { Card } from "@tree/schema";
import {
	type CardMatch,
	WRITING_REQUEST,
	describedProblem,
	findByPattern,
	findByPid,
	findByTags,
} from "./lookup.js";

/** The most cards one message gets. */
export const MAX_CARDS = 2;

/** The part of a message that may be about an error, or null when there is none. */
export interface ErrorPart {
	text: string;
	/** The message asks for code, so only the error pasted below the request counts. */
	writing: boolean;
}

export function errorPart(message: string): ErrorPart | null {
	const prompt = message.trim();
	if (prompt.length < 8) return null;
	// "Add handling for ECONNREFUSED" asks for code, not for a fix: only error output pasted
	// below such a request is checked, and only for the error itself.
	const [request = "", ...pasted] = prompt.split("\n");
	const writing = WRITING_REQUEST.test(request.trim());
	const text = writing ? pasted.join("\n") : prompt;
	return text.trim().length < 8 ? null : { text, writing };
}

/**
 * The cards that fit a message, best first, and the ID of the error in it. The hook and the
 * website both use this, so the website finds what the plugin finds.
 */
export async function matchMessage(
	cards: Card[],
	{ text, writing }: ErrorPart,
): Promise<{ candidates: CardMatch[]; pid: string | null }> {
	let candidates: CardMatch[] = [];
	const add = (card: Card | undefined | null, match: CardMatch["match"]) => {
		if (card && !candidates.some((m) => m.card.id === card.id)) candidates.push({ card, match });
	};
	const extraction = await extractPid("", text).catch(() => null);
	if (extraction) {
		const found = findByPid(cards, extraction.pid);
		if (found && !(writing && found.match === "code")) add(found.card, found.match);
	}
	for (const card of findByPattern(cards, text)) add(card, "pattern");
	// Inline code marks split the words a pattern looks for: `useEffect` runs twice.
	const unwrapped = text.replace(/`([^`\n]+)`/g, "$1");
	if (unwrapped !== text) {
		for (const card of findByPattern(cards, unwrapped)) add(card, "pattern");
	}
	// Keywords only for a problem described in words. In long text, next to pasted output, or
	// around a request for code ("Write a function that..."), words match some card's tags by
	// chance.
	const asksForCode =
		writing || text.split(/\n|(?<=[.!?:])\s+/).some((s) => WRITING_REQUEST.test(s.trim()));
	const described = candidates.length === 0 && !asksForCode ? describedProblem(text) : null;
	if (described) {
		// Gotchas are about code being written, and share their tags with many other problems.
		const errors = cards.filter((c) => c.kind !== "gotcha");
		add(findByTags(errors, described), "keywords");
	}
	// A broad fallback card adds nothing next to a card for this exact error.
	if (candidates.some((m) => m.card.match?.fallback !== true)) {
		candidates = candidates.filter((m) => m.card.match?.fallback !== true);
	}
	return { candidates, pid: extraction?.pid ?? null };
}
