/**
 * Commands where a non-zero exit is normal behavior, not a bug.
 * Matched against the first word(s) of the command.
 */
export const IGNORE_EXIT_CODES: Record<string, Set<number>> = {
	grep: new Set([1]),
	rg: new Set([1]),
	test: new Set([1]),
	"[": new Set([1]),
	diff: new Set([1]),
	cmp: new Set([1]),
	"git diff --quiet": new Set([1]),
	which: new Set([1]),
	"command -v": new Set([1]),
	"git rev-parse": new Set([1, 128]),
};

export function shouldIgnore(command: string, exitCode: number): boolean {
	const trimmed = command.trim();
	for (const [pattern, codes] of Object.entries(IGNORE_EXIT_CODES)) {
		if ((trimmed === pattern || trimmed.startsWith(`${pattern} `)) && codes.has(exitCode)) {
			return true;
		}
	}
	return false;
}
