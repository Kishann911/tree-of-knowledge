import { type InjectionMatch, scanForInjection } from "./injection.js";
import { type LintResult, lintVerifyCmd } from "./lint.js";
import { type PiiMatch, detectPii, redactPii } from "./pii.js";
import { type SecretMatch, detectSecrets } from "./secrets.js";

export interface SanitizeResult {
	clean: boolean;
	secrets: SecretMatch[];
	pii: PiiMatch[];
	injection: InjectionMatch[];
	verifyLint: LintResult | null;
	sanitizedText: string;
}

export interface SanitizeOptions {
	text: string;
	verifyCmd?: string;
	redactPii?: boolean;
}

export function sanitize(options: SanitizeOptions): SanitizeResult {
	const { text, verifyCmd } = options;

	const secrets = detectSecrets(text);
	const pii = detectPii(text);
	const injection = scanForInjection(text);
	const verifyLint = verifyCmd ? lintVerifyCmd(verifyCmd) : null;

	const hasSecrets = secrets.length > 0;
	const hasHighInjection = injection.some((m) => m.severity === "high");
	const hasVerifyErrors = verifyLint !== null && !verifyLint.ok;

	const clean = !hasSecrets && !hasHighInjection && !hasVerifyErrors;

	let sanitizedText = text;
	if (options.redactPii !== false) {
		sanitizedText = redactPii(sanitizedText);
	}

	if (hasSecrets) {
		for (const secret of secrets.toReversed()) {
			const lines = sanitizedText.split("\n");
			const line = lines[secret.line - 1];
			if (line) {
				lines[secret.line - 1] =
					line.slice(0, secret.span[0]) + secret.redacted + line.slice(secret.span[1]);
				sanitizedText = lines.join("\n");
			}
		}
	}

	return {
		clean,
		secrets,
		pii,
		injection,
		verifyLint,
		sanitizedText,
	};
}
