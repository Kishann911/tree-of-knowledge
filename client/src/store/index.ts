import { randomBytes } from "node:crypto";
import { appendFile, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { treeHome } from "../paths.js";
import { withLock } from "./lock.js";

/** One error seen in this session, to notice when the agent keeps hitting it. */
export interface SeenError {
	count: number;
	/** When it was last seen, in milliseconds. */
	at: number;
}

export interface SessionState {
	injectedCardIds: string[];
	failureCount: number;
	/** Failures that Tree of Knowledge had no card for. */
	uncovered?: number;
	/** Whether the agent was caught repeating an error that a card covers. */
	loopedOnCard?: boolean;
	/** Commands that failed and got a card, and have not passed since (see solved.ts). */
	waiting?: { card_id: string; work: string[] }[];
	/** Errors by signature (see loop.ts). */
	errors?: Record<string, SeenError>;
	saveSuggested: boolean;
	/** Hash of the last prompt checked, so a prompt is only checked once. */
	lastPrompt?: string;
}

export type UsageEvent =
	| {
			type: "injected";
			card_id: string;
			pid: string | null;
			match: string;
			source?: "failure" | "prompt" | "edit";
	  }
	/** The agent was told to change approach after the same error kept coming back. */
	| { type: "loop"; card_id: string | null; count: number }
	| { type: "feedback"; card_id: string; solution_id: string; outcome: string; note?: string }
	/** A command that failed and got this card passed later in the same session. */
	| { type: "solved"; card_id: string }
	/** The agent was told it could offer to share a saved card. */
	| { type: "share_suggested"; card_id: string }
	/** A share link was made for a card. */
	| { type: "shared"; card_id: string };

// Every hook call is a separate process, so session state has to live on disk.
function sessionPath(sessionId: string): string {
	return join(treeHome(), "sessions", `${sessionId.replace(/[^\w-]/g, "_")}.json`);
}

export async function loadSession(sessionId: string): Promise<SessionState> {
	try {
		return JSON.parse(await readFile(sessionPath(sessionId), "utf-8")) as SessionState;
	} catch {
		return { injectedCardIds: [], failureCount: 0, saveSuggested: false };
	}
}

export async function saveSession(sessionId: string, state: SessionState): Promise<void> {
	await writeJson(sessionPath(sessionId), state);
}

/**
 * Loads the session, lets fn change it, and saves it if it changed, under a lock. Hooks for commands that run
 * in parallel would otherwise both read the old state and one would undo the other's change.
 * A hook never waits long: after two seconds it goes ahead without the lock.
 */
export async function updateSession<T>(
	sessionId: string,
	fn: (session: SessionState) => T | Promise<T>,
): Promise<T> {
	const path = sessionPath(sessionId);
	return withLock(
		path,
		async () => {
			const session = await loadSession(sessionId);
			const before = JSON.stringify(session);
			const result = await fn(session);
			if (JSON.stringify(session) !== before) await writeJson(path, session);
			return result;
		},
		{ waitMs: 2000, onTimeout: "run" },
	);
}

export async function deleteSession(sessionId: string): Promise<void> {
	await rm(sessionPath(sessionId), { force: true });
}

/** Tries again for about a second when Windows says that another program has the file open. */
export async function retryBusy<T>(fn: () => Promise<T>): Promise<T> {
	for (let delay = 10; ; delay *= 2) {
		try {
			return await fn();
		} catch (err) {
			const busy = ["EPERM", "EACCES", "EBUSY"].includes((err as NodeJS.ErrnoException).code ?? "");
			if (process.platform !== "win32" || !busy || delay > 640) throw err;
			await new Promise((resolve) => setTimeout(resolve, delay));
		}
	}
}

/** Writes JSON through a temporary file, so a crash never leaves half a file behind. */
export async function writeJson(path: string, data: unknown): Promise<void> {
	await mkdir(dirname(path), { recursive: true });
	// Unique per write: two writes from the same process must not share a temporary file.
	const tmp = `${path}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
	await writeFile(tmp, JSON.stringify(data, null, 2), "utf-8");
	await retryBusy(() => rename(tmp, path));
}

function eventsPath(): string {
	return join(treeHome(), "events.jsonl");
}

export async function recordEvent(event: UsageEvent): Promise<void> {
	await mkdir(treeHome(), { recursive: true });
	await appendFile(eventsPath(), `${JSON.stringify({ ...event, at: new Date().toISOString() })}\n`);
}

export async function readEvents(): Promise<UsageEvent[]> {
	let raw: string;
	try {
		raw = await readFile(eventsPath(), "utf-8");
	} catch {
		return [];
	}
	// A damaged line loses that one event, not the whole history.
	return raw.split("\n").flatMap((line) => {
		if (!line) return [];
		try {
			return [JSON.parse(line) as UsageEvent];
		} catch {
			return [];
		}
	});
}
