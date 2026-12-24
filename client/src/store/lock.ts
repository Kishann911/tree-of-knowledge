import { mkdir, rm, stat } from "node:fs/promises";
import { dirname } from "node:path";

export interface LockOptions {
	/** How long to wait for another process to finish. */
	waitMs?: number;
	/** A lock older than this was left by a process that died, so it is taken over. */
	staleMs?: number;
	/** What to do when the wait runs out: fail, or run without the lock. */
	onTimeout?: "throw" | "run";
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Whether another process holds the lock. On Windows, creating the folder also fails with EPERM
 * for a moment while another process is removing it.
 */
const isHeld = (code: string | undefined) =>
	code === "EEXIST" || (process.platform === "win32" && (code === "EPERM" || code === "EACCES"));

/** Never fails: a lock left behind is taken over once it is stale. */
const removeLock = (lock: string) =>
	rm(lock, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});

/**
 * Runs fn while holding a lock on path, so two processes cannot read, change and write the
 * same file at once and lose each other's changes. Creating a directory is atomic on every
 * platform, which makes it the lock.
 */
export async function withLock<T>(
	path: string,
	fn: () => Promise<T>,
	{ waitMs = 5000, staleMs = 10_000, onTimeout = "throw" }: LockOptions = {},
): Promise<T> {
	const lock = `${path}.lock`;
	await mkdir(dirname(lock), { recursive: true });
	const start = Date.now();
	for (let delay = 5; ; delay = Math.min(delay * 2, 100)) {
		try {
			await mkdir(lock);
			break;
		} catch (err) {
			const code = (err as NodeJS.ErrnoException).code;
			if (!isHeld(code)) throw err;
			if (Date.now() - start > waitMs) {
				if (onTimeout === "run") return fn();
				if (code !== "EEXIST") throw err;
				throw new Error(`Another Tree of Knowledge process is still writing ${path}. Try again.`);
			}
			const age = await stat(lock).then(
				(s) => Date.now() - s.mtimeMs,
				() => 0,
			);
			if (age > staleMs) await removeLock(lock);
			await sleep(delay + Math.random() * delay);
		}
	}
	try {
		return await fn();
	} finally {
		await removeLock(lock);
	}
}
