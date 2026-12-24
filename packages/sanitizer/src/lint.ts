export interface LintResult {
	ok: boolean;
	issues: LintIssue[];
}

interface LintIssue {
	code: string;
	message: string;
	severity: "error" | "warn";
}

const DANGEROUS_COMMANDS = [
	/\brm\s+-rf?\b/,
	/\bsudo\b/,
	/\bchmod\s+777\b/,
	/\bmkfs\b/,
	/\bdd\s+if=/,
	/\bformat\b/,
	/\b>\s*\/dev\/sd/,
	/\bcurl\b.*\|\s*(?:bash|sh|zsh)/,
	/\bwget\b.*\|\s*(?:bash|sh|zsh)/,
	/\beval\b/,
	/\bexec\b/,
	/\bdrop\s+(?:table|database|schema)\b/i,
	/\btruncate\s+table\b/i,
	/\bdelete\s+from\b.*\bwhere\s+1\s*=\s*1\b/i,
];

const SAFE_VERIFY_PATTERNS = [
	/^(?:npm|pnpm|yarn|bun)\s+(?:test|run\s+test|run\s+check|run\s+lint|run\s+typecheck)/,
	/^(?:npx|pnpx|bunx)\s+(?:jest|vitest|mocha|pytest|cargo\s+test)/,
	/^(?:python|python3)\s+-m\s+pytest/,
	/^(?:go\s+test|cargo\s+test|mix\s+test|bundle\s+exec\s+rspec)/,
	/^(?:tsc|biome|eslint|prettier)\s+--/,
	/^(?:curl|wget)\s+.*localhost/,
	/^(?:psql|mysql|sqlite3)\s+/,
	/^(?:echo|cat|head|tail|grep|wc|diff)\s+/,
	/^(?:ls|pwd|which|type|file)\s+/,
];

export function lintVerifyCmd(cmd: string): LintResult {
	const issues: LintIssue[] = [];

	if (!cmd || cmd.trim().length === 0) {
		issues.push({
			code: "EMPTY_CMD",
			message: "Verify command is empty",
			severity: "error",
		});
		return { ok: false, issues };
	}

	for (const pattern of DANGEROUS_COMMANDS) {
		if (pattern.test(cmd)) {
			issues.push({
				code: "DANGEROUS_CMD",
				message: `Command contains dangerous pattern: ${pattern.source}`,
				severity: "error",
			});
		}
	}

	if (cmd.includes("&&") || cmd.includes("||") || cmd.includes(";")) {
		const parts = cmd.split(/&&|\|\||;/).map((s) => s.trim());
		if (parts.length > 5) {
			issues.push({
				code: "COMPLEX_CMD",
				message: "Verify command has too many chained commands (>5)",
				severity: "warn",
			});
		}
	}

	if (cmd.includes("$") || cmd.includes("`")) {
		issues.push({
			code: "SHELL_EXPANSION",
			message: "Verify command contains shell expansion that could be exploited",
			severity: "warn",
		});
	}

	const isSafePattern = SAFE_VERIFY_PATTERNS.some((p) => p.test(cmd.trim()));
	if (!isSafePattern && issues.length === 0) {
		issues.push({
			code: "UNKNOWN_PATTERN",
			message: "Verify command does not match known safe patterns — manual review recommended",
			severity: "warn",
		});
	}

	return {
		ok: issues.every((i) => i.severity !== "error"),
		issues,
	};
}
