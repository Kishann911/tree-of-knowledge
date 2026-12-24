import semver from "semver";
import type { EnvironmentFacts } from "./facts.js";

export type EvalResult = "true" | "false" | "unknown";

interface VersionFact {
	name: string;
	range: string;
}

export type FactCheck =
	| { dep: VersionFact }
	| { runtime: VersionFact }
	| { image: VersionFact }
	| { file: { glob: string } }
	| { config: { file: string; path: string; equals: string | boolean | number } }
	| { os: string[] };

export type Predicate = {
	all?: (FactCheck | Predicate)[];
	any?: (FactCheck | Predicate)[];
	none?: (FactCheck | Predicate)[];
};

export function evaluate(check: Predicate | FactCheck, facts: EnvironmentFacts): EvalResult {
	if ("dep" in check) return inRange(facts.deps[check.dep.name], check.dep.range);
	if ("runtime" in check) return inRange(facts.runtime[check.runtime.name], check.runtime.range);
	if ("os" in check) return check.os.includes(facts.os.platform) ? "true" : "false";
	if ("file" in check) return facts.files.has(check.file.glob) ? "true" : "unknown";
	if ("image" in check || "config" in check) return "unknown";

	// Conditions that sit side by side must all hold.
	const results: EvalResult[] = [];
	if (check.all) results.push(evalAll(check.all, facts));
	if (check.any) results.push(evalAny(check.any, facts));
	if (check.none) results.push(evalNone(check.none, facts));
	if (results.includes("false")) return "false";
	return results.length === 0 || results.includes("unknown") ? "unknown" : "true";
}

function inRange(actual: string | undefined, range: string): EvalResult {
	const version = semver.coerce(actual);
	if (!version || !semver.validRange(range)) return "unknown";
	return semver.satisfies(version, range) ? "true" : "false";
}

function evalAll(predicates: (FactCheck | Predicate)[], facts: EnvironmentFacts): EvalResult {
	let hasUnknown = false;
	for (const p of predicates) {
		const result = evaluate(p, facts);
		if (result === "false") return "false";
		if (result === "unknown") hasUnknown = true;
	}
	return hasUnknown ? "unknown" : "true";
}

function evalAny(predicates: (FactCheck | Predicate)[], facts: EnvironmentFacts): EvalResult {
	let hasUnknown = false;
	for (const p of predicates) {
		const result = evaluate(p, facts);
		if (result === "true") return "true";
		if (result === "unknown") hasUnknown = true;
	}
	return hasUnknown ? "unknown" : "false";
}

function evalNone(predicates: (FactCheck | Predicate)[], facts: EnvironmentFacts): EvalResult {
	const anyResult = evalAny(predicates, facts);
	if (anyResult === "true") return "false";
	if (anyResult === "false") return "true";
	return "unknown";
}
