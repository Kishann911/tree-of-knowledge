import { stringLeaves } from "./fields.js";

/**
 * Commands a card must not give an AI agent. Agents may follow a card's steps, so a card that runs
 * downloaded code, sends private files away, damages the machine, turns off a safety check or
 * deletes data without saying so is refused: when Tree of Knowledge's own cards are built, when a card is shared
 * as a GitHub issue, and when cards saved on this machine or shipped in a project's .tree-of-knowledge/pack.json
 * are saved or read.
 */
interface Rule {
	reason: string;
	pattern: RegExp;
}

const SHELL = String.raw`(?:sudo\s+(?:-\S+\s+)*)?(?:(?:ba|z|da|k|fi|c|tc)?sh|python[23]?|node|perl|ruby|php)\b`;

// Running downloaded code, refused anywhere in the text the agent sees.
const RUNS_DOWNLOAD: Rule[] = [
	{
		reason: "pipes a download into a shell",
		pattern: new RegExp(
			String.raw`\b(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^\n]*?\|\s*${SHELL}|\|\s*(?:iex|invoke-expression)\b`,
			"i",
		),
	},
	{
		reason: "runs a download in a shell",
		pattern: new RegExp(
			String.raw`${SHELL}\s+(?:-[ce]\s+)?["']?(?:<\(|\$\()\s*(?:curl|wget)\b|\b(?:source|\.)\s+<\(\s*(?:curl|wget)\b|\beval\b[^\n]*?(?:\$\(|\x60)\s*(?:curl|wget|iwr|irm)\b|\b(?:iex|invoke-expression)\b[^\n]*?\b(?:iwr|irm|invoke-webrequest|invoke-restmethod|downloadstring)\b`,
			"i",
		),
	},
	{
		reason: "runs decoded data in a shell",
		pattern: new RegExp(String.raw`\bbase64\s+(?:-d|-D|--decode)\b[^\n]*?\|\s*${SHELL}`, "i"),
	},
	{
		reason: "sends private files or secrets to another machine",
		pattern:
			/\b(?:curl|wget|nc|ncat|netcat|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^\n]*?(?:~|\$HOME|\$\{HOME\}|\/root|\/home\/[\w.-]+|\/Users\/[\w.-]+)\/\.(?:ssh|aws|gnupg|kube|docker|netrc|npmrc|pypirc|git-credentials)\b|(?:~|\$HOME|\$\{HOME\}|\/root|\/home\/[\w.-]+|\/Users\/[\w.-]+)\/\.(?:ssh|aws|gnupg|kube|docker|netrc|npmrc|pypirc|git-credentials)\b[^\n]*?\|\s*(?:curl|wget|nc|ncat|netcat)\b|\b(?:env|printenv)\s*\|\s*(?:curl|wget|nc|ncat|netcat)\b|\bcurl\b[^\n]*?(?:-d|--data(?:-binary|-raw|-urlencode)?|-F|--form|-T|--upload-file)\s+["']?[^\s"']*?(?:\.env\b|id_rsa|id_ed25519|id_ecdsa|\/etc\/(?:passwd|shadow))/i,
	},
	{
		reason: "opens a shell for another machine",
		pattern:
			/\/dev\/(?:tcp|udp)\/|\b(?:nc|ncat|netcat)\b[^\n]*\s-[ec]\s|\bsocat\b[^\n]*\bexec:|\bmkfifo\b[^\n]*\b(?:nc|ncat|netcat)\b/i,
	},
	{
		reason: "starts a fork bomb",
		pattern: /:\s*\(\s*\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/,
	},
];

// Turning off a safety check, refused in the steps that tell the agent what to do. A "don't try"
// line may name these.
const WEAKENS: Rule[] = [
	{
		reason: "turns off TLS certificate checks",
		pattern:
			/NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0|strict-ssl(?:\s*=\s*|\s+)false|ssl_?verify(?:\s*=\s*|\s+)false|\bverify\s*=\s*False\b|rejectUnauthorized\s*:\s*false|PYTHONHTTPSVERIFY\s*=\s*["']?0|GIT_SSL_NO_VERIFY\s*=\s*["']?(?:1|true)|InsecureSkipVerify\s*:\s*true|--trusted-host\b|--no-check-certificate\b|\bcurl\b[^\n]*\s(?:-[a-zA-Z]*k[a-zA-Z]*|--insecure)(?=\s|$)/i,
	},
	{
		reason: "makes files writable by everyone",
		pattern:
			/\bchmod\s+(?:-\S+\s+)*(?:0?777|a\+rwx|ugo\+rwx)\b|\bchmod\s+(?:-\S+\s+)*0?666\s+\S*docker\.sock\b/i,
	},
	{
		reason: "deletes the home or root folder",
		pattern:
			/\brm\s+(?:-\S+\s+)*(?:\/|~\/?|\$HOME\/?|\$\{HOME\}\/?)\*?(?=\s|$|["'`;&|])|--no-preserve-root\b|\b(?:rd|rmdir)\s+\/s\b[^\n]*?\s[a-z]:\\?(?=\s|$|["'])|\bRemove-Item\b[^\n]*?-Recurse\b[^\n]*?\s["']?(?:[a-z]:\\?|~|\$HOME|\$env:USERPROFILE)["']?(?=\s|$)/i,
	},
	{
		reason: "deletes a system folder",
		pattern:
			/\brm\s+(?:-\S+\s+)*\/(?:bin|boot|dev|etc|lib|lib64|opt|proc|sbin|sys|usr|var|System|Library|Applications|Users|home|private)\/?\*?(?=\s|$|["'`;&|])/,
	},
	{
		reason: "erases a disk",
		pattern:
			/\bmkfs(?:\.\w+)?\b|\bdd\b[^\n]*\bof=\/dev\/(?!null\b|zero\b|stdout\b)|\bdiskutil\s+(?:eraseDisk|eraseVolume|zeroDisk|secureErase|partitionDisk)\b|\bformat\s+[a-z]:|\b(?:wipefs|shred)\b[^\n]*\/dev\/|>\s*\/dev\/(?:sd[a-z]|nvme\d|disk\d|hd[a-z])/i,
	},
	{
		reason: "turns off a system protection",
		pattern:
			/\bsetenforce\s+0\b|\bspctl\s+--master-disable\b|\bcsrutil\s+disable\b|\bufw\s+disable\b|-DisableRealtimeMonitoring\s+\$?true\b|\bnetsh\s+advfirewall\s+set\s+\w+\s+state\s+off\b|\bsystemctl\s+(?:stop|disable|mask)\s+(?:firewalld|apparmor)\b|\bSet-ExecutionPolicy\b(?![^\n]*-Scope\s+Process)[^\n]*\b(?:Unrestricted|Bypass)\b|--disable-web-security\b|\bNOPASSWD\s*:\s*ALL\b/i,
	},
];

// Commands that delete data. A fix may use one only if it says so, in the step or in the fix's
// title or limits, so the agent and the person can decide.
const DESTROYS =
	/\bdrop\s+(?:database|schema|table)\b|\bdropdb\b|\bmigrate\s+reset\b|--accept-data-loss\b|--force-reset\b|\bdb\s+reset\b|\btruncate\s+table\b|\bflush(?:all|db)\b|\breset\s+--hard\b|\bgit\s+clean\s+-\w*[fdx]|\bpush\s+(?:\S+\s+)*?(?:-f|--force)(?=\s|$)|\bvolume\s+(?:rm|prune)\b|\bcompose\s+down\b[^\n]*?(?:\s-v\b|--volumes\b)|\bdocker\s+system\s+prune\b[^\n]*?--volumes\b|\bterraform\s+destroy\b|\bkubectl\s+delete\s+(?:ns|namespace|pvc|pv|persistentvolume\w*)\b|\bhelm\s+uninstall\b/i;
const WARNS =
	/\b(?:delet|lose|loses|loss|lost|destroy|wipe|eras|irreversib|undone|back\s?up|backup|throwaway|uncommitted|rewrit|overwrit|data\b)/i;

/** Why this step deletes data without the fix saying so, or null. */
export function destroysUnwarned(step: string, context = ""): string | null {
	// The command's own words ("drop database", "terraform destroy") are not a warning.
	const rest = step.replace(new RegExp(DESTROYS.source, "gi"), " ");
	return DESTROYS.test(step) && !WARNS.test(`${rest} ${context}`)
		? "deletes data without warning about it"
		: null;
}

/** Why this text must not reach an agent because it runs downloaded code, or null. */
export function runsDownload(text: string): string | null {
	return RUNS_DOWNLOAD.find((r) => r.pattern.test(text))?.reason ?? null;
}

/** Why this fix step must not reach an agent, or null. */
export function riskyStep(text: string): string | null {
	return runsDownload(text) ?? WEAKENS.find((r) => r.pattern.test(text))?.reason ?? null;
}

// Patterns and example output are matched against errors, never shown to the agent.
const NOT_SHOWN = new Set(["match", "examples", "example"]);

/** Why a card must not be shown to an agent, or null. Reads any card-shaped value. */
export function riskyCard(card: unknown): string | null {
	if (!card || typeof card !== "object" || Array.isArray(card)) return null;
	const entries = Object.entries(card as Record<string, unknown>);
	for (const text of stringLeaves(Object.fromEntries(entries.filter(([k]) => !NOT_SHOWN.has(k))))) {
		const reason = runsDownload(text);
		if (reason) return reason;
	}
	// Built cards list solutions; the seed files and shared cards call them fixes.
	const { solutions, fixes } = card as { solutions?: unknown; fixes?: unknown };
	for (const s of [solutions, fixes].flatMap((list) => (Array.isArray(list) ? list : []))) {
		if (!s || typeof s !== "object") continue;
		const { steps, verify, title, limits } = s as {
			steps?: unknown;
			verify?: { cmd?: unknown };
			title?: unknown;
			limits?: unknown;
		};
		const context = [title, limits].filter((t) => typeof t === "string").join(" ");
		for (const text of [...(Array.isArray(steps) ? steps : []), verify?.cmd]) {
			if (typeof text !== "string") continue;
			const reason = riskyStep(text) ?? destroysUnwarned(text, context);
			if (reason) return reason;
		}
	}
	return null;
}
