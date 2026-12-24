export interface PiiMatch {
	type: string;
	line: number;
	span: [number, number];
	replacement: string;
}

// Each number rule needs the number to stand alone, so IDs, hashes and timestamps in error output
// are not mangled into "<PHONE>678".
const ALONE_BEFORE = String.raw`(?<![\w.:/+-])`;
const ALONE_AFTER = String.raw`(?![\w.:/-])`;
const NAME = String.raw`[^\\\s"'<>|:*?]+`;
// arn:partition:service:region:account: and the resource types whose names follow them.
const ARN_PREFIX = String.raw`\barn:aws[\w-]*:[\w-]+:[\w-]*:(?:\d{12}|<ACCOUNT>|aws)?:`;
const ARN_TYPES = String.raw`(?:user|role|assumed-role|group|policy|instance-profile|function|layer|table|secret|parameter|key|alias|repository|cluster|service|task|task-definition|instance|volume|stack|distribution|domain|stateMachine|topic|queue|db|snapshot)[/:]`;

const PII_PATTERNS: Array<{
	id: string;
	pattern: RegExp;
	replacement: string;
	/** A check the matched text must also pass. */
	valid?: (value: string) => boolean;
}> = [
	{
		id: "email",
		pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
		replacement: "<EMAIL>",
	},
	{
		// The account number in an AWS ARN, before the phone rule can take part of it.
		id: "aws-account",
		pattern: /(?<=\barn:aws[\w-]*:[\w-]*:[\w-]*:)\d{12}(?=:)/g,
		replacement: "<ACCOUNT>",
	},
	{
		// The name in an ARN's resource, keeping its type: user/<NAME>, function:<NAME>.
		id: "aws-resource-name",
		pattern: new RegExp(`(?<=${ARN_PREFIX}${ARN_TYPES})[^\\s"',;)\\]}]+`, "g"),
		replacement: "<NAME>",
	},
	{
		// A resource with no type, such as an S3 bucket and key.
		id: "aws-resource",
		pattern: new RegExp(`(?<=${ARN_PREFIX})(?!${ARN_TYPES}|<)[^\\s"',;)\\]}]+`, "g"),
		replacement: "<RESOURCE>",
	},
	{
		id: "phone",
		pattern: new RegExp(
			`${ALONE_BEFORE}(?:(?:\\+\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]\\d{3}[-.\\s]\\d{4}|\\+\\d{8,15})${ALONE_AFTER}`,
			"g",
		),
		replacement: "<PHONE>",
	},
	{
		id: "ssn",
		pattern: new RegExp(`${ALONE_BEFORE}\\d{3}-\\d{2}-\\d{4}${ALONE_AFTER}`, "g"),
		replacement: "<SSN>",
	},
	{
		id: "ip-address",
		pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
		replacement: "<IP>",
		valid: (ip) => ip.split(".").every((p) => Number.parseInt(p, 10) <= 255),
	},
	{
		id: "credit-card",
		pattern: new RegExp(`${ALONE_BEFORE}(?:\\d{4}[-\\s]?){3}\\d{4}${ALONE_AFTER}`, "g"),
		replacement: "<CC>",
		valid: luhn,
	},
	{
		id: "home-dir",
		pattern: /\/(?:Users|home)\/[a-zA-Z0-9._-]+/g,
		replacement: "<HOME>",
	},
	{
		// C:\Users\name, also with the doubled backslashes of JSON and stack traces. A name with
		// spaces is taken only when a folder follows it, so the rest of the sentence stays.
		id: "home-dir-windows",
		pattern: new RegExp(
			`\\b[A-Za-z]:\\\\{1,2}(?:Users|Documents and Settings)\\\\{1,2}(?:${NAME}(?: ${NAME})*(?=\\\\)|${NAME})`,
			"gi",
		),
		replacement: "<HOME>",
	},
	{
		// Hosts on suffixes that only exist inside a network. Not file names such as .env.local or
		// settings.local.json.
		id: "private-host",
		pattern:
			/(?<![\w.-])(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:internal|local|localdomain|corp|lan|intranet|private|home\.arpa)\b(?!\.\w|-)/gi,
		replacement: "<HOST>",
	},
];

function luhn(value: string): boolean {
	const digits = value.replace(/\D/g, "");
	let sum = 0;
	for (let i = 0; i < digits.length; i++) {
		let d = Number(digits[digits.length - 1 - i]);
		if (i % 2 === 1) {
			d *= 2;
			if (d > 9) d -= 9;
		}
		sum += d;
	}
	return sum % 10 === 0;
}

const CONTEXT_ALLOWLIST = [
	/localhost/i,
	/127\.0\.0\.1/,
	/0\.0\.0\.0/,
	/255\.255\.255\.\d+/,
	/example\.com/i,
	/test@/i,
	/node_modules/,
];

export function detectPii(text: string): PiiMatch[] {
	const matches: PiiMatch[] = [];
	const lines = text.split("\n");

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];

		for (const rule of PII_PATTERNS) {
			const re = new RegExp(rule.pattern.source, withGlobal(rule.pattern.flags));

			for (const match of line.matchAll(re)) {
				const value = match[0];

				if (CONTEXT_ALLOWLIST.some((al) => al.test(value))) continue;
				if (rule.valid && !rule.valid(value)) continue;

				matches.push({
					type: rule.id,
					line: i + 1,
					span: [match.index, match.index + match[0].length],
					replacement: rule.replacement,
				});
			}
		}
	}

	return matches;
}

export function redactPii(text: string): string {
	let result = text;
	for (const rule of PII_PATTERNS) {
		const re = new RegExp(rule.pattern.source, rule.pattern.flags);
		result = result.replace(re, (match) => {
			if (CONTEXT_ALLOWLIST.some((al) => al.test(match))) return match;
			if (rule.valid && !rule.valid(match)) return match;
			return rule.replacement;
		});
	}
	return result;
}

// matchAll needs the g flag; without it an exec loop would never end.
function withGlobal(flags: string): string {
	return flags.includes("g") ? flags : `${flags}g`;
}
