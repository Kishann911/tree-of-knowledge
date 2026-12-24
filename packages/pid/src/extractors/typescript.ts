import type { ExtractorResult } from "./postgres.js";

const TS_ERROR_RE = /error (TS\d{4,5}):\s*(.+?)(?:\n|$)/;

export function extractTypeScript(output: string): ExtractorResult | null {
	const match = TS_ERROR_RE.exec(output);
	if (!match) return null;

	return {
		ns: "npm",
		name: "typescript",
		code: match[1],
		message: match[2].trim(),
		frames: [],
	};
}
