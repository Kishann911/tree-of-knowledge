export interface SecretMatch {
	type: string;
	line: number;
	span: [number, number];
	redacted: string;
}

interface SecretRule {
	id: string;
	pattern: RegExp;
	entropy?: number;
}

const RULES: SecretRule[] = [
	{
		id: "aws-access-key",
		pattern: /(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}/g,
	},
	{
		id: "aws-secret-key",
		pattern: /(?:aws_secret_access_key|secret_key)\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})["']?/gi,
	},
	{
		id: "github-token",
		pattern: /(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,255}/g,
	},
	{
		id: "generic-api-key",
		pattern:
			/(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)\s*[:=]\s*["']?([A-Za-z0-9_\-]{20,})["']?/gi,
	},
	{
		id: "private-key",
		pattern: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g,
	},
	{
		id: "generic-secret",
		pattern: /(?:secret|password|passwd|pwd|token|auth)\s*[:=]\s*["']([^"'\s]{8,})["']/gi,
	},
	{
		id: "jwt",
		pattern: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/g,
	},
	{
		id: "connection-string",
		// The password is the captured part, so a placeholder like <password> is not a secret.
		pattern:
			/(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|rediss?|amqps?):\/\/[^\s"':@/]*:([^\s"'@]+)@[^\s"']+/gi,
	},
	{
		id: "slack-token",
		pattern: /xox[boaprs]-[0-9]{10,}-[A-Za-z0-9-]+/g,
	},
	{
		id: "stripe-key",
		pattern: /(?:sk|pk)_(?:live|test)_[A-Za-z0-9]{20,}/g,
	},
];

const ALLOWLIST = new Set([
	"YOUR_API_KEY_HERE",
	"REPLACE_ME",
	"placeholder",
	"example",
	"test",
	"dummy",
	"xxx",
	"changeme",
]);

export function detectSecrets(text: string): SecretMatch[] {
	const matches: SecretMatch[] = [];
	const lines = text.split("\n");

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];

		for (const rule of RULES) {
			const re = new RegExp(rule.pattern.source, withGlobal(rule.pattern.flags));

			for (const match of line.matchAll(re)) {
				const value = match[1] ?? match[0];

				if (isAllowlisted(value)) continue;

				if (rule.entropy !== undefined && shannonEntropy(value) < rule.entropy) continue;

				matches.push({
					type: rule.id,
					line: i + 1,
					span: [match.index, match.index + match[0].length],
					redacted: redact(match[0]),
				});
			}
		}
	}

	return matches;
}

// Values that stand for a secret in docs and examples: <password>, ***, $PASSWORD, ${TOKEN}.
const PLACEHOLDER = /^(?:<[^<>]+>|\*+|\$\{?\w+\}?|\{\{?\s*\w+\s*\}?\}|password|pass|pwd|secret)$/i;

function isAllowlisted(value: string): boolean {
	const lower = value.toLowerCase();
	return (
		ALLOWLIST.has(lower) || /^[x]+$/i.test(value) || /^0+$/.test(value) || PLACEHOLDER.test(value)
	);
}

function redact(value: string): string {
	if (value.length <= 8) return "***";
	return `${value.slice(0, 4)}***${value.slice(-4)}`;
}

function shannonEntropy(str: string): number {
	const freq: Record<string, number> = {};
	for (const c of str) {
		freq[c] = (freq[c] ?? 0) + 1;
	}
	let entropy = 0;
	for (const count of Object.values(freq)) {
		const p = count / str.length;
		entropy -= p * Math.log2(p);
	}
	return entropy;
}

// matchAll needs the g flag; without it an exec loop would never end.
function withGlobal(flags: string): string {
	return flags.includes("g") ? flags : `${flags}g`;
}
