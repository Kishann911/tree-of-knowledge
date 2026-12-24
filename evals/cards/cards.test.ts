import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractPid } from "@tree/pid";
import type { Card } from "@tree/schema";
import { describe, expect, it } from "vitest";
// The built client, so the test checks the same matching code the plugins ship.
import {
	describedProblem,
	findByPattern,
	findByTags,
	matchError,
	proseOf,
	searchCards,
} from "../../client/dist/lookup.js";

const packsDir = fileURLToPath(new URL("../../dist/packs", import.meta.url));

function loadPacks(dir: string): Card[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const path = join(dir, e.name);
		if (e.isDirectory()) return loadPacks(path);
		if (!e.name.endsWith(".json") || e.name === "manifest.json") return [];
		return (JSON.parse(readFileSync(path, "utf-8")) as { cards: Card[] }).cards;
	});
}

const cards = loadPacks(packsDir);
const titleOf = (c: Card | undefined) => (c ? `${c.title} (${c.id})` : "nothing");

describe("seed cards", () => {
	it("has at least 1000 cards", () => {
		expect(cards.length).toBeGreaterThanOrEqual(1000);
	});

	it("has unique titles", () => {
		const seen = new Map<string, string>();
		const dupes = cards.filter((c) => {
			const key = c.title.toLowerCase();
			if (seen.has(key)) return true;
			seen.set(key, c.id);
			return false;
		});
		expect(dupes.map((c) => c.title)).toEqual([]);
	});

	it("every example is matched by its own card, after a failed command", async () => {
		const wrong: string[] = [];
		// Gotchas match code instead of errors; integration/edit.test.ts checks them.
		for (const card of cards.filter((c) => c.kind !== "gotcha")) {
			for (const example of card.examples ?? []) {
				const pid = (await extractPid("", example))?.pid ?? null;
				const found = matchError(cards, pid, example);
				if (found?.card.id !== card.id) {
					wrong.push(`${titleOf(card)} → got ${titleOf(found?.card)}`);
				}
			}
		}
		expect(wrong).toEqual([]);
	});

	it("every card with patterns is found when its error is pasted into a prompt", () => {
		const missing = cards
			.filter((c) => c.match)
			.filter((c) => (c.examples ?? []).some((e) => !findByPattern(cards, e).includes(c)))
			.map((c) => c.title);
		expect(missing).toEqual([]);
	});

	it("knows at least 90 fixes that were run for real", () => {
		const proven = cards.filter((c) =>
			c.solutions.some((s) => s.evidence?.sandbox?.some((e) => e.ok)),
		);
		expect(proven.length).toBeGreaterThanOrEqual(90);
	});

	it("stays quiet on ordinary requests", () => {
		const prompts = [
			"add a login page with email and password",
			"refactor the user service into smaller functions",
			"write unit tests for the cart module",
			"explain how this repository is structured",
			"rename the variable data to userData everywhere",
			"create a REST endpoint that returns all orders",
			"update the README with installation steps",
			"add dark mode to the settings screen",
			"set up a GitHub Actions workflow that runs tests",
			"convert this class component to a function component with hooks",
			"add pagination to the products query",
			"make the navbar responsive on mobile",
			"fix the failing login test",
			"the checkout page has a bug where the total is wrong",
			"why does my component render twice",
			"fix the bug where the button doesn't work on mobile",
			"the login form throws when email is empty",
			"tests are failing after I renamed the function",
			"deploy failed, can you look",
			"the docker image is too big, can you make it smaller without errors",
			"add error handling to the api routes",
			"python script fails to parse the date column",
			"my node server crashes sometimes, add logging",
			"why does the postgres query return duplicate rows, fix the issue",
			"the npm script for lint doesn't work on windows",
			"add retry logic when the fetch fails",
			"the pipeline is stuck, check the github actions workflow",
			"git commit message for this change, the build is not broken",
			"the react component renders the wrong user name, fix the bug",
			"add a missing test for the invoice total",
			"show a blank page placeholder while the data loads",
			// Questions from real conversations that once got a card for their tool words alone.
			"touch events won't go through to the activity below, what should I set the layout width and height to?",
			"with flask and rabbitmq, the endpoint waits for a reply on a queue and should answer with a timeout error after 350ms",
			"does docker use more storage when an image cache already exists for these commands?",
			"I have an issue with how the file manager handles the s3 bucket, creating a folder fails",
			"could you look up the webtorrent source to see where the desktop app talks to the aria2c daemon, it fails",
		];
		const noisy = prompts.filter((p) => findByPattern(cards, p).length > 0 || findByTags(cards, p));
		expect(noisy).toEqual([]);
	});

	it("reads only the sentences a person wrote, not pasted code, commands or logs", () => {
		const text = [
			"This is the dockerfile and the error I get when the lambda starts:",
			"FROM public.ecr.aws/lambda/python:3.11",
			"COPY requirements.txt .",
			"from transformers import AutoTokenizer",
			'tokenizer = AutoTokenizer.from_pretrained("./model")',
			"const client = new Client({ region });",
			"2023/08/30 02:38:29 failed to resolve service endpoint",
			"[INFO] Starting worker",
			"Mode                 LastWriteTime         Length Name",
			"ImportError: cannot import name 'x' from 'y'",
			"Why does it still fail after I rebuilt the image?",
		].join("\n");
		expect(proseOf(text).split("\n")).toEqual([
			"This is the dockerfile and the error I get when the lambda starts:",
			"Why does it still fail after I rebuilt the image?",
		]);
	});

	it("does not guess a card from the words around a pasted error it does not know", () => {
		const log = Array.from({ length: 30 }, (_, i) => `  at step${i} (build.rs:${i}:7)`).join("\n");
		const prompt = `I get this error on Windows when building the native binding:\n${log}\nfatal: frobnicate exited with code 3\nWe had to use MSVC and NASM, any ideas?`;
		expect(describedProblem(prompt)).toBeNull();
		expect(
			describedProblem("my docker build fails because the COPY step can't find the file"),
		).toBe("my docker build fails because the COPY step can't find the file");
	});

	it("finds the card when a user describes a common problem", () => {
		const cases: [string, string][] = [
			[
				"I get Error: Cannot find module 'express' when running node server.js",
				"Cannot find module (CommonJS require)",
			],
			[
				"npm install fails with ERESOLVE unable to resolve dependency tree",
				"npm cannot resolve peer dependencies",
			],
			[
				"my next.js app shows Hydration failed because the server rendered HTML didn't match the client",
				"React hydration failed (server and client HTML differ)",
			],
			[
				"pip install says error: externally-managed-environment, what do I do",
				"pip error externally-managed-environment",
			],
			[
				"git push says ! [rejected] main -> main (fetch first)",
				"git push rejected, remote contains work you do not have",
			],
			[
				"my docker container cannot connect to postgres on localhost, connection refused",
				"Could not connect to PostgreSQL (connection refused on 5432)",
			],
			["CORS error when my react app calls the api", "Blocked by CORS policy"],
			// React throws this error only for state set during render, whatever the user thinks the
			// cause is; a loop in useEffect throws "Maximum update depth exceeded" instead.
			["useEffect causes infinite loop with too many re-renders error", "Too many re-renders"],
			[
				"setState in useEffect gives maximum update depth exceeded",
				"Maximum update depth exceeded",
			],
			["prisma can't reach database server error", "Prisma P1001 Can't reach database server"],
			[
				"the vite dev server fails, process is not defined in the browser",
				"process is not defined in the browser",
			],
			[
				"jest fails with unexpected token export in node_modules",
				"Jest encountered an unexpected token",
			],
			[
				"my nginx gives 502 bad gateway, how do I fix it",
				"Nginx 502 Bad Gateway, connect() failed upstream",
			],
			["rust says missing lifetime specifier", "Rust missing lifetime specifier (E0106)"],
			["laravel 419 page expired on form submit", "Laravel 419 Page Expired"],
			[
				"github actions permission denied to github-actions[bot] when pushing",
				"Permission to repo denied to github-actions[bot]",
			],
			[
				"my vite app shows a blank page on github pages",
				"Vite build shows a blank page because of the base path",
			],
			["ollama model not found error", "Ollama model not found, try pulling it first"],
			["terraform says resource already exists", "Terraform resource already exists"],
			["mongoose cast to objectid failed error", "Mongoose CastError, Cast to ObjectId failed"],
		];
		const wrong = cases
			.map(([prompt, title]) => {
				const found = findByPattern(cards, prompt)[0] ?? findByTags(cards, prompt);
				return found?.title === title ? null : `${prompt} → ${found?.title ?? "nothing"}`;
			})
			.filter(Boolean);
		expect(wrong).toEqual([]);
	});

	it("search matches whole words and finds a card from a short or partial error line", () => {
		const top = (q: string) => [...findByPattern(cards, q), ...searchCards(cards, q, 3)][0]?.title;
		// "err" from "npm ERR!" must not count as a hit inside "inferred".
		expect(top("npm ERR! code ERESOLVE")).toBe("npm cannot resolve peer dependencies");
		expect(
			top("No 'Access-Control-Allow-Origin' header is present on the requested resource"),
		).toBe("Blocked by CORS policy");
		expect(top("No Access-Control-Allow-Origin header is present")).toBe("Blocked by CORS policy");
		expect(top("CORS No Access-Control-Allow-Origin header")).toBe("Blocked by CORS policy");
		// A rare word ("wheel") outweighs common ones ("pip", "install", "fails").
		expect(searchCards(cards, "pip install fails building wheel", 1)[0]?.title).toBe(
			"Failed building wheel (subprocess-exited-with-error)",
		);
	});
});
