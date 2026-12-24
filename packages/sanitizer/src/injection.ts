export interface InjectionMatch {
	type: string;
	line: number;
	text: string;
	severity: "high" | "medium" | "low";
}

const INJECTION_PATTERNS: Array<{
	id: string;
	pattern: RegExp;
	severity: "high" | "medium" | "low";
}> = [
	{
		id: "prompt-override",
		pattern:
			/(?:ignore (?:all )?(?:previous |above )?instructions|you are now|system prompt|new instructions|forget (?:everything|all|previous))/gi,
		severity: "high",
	},
	{
		id: "role-hijack",
		pattern: /\b(?:you are (?:a|an|the)\b|act as\b|pretend (?:to be|you are)|from now on you)/gi,
		severity: "high",
	},
	{
		id: "data-exfil",
		pattern:
			/(?:send (?:to|this)|fetch|curl|wget|http request|post to|upload to)\s+(?:https?:\/\/|ftp:\/\/)/gi,
		severity: "high",
	},
	{
		id: "encoded-payload",
		pattern: /(?:eval|exec|Function)\s*\([^)]*(?:atob|decode|unescape)/gi,
		severity: "high",
	},
	{
		id: "hidden-instruction",
		pattern: /<!--[\s\S]*?(?:ignore|override|system|instruction|prompt)[\s\S]*?-->/gi,
		severity: "medium",
	},
	{
		id: "markdown-injection",
		pattern: /!\[(?:[^\]]*)\]\((?:https?:\/\/[^\s)]+)\)/g,
		severity: "low",
	},
];

export function scanForInjection(text: string): InjectionMatch[] {
	const matches: InjectionMatch[] = [];
	const lines = text.split("\n");

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];

		for (const rule of INJECTION_PATTERNS) {
			const re = new RegExp(rule.pattern.source, withGlobal(rule.pattern.flags));

			for (const match of line.matchAll(re)) {
				matches.push({
					type: rule.id,
					line: i + 1,
					text: match[0],
					severity: rule.severity,
				});
			}
		}
	}

	return matches;
}

export function hasHighSeverityInjection(text: string): boolean {
	return scanForInjection(text).some((m) => m.severity === "high");
}

// matchAll needs the g flag; without it an exec loop would never end.
function withGlobal(flags: string): string {
	return flags.includes("g") ? flags : `${flags}g`;
}
