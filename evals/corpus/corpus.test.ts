// Real error output (cases/, recorded by capture.mjs) and real requests (prompts.json), run
// through the shipped plugin's hooks. Each one names the card it should get, or none.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { uuidFromSlug } from "../../scripts/card-id.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const seedsDir = fileURLToPath(new URL("../../seeds", import.meta.url));
const BIN = fileURLToPath(
	new URL("../../plugins/claude-code/cli/tree-of-knowledge.cjs", import.meta.url),
);

// Cards are named by seed file and slug, such as git/git-index-lock.
const idOf = new Map<string, string>();
const nameOf = new Map<string, string>();
for (const file of readdirSync(seedsDir).filter((f) => f.endsWith(".yaml"))) {
	for (const card of parse(readFileSync(join(seedsDir, file), "utf-8")).cards) {
		const name = `${file.replace(/\.yaml$/, "")}/${card.slug}`;
		const id = card.id ?? uuidFromSlug(card.slug);
		idOf.set(name, id);
		nameOf.set(id, name);
	}
}

interface Case {
	id: string;
	command: string;
	exit_code: number;
	output: string;
	card?: string | null;
}
interface Prompt {
	kind: "problem" | "pasted" | "writing" | "ordinary";
	prompt: string;
	card: string | null;
	known_miss?: string;
}

const cases: Case[] = readdirSync(join(here, "cases"))
	.filter((f) => f.endsWith(".json"))
	.sort()
	.map((f) => JSON.parse(readFileSync(join(here, "cases", f), "utf-8")));
const prompts: Prompt[] = JSON.parse(readFileSync(join(here, "prompts.json"), "utf-8"));

const home = mkdtempSync(join(tmpdir(), "tree-corpus-home-"));
const cwd = mkdtempSync(join(tmpdir(), "tree-corpus-cwd-"));
let session = 0;

/** The cards a hook shows the agent, by name, in order. */
function hook(event: "failure" | "prompt", payload: object): Promise<string[]> {
	return new Promise((resolve, reject) => {
		const child = spawn(process.execPath, [BIN, "hook", event], {
			cwd,
			env: { ...process.env, TREE_OF_KNOWLEDGE_HOME: home },
		});
		let out = "";
		child.stdout.on("data", (d) => {
			out += d;
		});
		child.on("error", reject);
		child.on("close", () => {
			const text: string = out ? (JSON.parse(out).hookSpecificOutput?.additionalContext ?? "") : "";
			resolve([...text.matchAll(/card="([^"]+)"/g)].map((m) => nameOf.get(m[1]) ?? m[1]));
		});
		child.stdin.end(JSON.stringify({ session_id: `corpus-${session++}`, cwd, ...payload }));
	});
}

/** A few at a time, so the test is quick without starting every process at once. */
async function inBatches<T, R>(items: T[], fn: (item: T) => Promise<R>, size = 8): Promise<R[]> {
	const out: R[] = [];
	for (let i = 0; i < items.length; i += size) {
		out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
	}
	return out;
}

const percent = (n: number, of: number) => `${n} of ${of} (${Math.round((100 * n) / of)}%)`;

describe("real error output", () => {
	it("names an existing card, or none, for every case", () => {
		const unlabelled = cases.filter((c) => c.card === undefined).map((c) => c.id);
		expect(
			unlabelled,
			'add "card" to these cases: a seed card such as "git/git-index-lock", or null',
		).toEqual([]);
		const unknown = cases
			.filter((c) => c.card && !idOf.has(c.card))
			.map((c) => `${c.id}: ${c.card}`);
		expect(unknown, "these cases name cards that are not in seeds/").toEqual([]);
	});

	it("gets the expected card after the command fails", async () => {
		const got = await inBatches(cases, (c) =>
			hook("failure", {
				tool_input: { command: c.command },
				error: `Exit code ${c.exit_code}\n${c.output}`,
			}),
		);
		const results = cases.map((c, i) => ({
			case: c.id,
			want: c.card ?? null,
			got: got[i][0] ?? null,
		}));
		const withCard = results.filter((r) => r.want);
		const without = results.filter((r) => !r.want);
		const right = withCard.filter((r) => r.got === r.want).length;
		const quiet = without.filter((r) => !r.got).length;
		console.log(
			`Real errors: ${percent(right, withCard.length)} got the right card, and ${quiet} of ${without.length} with no card to give got none.`,
		);
		expect(results.filter((r) => r.got !== r.want)).toEqual([]);
	}, 120_000);
});

describe("requests", () => {
	it("names existing cards", () => {
		const unknown = prompts.filter((p) => p.card && !idOf.has(p.card)).map((p) => p.card);
		expect(unknown).toEqual([]);
	});

	it("get the expected card, and none when they ask for code or describe no problem", async () => {
		const got = await inBatches(prompts, (p) => hook("prompt", { prompt: p.prompt }));
		const results = prompts.map((p, i) => ({ ...p, got: got[i] }));
		const LABEL = {
			problem: "Problems described in words",
			pasted: "Pasted errors",
			writing: "Requests to write code about an error",
			ordinary: "Ordinary requests",
		};
		for (const [kind, label] of Object.entries(LABEL)) {
			const group = results.filter((r) => r.kind === kind);
			const line =
				kind === "problem" || kind === "pasted"
					? `${percent(group.filter((r) => r.card && r.got.includes(r.card)).length, group.length)} got the right card`
					: `${group.filter((r) => r.got.length > 0).length} of ${group.length} got a card`;
			console.log(`${label}: ${line}.`);
		}
		// A card that is not the expected one sends the agent the wrong way.
		const wrong = results.filter((r) => r.got.some((g) => g !== r.card));
		expect(wrong.map((r) => ({ prompt: r.prompt, want: r.card, got: r.got }))).toEqual([]);
		const missed = results.filter((r) => r.card && !r.got.includes(r.card) && !r.known_miss);
		expect(missed.map((r) => ({ prompt: r.prompt, want: r.card }))).toEqual([]);
		const found = results.filter((r) => r.known_miss && r.card && r.got.includes(r.card));
		expect(
			found.map((r) => r.prompt),
			"now found: remove known_miss from these",
		).toEqual([]);
	}, 120_000);
});
