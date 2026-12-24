/**
 * norm1 normalizer: deterministic text normalization for PID signatures.
 * Applies replacements in the order specified in PID-SPEC.md §5.
 */

const NODE_MODULES_PATH = /(?:\/[^\s'"]+)?\/node_modules\/([^/\s'"]+)/g;
const SITE_PACKAGES_PATH = /(?:\/[^\s'"]+)?\/site-packages\/([^/\s'"]+)/g;
const ABSOLUTE_PATH = /(?:\/[^\s/][^\s'"]*){2,}/g;
const RELATIVE_PATH = /\.\.?\/[^\s'"]+/g;

const URL_RE = /https?:\/\/[^\s'"]+/g;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const ISO_DATE_RE = /\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?/g;
const IPV4_RE = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;
const IPV6_RE = /\b[0-9a-fA-F:]{8,39}\b/g;

const HEX_WITH_DIGIT = /\b[0-9a-fA-F]{6,}\b/g;
const STANDALONE_NUMBER = /\b\d+(\.\d+)*\b/g;

const QUOTED_LITERAL = /(['"`])(?:(?!\1).)*\1/g;

const PG_OBJECT_ID =
	/\b(?:relation|table|column|index|constraint|sequence|schema|function|trigger|view)\s+"[^"]+"/gi;

const COLLAPSE_WHITESPACE = /\s+/g;

const MAX_TEMPLATE_LENGTH = 300;

const BUILTIN_ALLOWLIST = new Set([
	"string",
	"number",
	"boolean",
	"int",
	"float",
	"double",
	"char",
	"void",
	"null",
	"undefined",
	"object",
	"array",
	"true",
	"false",
	"none",
	"SELECT",
	"INSERT",
	"UPDATE",
	"DELETE",
	"CREATE",
	"ALTER",
	"DROP",
	"FROM",
	"WHERE",
	"AND",
	"OR",
	"NOT",
	"NULL",
	"DEFAULT",
	"PRIMARY",
	"KEY",
	"FOREIGN",
	"UNIQUE",
	"INDEX",
	"ON",
	"CONFLICT",
	"CONSTRAINT",
	"TABLE",
	"INTO",
	"VALUES",
	"SET",
	"BEGIN",
	"COMMIT",
	"ROLLBACK",
	"TRANSACTION",
]);

export function normalize(message: string, knownPackages: Set<string> = new Set()): string {
	let text = message;

	// 1a. URLs first (before paths, since URLs contain path-like segments)
	text = text.replace(URL_RE, "<URL>");

	// 1b. Paths inside node_modules/site-packages → <pkg:NAME>, others → <P>
	text = text.replace(NODE_MODULES_PATH, (_m, name) => `<pkg:${name}>`);
	text = text.replace(SITE_PACKAGES_PATH, (_m, name) => `<pkg:${name}>`);
	text = text.replace(ABSOLUTE_PATH, "<P>");
	text = text.replace(RELATIVE_PATH, "<P>");

	// 2. Emails, UUIDs, dates, IPs
	text = text.replace(EMAIL_RE, "<E>");
	text = text.replace(UUID_RE, "<U>");
	text = text.replace(ISO_DATE_RE, "<T>");
	text = text.replace(IPV4_RE, "<IP>");
	text = text.replace(IPV6_RE, "<IP>");

	// 3. Hex runs (≥6 chars with at least one digit) → <H>, standalone numbers → <N>
	text = text.replace(HEX_WITH_DIGIT, (match) => {
		if (/\d/.test(match) && /^[0-9a-fA-F]+$/.test(match)) {
			return "<H>";
		}
		return match;
	});
	text = text.replace(STANDALONE_NUMBER, (match, _dec, offset) => {
		const before = text[offset - 1];
		if (before && /[a-zA-Z_]/.test(before)) return match;
		return "<N>";
	});

	// 4. Quoted literals → <S>, unless they're a known package, builtin, or already a token
	text = text.replace(QUOTED_LITERAL, (match) => {
		const inner = match.slice(1, -1).trim();
		if (/^<\w+(?::[^>]+)?>$/.test(inner)) return inner;
		if (knownPackages.has(inner)) return `<pkg:${inner}>`;
		if (BUILTIN_ALLOWLIST.has(inner.toUpperCase())) return match;
		return "<S>";
	});

	// 5. Postgres object identifiers
	text = text.replace(PG_OBJECT_ID, (match) => {
		const keyword = match.split(/\s+/)[0];
		return `${keyword} <ID>`;
	});

	// 6. Collapse whitespace, trim, cut to 300 chars
	text = text.replace(COLLAPSE_WHITESPACE, " ").trim();
	if (text.length > MAX_TEMPLATE_LENGTH) {
		text = text.slice(0, MAX_TEMPLATE_LENGTH);
	}

	return text;
}
