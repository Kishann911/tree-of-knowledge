import type { ExtractorResult } from "./postgres.js";

const NODE_ERR_CODE_RE = /(?:Error \[|code: ['"])?(ERR_[A-Z0-9_]+)/;
const ERRNO_RE =
	/\b(ECONNREFUSED|ENOENT|EACCES|EADDRINUSE|ETIMEDOUT|EPERM|EEXIST|EISDIR|ENOTDIR|EMFILE|ENOMEM)\b/;
const NODE_ERROR_MSG_RE = /Error(?:\s*\[[^\]]*\])?:\s*(.+?)(?:\n|$)/;

export function extractNode(output: string): ExtractorResult | null {
	let code: string | null = null;

	const errCodeMatch = NODE_ERR_CODE_RE.exec(output);
	if (errCodeMatch) {
		code = errCodeMatch[1];
	} else {
		const errnoMatch = ERRNO_RE.exec(output);
		if (errnoMatch) {
			code = errnoMatch[1];
		}
	}

	if (!code) return null;

	const msgMatch = NODE_ERROR_MSG_RE.exec(output);
	const message = msgMatch ? msgMatch[1].trim() : code;

	return {
		ns: "rt",
		name: "node",
		code,
		message,
		frames: [],
	};
}
