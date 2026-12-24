export interface EcosystemHint {
	ns: string;
	name: string;
	version: string;
}

const COMMAND_PATTERNS: Array<{
	pattern: RegExp;
	ns: string;
	name: string;
}> = [
	{ pattern: /^psql\b/, ns: "db", name: "postgres" },
	{ pattern: /^pg_/, ns: "db", name: "postgres" },
	{ pattern: /^mysql\b/, ns: "db", name: "mysql" },
	{ pattern: /^node\b/, ns: "rt", name: "node" },
	{ pattern: /^bun\b/, ns: "rt", name: "bun" },
	{ pattern: /^deno\b/, ns: "rt", name: "deno" },
	{ pattern: /^python[23]?\b/, ns: "rt", name: "python" },
	{ pattern: /^pip[3]?\b/, ns: "tool", name: "pip" },
	{ pattern: /^uv\b/, ns: "tool", name: "uv" },
	{ pattern: /^poetry\b/, ns: "tool", name: "poetry" },
	{ pattern: /^npm\b/, ns: "tool", name: "npm" },
	{ pattern: /^pnpm\b/, ns: "tool", name: "pnpm" },
	{ pattern: /^yarn\b/, ns: "tool", name: "yarn" },
	{ pattern: /^npx\b/, ns: "tool", name: "npx" },
	{ pattern: /^tsc\b/, ns: "npm", name: "typescript" },
	{ pattern: /^docker\b/, ns: "infra", name: "docker" },
	{ pattern: /^kubectl\b/, ns: "infra", name: "kubernetes" },
	{ pattern: /^terraform\b/, ns: "infra", name: "terraform" },
	{ pattern: /^cargo\b/, ns: "tool", name: "cargo" },
	{ pattern: /^rustc\b/, ns: "rt", name: "rust" },
	{ pattern: /^go\b/, ns: "rt", name: "go" },
	{ pattern: /^git\b/, ns: "tool", name: "git" },
];

export function detectEcosystem(command: string): EcosystemHint | null {
	const trimmed = command.trim();
	for (const { pattern, ns, name } of COMMAND_PATTERNS) {
		if (pattern.test(trimmed)) {
			return { ns, name, version: "x" };
		}
	}
	return null;
}
