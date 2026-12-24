import { detectEcosystem } from "./detect.js";
import {
	type ExtractorResult,
	extractGeneric,
	extractNode,
	extractNpm,
	extractPostgres,
	extractPython,
	extractTypeScript,
} from "./extractors/index.js";
import { buildPid, computeFamily, computeSig } from "./hash.js";
import { normalize } from "./normalize.js";

export interface ExtractionResult {
	pid: string;
	family: string;
	ns: string;
	name: string;
	version: string;
	code: string;
	sig: string;
	template: string;
	frames: string[];
}

const PYTHON_COMMAND = /\b(?:python[\d.]*|pytest|pip3?|uv|poetry|django-admin)\b/;
const PYTHON_OUTPUT = /Traceback \(most recent call last\)|^\s*File ".+", line \d+/m;

// Terminals add colour codes and CRLF, which must not change the fingerprint.
const ANSI_CODES = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, "g");

type Extractor = (output: string) => ExtractorResult | null;

const EXTRACTORS_BY_NS: Record<string, Extractor[]> = {
	db: [extractPostgres],
	rt: [extractNode],
	npm: [extractTypeScript],
	tool: [extractNpm],
	pypi: [extractPython],
	cargo: [extractGeneric],
	maven: [extractGeneric],
};

const ALL_EXTRACTORS: Extractor[] = [
	extractPostgres,
	extractNode,
	extractTypeScript,
	extractPython,
	extractNpm,
	extractGeneric,
];

export async function extractPid(
	command: string,
	rawOutput: string,
	envVersions: Record<string, string> = {},
	knownPackages: Set<string> = new Set(),
): Promise<ExtractionResult | null> {
	const output = rawOutput.replace(ANSI_CODES, "").replace(/\r+\n/g, "\n");
	const hint = detectEcosystem(command);

	const isPython = PYTHON_COMMAND.test(command) || PYTHON_OUTPUT.test(output);
	let result: ExtractorResult | null = isPython ? extractPython(output) : null;

	if (!result && hint) {
		const prioritized = EXTRACTORS_BY_NS[hint.ns] ?? [];
		for (const extractor of prioritized) {
			result = extractor(output);
			if (result) break;
		}
	}

	if (!result) {
		for (const extractor of ALL_EXTRACTORS) {
			if (extractor === extractPython && !isPython) continue;
			result = extractor(output);
			if (result) break;
		}
	}

	if (!result) return null;

	const version = resolveVersion(result.ns, result.name, envVersions);
	const template = normalize(result.message, knownPackages);
	const sig = await computeSig(result.code, template, result.frames);
	const pid = buildPid(result.ns, result.name, version, result.code, sig);
	const family = computeFamily(result.ns, result.name, result.code, sig);

	return {
		pid,
		family,
		ns: result.ns,
		name: result.name,
		version,
		code: result.code,
		sig,
		template,
		frames: result.frames,
	};
}

function resolveVersion(ns: string, name: string, envVersions: Record<string, string>): string {
	const key = `${ns}/${name}`;
	if (key in envVersions) return envVersions[key];

	const nameOnly = name;
	if (nameOnly in envVersions) return envVersions[nameOnly];

	return "x";
}
