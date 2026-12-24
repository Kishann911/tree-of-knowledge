export { extractPid, type ExtractionResult } from "./extract.js";
export { normalize } from "./normalize.js";
export { computeSig, computeFamily } from "./hash.js";
export { detectEcosystem, type EcosystemHint } from "./detect.js";
export {
	extractPostgres,
	extractNode,
	extractTypeScript,
	extractPython,
	extractNpm,
	extractGeneric,
} from "./extractors/index.js";
export { IGNORE_EXIT_CODES, shouldIgnore } from "./ignore.js";
