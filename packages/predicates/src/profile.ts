import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse as yamlParse } from "./yaml-lite.js";

export interface ConstraintProfile {
	stage?: string;
	scale?: { rps?: string; data?: string };
	deploy?: { model?: string; instances?: string };
	availability?: string;
	consistency?: string;
	latency?: string;
	compliance?: string[];
	cost?: string;
	ops?: string;
}

export interface ProfileMatchResult {
	matches: boolean;
	score: number;
	mismatches: string[];
}

export function matchProfile(
	cardFits: Record<string, string | string[]>,
	profile: ConstraintProfile,
): ProfileMatchResult {
	const mismatches: string[] = [];
	let checked = 0;
	let matched = 0;

	for (const [key, allowed] of Object.entries(cardFits)) {
		const actual = resolveProfileValue(key, profile);
		if (actual === undefined) continue;

		checked++;
		const allowedArr = Array.isArray(allowed) ? allowed : [allowed];

		if (allowedArr.includes(actual)) {
			matched++;
		} else {
			mismatches.push(
				`${key}: profile has "${actual}", card expects ${JSON.stringify(allowedArr)}`,
			);
		}
	}

	return {
		matches: mismatches.length === 0,
		score: checked > 0 ? matched / checked : 1,
		mismatches,
	};
}

function resolveProfileValue(dotKey: string, profile: ConstraintProfile): string | undefined {
	const parts = dotKey.split(".");
	let current: unknown = profile;
	for (const part of parts) {
		if (current == null || typeof current !== "object") return undefined;
		current = (current as Record<string, unknown>)[part];
	}
	if (Array.isArray(current)) return undefined;
	return current !== undefined ? String(current) : undefined;
}

export async function loadProfile(projectRoot: string): Promise<ConstraintProfile | null> {
	try {
		const raw = await readFile(join(projectRoot, ".tree-of-knowledge", "profile.yaml"), "utf-8");
		return yamlParse(raw) as ConstraintProfile;
	} catch {
		return null;
	}
}
