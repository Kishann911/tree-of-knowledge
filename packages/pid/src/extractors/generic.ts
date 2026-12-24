import type { ExtractorResult } from "./postgres.js";

const RUST_ERROR_RE = /error\[(E\d{4})\]:\s*(.+?)(?:\n|$)/;
const JAVA_EXCEPTION_RE = /(?:^|\s)((?:[\w$]+\.)+\w*(?:Exception|Error)):\s*(.+?)$/m;

export function extractGeneric(output: string): ExtractorResult | null {
	const rustMatch = RUST_ERROR_RE.exec(output);
	if (rustMatch) {
		return {
			ns: "cargo",
			name: "rust",
			code: rustMatch[1],
			message: rustMatch[2].trim(),
			frames: [],
		};
	}

	const javaMatch = JAVA_EXCEPTION_RE.exec(output);
	if (javaMatch) {
		const fullClass = javaMatch[1];
		const shortClass = fullClass.slice(fullClass.lastIndexOf(".") + 1);
		return {
			ns: "maven",
			name: inferJavaPackage(fullClass),
			code: shortClass,
			message: javaMatch[2].trim(),
			frames: [],
		};
	}

	return null;
}

function inferJavaPackage(exceptionClass: string): string {
	const parts = exceptionClass.split(".");
	if (parts.length >= 2) {
		if (parts[0] === "java" || parts[0] === "javax") return "java";
		if (parts[0] === "org" && parts.length >= 3) return parts[1];
		if (parts[0] === "com" && parts.length >= 3) return parts[1];
	}
	return "java";
}
