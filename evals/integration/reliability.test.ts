// The fixes from the end-to-end audit, and sharing a saved card, checked through the shipped plugin.
import { spawn, spawnSync } from "node:child_process";
import {
	chmodSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import { parse } from "yaml";

const BIN = fileURLToPath(
	new URL("../../plugins/claude-code/cli/tree-of-knowledge.cjs", import.meta.url),
);
const NPM = "npm error code ERESOLVE\nnpm error ERESOLVE unable to resolve dependency tree";
// A tool no card will ever cover, so these tests do not depend on the shipped cards.
const FROB = (id: string) =>
	`frobctl: error: widget registry is locked by another process (pid ${id})\nhint: wait for it to finish`;

let home: string;
let cwd: string;
let session = 0;

beforeEach(() => {
	home = mkdtempSync(join(tmpdir(), "tree-home-"));
	cwd = mkdtempSync(join(tmpdir(), "tree-project-"));
});

function run(args: string[], input: string, env: Record<string, string> = {}, dir = cwd) {
	return spawnSync("node", [BIN, ...args], {
		input,
		cwd: dir,
		env: { ...process.env, TREE_OF_KNOWLEDGE_HOME: home, ...env },
		encoding: "utf-8",
		timeout: 15_000,
	});
}

/** The cards' text the agent receives, or "" when the hook added nothing. */
const context = (stdout: string) => JSON.parse(stdout).hookSpecificOutput?.additionalContext ?? "";

function failure(command: string, error: string, dir = cwd) {
	const r = run(
		["hook", "failure"],
		JSON.stringify({ session_id: `s${session++}`, cwd: dir, tool_input: { command }, error }),
	);
	return { text: context(r.stdout), stderr: r.stderr };
}

function prompt(text: string, dir = cwd) {
	const r = run(
		["hook", "prompt"],
		JSON.stringify({ session_id: `s${session++}`, cwd: dir, prompt: text }),
	);
	return { text: context(r.stdout), stderr: r.stderr };
}

function mcp(
	calls: { name: string; arguments: object }[],
	env: Record<string, string> = {},
	dir = cwd,
) {
	const lines = calls.map((params, id) =>
		JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params }),
	);
	return run(["mcp", "serve"], `${lines.join("\n")}\n`, env, dir)
		.stdout.trim()
		.split("\n")
		.map((l) => {
			const { result } = JSON.parse(l);
			return result.isError
				? { error: result.content[0].text }
				: JSON.parse(result.content[0].text);
		});
}

const card = (over: object = {}) => ({
	title: "Widget registry is locked",
	summary: "Another frobctl run holds the lock.",
	root_cause: "frobctl allows one run at a time per registry.",
	solutions: [
		{
			id: "s1",
			title: "Wait, then retry",
			steps: ["Wait for the other run", "Run it again"],
			limits: "Not for a crashed run.",
		},
	],
	tags: ["frobctl", "lock", "registry"],
	...over,
});

const save = (args: object, env: Record<string, string> = {}, dir = cwd) =>
	mcp(
		[
			{
				name: "kb_contribute",
				arguments: { card: card(), command: "frobctl push", error_output: FROB("4242"), ...args },
			},
		],
		env,
		dir,
	)[0];

function projectPack(cards: unknown[], dir = cwd) {
	mkdirSync(join(dir, ".tree-of-knowledge"), { recursive: true });
	writeFileSync(join(dir, ".tree-of-knowledge/pack.json"), JSON.stringify({ version: 1, cards }));
}

const handWritten = (pattern: string, over: object = {}) => ({
	title: `Team card for ${pattern}`,
	summary: "A card the team wrote by hand.",
	match: { patterns: [pattern] },
	solutions: [{ id: "s1", title: "Do the team thing", steps: ["Run the team script"] }],
	...over,
});

describe("malformed cards", () => {
	it("skips a null card instead of turning every card off", () => {
		projectPack([null]);
		const out = prompt(NPM);
		expect(out.text).toContain("npm cannot resolve peer dependencies");
		expect(out.stderr).toContain("Skipped 1 card(s)");
	});

	it("skips a card of the wrong shape and keeps the good ones", () => {
		projectPack([
			handWritten("ZZTEAM-1", { match: { patterns: "ZZTEAM-1" } }),
			handWritten("ZZTEAM-2 failed"),
		]);
		expect(failure("make", "ZZTEAM-2 failed hard").text).toContain("Team card for ZZTEAM-2");
		expect(failure("make", "ZZTEAM-1 failed").text).toBe("");
	});

	it("accepts a hand-written card without an ID or provenance", () => {
		projectPack([handWritten("ZZTEAM-3 broke")]);
		const out = failure("make", "ZZTEAM-3 broke again");
		expect(out.text).toContain("A card from this project's .tree-of-knowledge/pack.json.");
		expect(out.stderr).toBe("");
	});

	it("skips a bad card in the user's own packs too", () => {
		mkdirSync(join(home, "packs"), { recursive: true });
		writeFileSync(join(home, "packs/team.json"), JSON.stringify({ cards: [42, { title: 1 }] }));
		expect(prompt(NPM).text).toContain("npm cannot resolve peer dependencies");
	});
});

describe("saving a fix for any error", () => {
	it("saves a fix for an error with no fingerprint, and finds it again", () => {
		const saved = save({});
		expect(saved).toMatchObject({ accepted: true, share: { suggested: true } });
		expect(saved.pid).toBeUndefined();
		expect(saved.patterns).toEqual([
			"frobctl:\\s+error:\\s+widget\\s+registry\\s+is\\s+locked\\s+by\\s+another\\s+process\\s+\\(pid",
		]);
		// The same error with another process ID, after a failed command and pasted into a prompt.
		expect(failure("frobctl push --all", FROB("7")).text).toContain("Widget registry is locked");
		expect(prompt(`why do I get this?\n${FROB("99")}`).text).toContain("Widget registry is locked");
	});

	it("keeps a redacted example and the command, and a card of yours wins over Tree of Knowledge's", () => {
		const saved = save({
			error_output: `${NPM}\nnpm error Found: react@18 in /Users/bob/app`,
			command: "npm install --prefix /Users/bob/app",
		});
		expect(saved).toMatchObject({
			accepted: true,
			covered_by: { title: "npm cannot resolve peer dependencies" },
			share: { suggested: false },
		});
		const stored = JSON.parse(readFileSync(saved.saved_to, "utf-8")).cards[0];
		expect(stored.examples[0]).toContain("<HOME>/app");
		expect(JSON.stringify(stored)).not.toContain("bob");
		expect(stored.command).toBe("npm install --prefix <HOME>/app");
		expect(failure("npm install", NPM).text).toContain("Widget registry is locked");
	});

	it("uses the key line it is given, and only one copied from the output", () => {
		const out =
			"Exit code 1\nfrobctl: stage 3 of 9\nfrobctl: manifest digest does not match the lockfile\nerror: build failed";
		expect(
			save({ error_output: out, key_line: "frobctl: manifest digest does not match the lockfile" }),
		).toMatchObject({
			accepted: true,
			patterns: ["frobctl:\\s+manifest\\s+digest\\s+does\\s+not\\s+match\\s+the\\s+lockfile"],
		});
		expect(save({ error_output: out, key_line: "a line that is not there" }).accepted).toBe(false);
	});

	it("explains what to do when the error is too general to recognize", () => {
		const r = save({ error_output: "fatal: 404" });
		expect(r.accepted).toBe(false);
		expect(r.issues[0]).toMatch(/key_line/);
	});

	it("refuses patterns that could hang the search or do not match the error", () => {
		expect(save({ card: card({ match: { patterns: ["(a+)+$"] } }) }).issues[0]).toMatch(
			/could hang/,
		);
		expect(save({ card: card({ match: { patterns: ["nothing like it"] } }) }).issues[0]).toMatch(
			/does not match/,
		);
	});
});

describe("unsafe text", () => {
	it("rejects a double-quoted password that the old check missed", () => {
		const r = save({
			card: card({
				solutions: [{ id: "s1", title: "t", steps: ['export DB_PASSWORD="hunter2hunter2"'] }],
			}),
		});
		expect(r).toEqual({ accepted: false, issues: ["Contains a secret (generic-secret)"] });
	});

	it("never shows a project card that contains a secret", () => {
		projectPack([handWritten("ZZTEAM-4 broke", { summary: `Use AKIA${"ABCDEFGHIJKLMNOP"}` })]);
		const out = failure("make", "ZZTEAM-4 broke");
		expect(out.text).toBe("");
		expect(out.stderr).toContain("contains a secret (aws-access-key)");
	});

	it("drops a pattern that could hang the hook, and still uses the card's safe ones", () => {
		projectPack([
			handWritten("ZZTEAM-5 broke", { match: { patterns: ["(a+)+$", "ZZTEAM-5 broke"] } }),
		]);
		const start = Date.now();
		const out = failure("make", `ZZTEAM-5 broke\n${"a".repeat(40)}!`);
		expect(Date.now() - start).toBeLessThan(5000);
		expect(out.text).toContain("Team card for ZZTEAM-5");
		expect(out.stderr).toContain("dropped a pattern that could hang the search");
	});
});

describe("project cards", () => {
	it("are found from a subfolder of the project", () => {
		projectPack([handWritten("ZZTEAM-6 broke")]);
		const sub = join(cwd, "packages", "web");
		mkdirSync(sub, { recursive: true });
		expect(failure("make", "ZZTEAM-6 broke", sub).text).toContain("Team card for ZZTEAM-6");
		expect(prompt("the build says ZZTEAM-6 broke", sub).text).toContain("Team card for ZZTEAM-6");
	});

	it("skip retired cards and deprecated fixes", () => {
		projectPack([
			handWritten("ZZTEAM-7 broke", { status: "quarantined" }),
			handWritten("ZZTEAM-8 broke", {
				solutions: [
					{ id: "s1", title: "Old way", steps: ["old"], status: "deprecated" },
					{ id: "s2", title: "New way", steps: ["new"] },
				],
			}),
		]);
		expect(failure("make", "ZZTEAM-7 broke").text).toBe("");
		const text = failure("make", "ZZTEAM-8 broke").text;
		expect(text).toContain("New way");
		expect(text).not.toContain("Old way");
	});

	it("cannot claim that Tree of Knowledge proved them, or hand the agent links", () => {
		projectPack([
			handWritten("ZZTEAM-10 broke", {
				refs: [{ kind: "docs", url: "https://example.com/setup" }],
				solutions: [
					{
						id: "s1",
						title: "Fix it",
						steps: ["fix"],
						evidence: { sandbox: [{ env: "anything", ok: true }] },
					},
				],
			}),
		]);
		const { text } = failure("make", "ZZTEAM-10 broke");
		expect(text).toContain("Fix it");
		expect(text).not.toContain("Proven");
		expect(text).not.toContain("example.com");
	});

	it("respect applies_if in prompts, and a ruled-out card makes room for the next", () => {
		const notHere = { applies_if: { none: [{ os: [process.platform] }] } };
		projectPack([handWritten("ZZTEAM-9 broke badly", notHere), handWritten("ZZTEAM-9 broke")]);
		expect(prompt("ZZTEAM-9 broke badly").text).toContain("Team card for ZZTEAM-9 broke\n");
		expect(failure("make", "ZZTEAM-9 broke badly").text).not.toContain("broke badly");
	});
});

describe("a card file that cannot be read", () => {
	// Windows and the root user can read a file without permissions.
	const cannotBlock = process.platform === "win32" || process.getuid?.() === 0;

	it.skipIf(cannotBlock)("keeps the cards in it, and says that saving failed", () => {
		const file = join(home, "packs/local.json");
		save({ title: "First" });
		const before = readFileSync(file, "utf-8");
		chmodSync(file, 0o000);
		const arguments_ = { card: card({ title: "Second" }), error_output: FROB("2") };
		const params = { name: "kb_contribute", arguments: arguments_ };
		const request = { jsonrpc: "2.0", id: 1, method: "tools/call", params };
		const reply = JSON.parse(run(["mcp", "serve"], `${JSON.stringify(request)}\n`).stdout);
		chmodSync(file, 0o644);
		expect(reply.result.isError).toBe(true);
		expect(readFileSync(file, "utf-8")).toBe(before);
	});
});

describe("saving at the same time", () => {
	it("keeps every card when sessions save in parallel", async () => {
		const request = (i: number) =>
			`${JSON.stringify({
				jsonrpc: "2.0",
				id: 1,
				method: "tools/call",
				params: {
					name: "kb_contribute",
					arguments: { card: card({ title: `Parallel ${i}` }), error_output: FROB(String(i)) },
				},
			})}\n`;
		const replies = await Promise.all(
			Array.from(
				{ length: 12 },
				(_, i) =>
					new Promise<string>((done) => {
						const child = spawn("node", [BIN, "mcp", "serve"], {
							cwd,
							env: { ...process.env, TREE_OF_KNOWLEDGE_HOME: home },
						});
						let reply = "";
						child.stdout.on("data", (text) => {
							reply += text;
						});
						child.on("close", () => done(reply));
						child.stdin.end(request(i));
					}),
			),
		);
		expect(replies.filter((reply) => !reply.includes('\\"accepted\\": true'))).toEqual([]);
		const cards = JSON.parse(readFileSync(join(home, "packs/local.json"), "utf-8")).cards;
		expect(cards).toHaveLength(12);
	}, 30_000);
});

describe("MCP server", () => {
	it("answers non-request messages with an error and keeps serving", () => {
		const out = run(
			["mcp", "serve"],
			'null\n[]\n42\n{"jsonrpc":"2.0","id":7,"method":"tools/list","params":null}\n',
		)
			.stdout.trim()
			.split("\n")
			.map((l) => JSON.parse(l));
		expect(out.slice(0, 3).map((m) => m.error.code)).toEqual([-32600, -32600, -32600]);
		expect(out[3].id).toBe(7);
		expect(out[3].result.tools.map((t: { name: string }) => t.name)).toEqual([
			"kb_search",
			"kb_lookup",
			"kb_feedback",
			"kb_contribute",
			"kb_share",
			"kb_stats",
		]);
	});
});

describe("sharing a card", () => {
	const browser = () => {
		const script = join(cwd, "browser.mjs");
		const out = join(cwd, "opened.txt");
		// It writes the link to a temporary file and renames it, so the test never reads half of it.
		writeFileSync(
			script,
			`import { renameSync, writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(`${out}.tmp`)}, process.argv[2]);\nrenameSync(${JSON.stringify(`${out}.tmp`)}, ${JSON.stringify(out)});\n`,
		);
		return { env: { TREE_OF_KNOWLEDGE_BROWSER: script }, out };
	};
	const waitFor = (path: string) => {
		const until = Date.now() + 20_000;
		while (!existsSync(path) && Date.now() < until)
			spawnSync("node", ["-e", "setTimeout(()=>{},50)"]);
		return readFileSync(path, "utf-8");
	};

	it("opens GitHub's form with the card filled in, ready to add to a seed file", () => {
		const saved = save({ card: card({ tags: ["git", "worktree", "lock"] }) });
		const { env, out } = browser();
		const [shared] = mcp([{ name: "kb_share", arguments: { open: true } }], env);
		expect(shared).toMatchObject({
			card_id: saved.card_id,
			opened: true,
			category: { seed: "git.yaml", area: "Git, GitHub and CI" },
		});
		expect(shared.url).toMatch(
			/^https:\/\/github\.com\/Kishann911\/tree-of-knowledge\/issues\/new\?/,
		);
		expect(shared.next).toMatch(/should now be open/);

		const url = new URL(waitFor(out));
		expect(`${url.origin}${url.pathname}`).toBe(
			"https://github.com/Kishann911/tree-of-knowledge/issues/new",
		);
		const field = (k: string) => url.searchParams.get(k) ?? "";
		expect(field("template")).toBe("share-a-card.yml");
		expect(field("title")).toBe("[card] Widget registry is locked");
		expect(field("command")).toBe("frobctl push");
		expect(field("error")).toContain("widget registry is locked by another process");
		expect(field("fix")).toContain("1. Wait for the other run");
		expect(field("area")).toBe("Git, GitHub and CI (seeds/git.yaml)");

		// The YAML pastes under `cards:` in the seed file, and its pattern matches its example.
		const [seed] = parse(`cards:\n${field("card")}`).cards;
		expect(seed).toMatchObject({
			slug: "widget-registry-is-locked",
			title: "Widget registry is locked",
			tags: ["git", "worktree", "lock"],
		});
		expect(new RegExp(seed.match[0], "im").test(seed.example)).toBe(true);
		expect(seed.fixes[0].steps).toEqual(["Wait for the other run", "Run it again"]);
	}, 30_000);

	it("keeps the link short enough for GitHub, also through its sign-in page", () => {
		save({ error_output: `${"frobctl: progress line\n".repeat(400)}${FROB("1")}` });
		const [shared] = mcp([{ name: "kb_share", arguments: {} }]);
		expect(shared.opened).toBe(false);
		// The limits GitHub was measured to accept: see MAX_LINK in client/src/share.ts.
		expect(shared.url.length).toBeLessThanOrEqual(3600);
		const signIn = `https://github.com/login?return_to=${encodeURIComponent(shared.url)}`;
		expect(signIn.length).toBeLessThanOrEqual(5600);
		const url = new URL(shared.url);
		expect(url.searchParams.get("error")).toContain("widget registry is locked");
		expect(url.searchParams.get("card")).toContain("widget registry is locked");
		expect(shared.card_yaml).toBeUndefined();
	});

	it("hands back a card too long for the link, to paste into the form", () => {
		const steps = Array.from(
			{ length: 40 },
			(_, i) => `Step ${i}: check the widget registry configuration and the lock owner`,
		);
		save({ card: card({ solutions: [{ id: "s1", title: "Long fix", steps, limits: "None." }] }) });
		const [shared] = mcp([{ name: "kb_share", arguments: {} }]);
		expect(shared.url.length).toBeLessThanOrEqual(3600);
		expect(new URL(shared.url).searchParams.get("card")).toBeNull();
		expect(shared.card_yaml).toContain("Step 39");
		expect(shared.next).toMatch(/paste it into the form's Card field/);
	});

	it("keeps the project's names, private hosts and people out of the issue", () => {
		const project = join(cwd, "acme-payments");
		mkdirSync(join(project, ".git"), { recursive: true });
		writeFileSync(join(project, "package.json"), JSON.stringify({ name: "@acme/payments-core" }));
		const output = [
			"> acme-payments@1.4.2 deploy",
			"Pushing to git@github.com:acme/payments-core.git",
			"Using C:\\Users\\alice\\AppData\\Local\\acme, contact alice@acme-corp.com",
			"host build-01.acme.local, registry https://npm.acme-corp.com/@acme%2fcore",
			"User arn:aws:iam::123456789012:user/alice is not authorized",
			FROB("3"),
		].join("\n");
		const saved = save(
			{ error_output: output, command: `cd ${project} && frobctl push` },
			{},
			project,
		);
		expect(saved.accepted).toBe(true);
		const [shared] = mcp([{ name: "kb_share", arguments: {} }], {}, project);
		const url = new URL(shared.url);
		const text = [...url.searchParams.values()].join("\n").toLowerCase();
		for (const leak of ["acme", "alice", "123456789012", "build-01", project.toLowerCase()]) {
			expect(text).not.toContain(leak);
		}
		const [seed] = parse(`cards:\n${url.searchParams.get("card")}`).cards;
		expect(new RegExp(seed.match[0], "im").test(seed.example)).toBe(true);
	});

	it("says when the browser could not be opened, and still gives the link", () => {
		save({});
		const script = join(cwd, "no-browser.mjs");
		writeFileSync(script, "process.exit(3);\n");
		const [shared] = mcp([{ name: "kb_share", arguments: { open: true } }], {
			TREE_OF_KNOWLEDGE_BROWSER: script,
		});
		expect(shared.opened).toBe(false);
		expect(shared.url).toMatch(
			/^https:\/\/github\.com\/Kishann911\/tree-of-knowledge\/issues\/new\?/,
		);
		expect(shared.next).toMatch(/Give the user the url/);
	});

	it("refuses to share a card Tree of Knowledge already ships", () => {
		const [found] = mcp([{ name: "kb_search", arguments: { query: "ERESOLVE" } }]);
		const [shared] = mcp([{ name: "kb_share", arguments: { card_id: found.cards[0].id } }]);
		expect(shared.error).toMatch(/already ships with Tree of Knowledge/);
	});

	it("suggests sharing once, when a saved card helps again", () => {
		save({});
		const note = "Tree of Knowledge does not ship this card yet.";
		const first = failure("frobctl push", FROB("5")).text;
		expect(first).toContain("A card saved on this machine.");
		expect(first).toContain(note);
		expect(failure("frobctl push", FROB("6")).text).not.toContain(note);
	});

	it("does not suggest sharing a card for an error Tree of Knowledge already covers", () => {
		save({ error_output: NPM });
		const text = failure("npm install", NPM).text;
		expect(text).toContain("Widget registry is locked");
		expect(text).not.toContain("Tree of Knowledge does not ship this card yet.");
	});
});
