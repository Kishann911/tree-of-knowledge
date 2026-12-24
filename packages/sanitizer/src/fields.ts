import { type InjectionMatch, scanForInjection } from "./injection.js";
import { redactPii } from "./pii.js";
import { type SecretMatch, detectSecrets } from "./secrets.js";

/**
 * Every string in a value such as a card, in order. Checks run on these instead of on the
 * card's JSON, because JSON escapes quotes (password=\"x\") and the escaped text slips past
 * patterns written for the real text.
 */
export function stringLeaves(value: unknown, out: string[] = []): string[] {
	if (typeof value === "string") out.push(value);
	else if (Array.isArray(value)) for (const v of value) stringLeaves(v, out);
	else if (value && typeof value === "object") {
		for (const v of Object.values(value)) stringLeaves(v, out);
	}
	return out;
}

export interface FieldScan {
	secrets: SecretMatch[];
	injection: InjectionMatch[];
}

/** Secrets and high-severity injected instructions found in any string of the value. */
export function scanFields(value: unknown): FieldScan {
	const secrets: SecretMatch[] = [];
	const injection: InjectionMatch[] = [];
	for (const text of stringLeaves(value)) {
		secrets.push(...detectSecrets(text));
		injection.push(...scanForInjection(text).filter((m) => m.severity === "high"));
	}
	return { secrets, injection };
}

/** A copy of the value with emails, IP addresses and home folders removed from every string. */
export function redactFields<T>(value: T): T {
	if (typeof value === "string") return redactPii(value) as T;
	if (Array.isArray(value)) return value.map((v) => redactFields(v)) as T;
	if (value && typeof value === "object") {
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactFields(v)])) as T;
	}
	return value;
}
