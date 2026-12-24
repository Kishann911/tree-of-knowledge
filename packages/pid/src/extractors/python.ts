import type { ExtractorResult } from "./postgres.js";

const PYTHON_EXCEPTION_RE = /^(\w+(?:\.\w+)*\.[A-Z]\w*): (.+?)$/m;
const PYTHON_BUILTIN_RE = /^(\w+(?:Error|Exception|Warning|Fault)): (.+?)$/m;
const TRACEBACK_FRAME_RE = /File "([^"]+)", line \d+, in (\w+)/g;

function extractFrames(output: string): string[] {
	const frames: string[] = [];
	const re = new RegExp(TRACEBACK_FRAME_RE.source, "g");

	for (const match of output.matchAll(re)) {
		const filePath = match[1];
		const funcName = match[2];

		const sitePackagesMatch = /site-packages\/([^/]+)/.exec(filePath);
		if (sitePackagesMatch) {
			const pkg = sitePackagesMatch[1];
			const moduleParts = filePath
				.split("/")
				.slice(filePath.split("/").indexOf(pkg) + 1)
				.join(".")
				.replace(/\.py$/, "");
			frames.push(`${pkg}:${moduleParts}.${funcName}`);
		}
	}

	return frames.slice(-3).reverse();
}

export function extractPython(output: string): ExtractorResult | null {
	const match = PYTHON_EXCEPTION_RE.exec(output) ?? PYTHON_BUILTIN_RE.exec(output);
	if (!match) return null;

	const fullClass = match[1];
	const message = match[2].trim();

	const shortClass = fullClass.slice(fullClass.lastIndexOf(".") + 1);

	const frames = extractFrames(output);

	return {
		ns: "pypi",
		name: inferPythonPackage(fullClass),
		code: shortClass,
		message,
		frames,
	};
}

function inferPythonPackage(exceptionClass: string): string {
	const parts = exceptionClass.split(".");
	if (parts.length >= 2) {
		const topLevel = parts[0].toLowerCase();
		const KNOWN_PACKAGES: Record<string, string> = {
			django: "django",
			flask: "flask",
			fastapi: "fastapi",
			pydantic: "pydantic",
			sqlalchemy: "sqlalchemy",
			requests: "requests",
			celery: "celery",
			numpy: "numpy",
			pandas: "pandas",
			pytest: "pytest",
		};
		if (topLevel in KNOWN_PACKAGES) {
			return KNOWN_PACKAGES[topLevel];
		}
	}
	return "python";
}
