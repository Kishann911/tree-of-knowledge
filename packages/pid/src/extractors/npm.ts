import type { ExtractorResult } from "./postgres.js";

const NPM_ERR_CODE_RE = /npm (?:ERR!|error) code (?!ELIFECYCLE)([A-Z][A-Z0-9_]+)/;
const NPM_ERR_MSG_RE = /npm (?:ERR!|error) ([A-Z0-9_]+) (.+?)(?:\n|$)/;

const PNPM_ERR_RE = /ERR_PNPM_([A-Z0-9_]+)/;

export function extractNpm(output: string): ExtractorResult | null {
	const codeMatch = NPM_ERR_CODE_RE.exec(output);
	if (codeMatch) {
		const code = codeMatch[1];
		const msgMatch = NPM_ERR_MSG_RE.exec(output);
		const message = msgMatch ? `${code} ${msgMatch[2].trim()}` : code;

		return {
			ns: "tool",
			name: "npm",
			code,
			message,
			frames: [],
		};
	}

	const pnpmMatch = PNPM_ERR_RE.exec(output);
	if (pnpmMatch) {
		return {
			ns: "tool",
			name: "pnpm",
			code: `ERR_PNPM_${pnpmMatch[1]}`,
			message: pnpmMatch[0],
			frames: [],
		};
	}

	return null;
}
