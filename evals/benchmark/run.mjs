#!/usr/bin/env node
// Runs the tasks in tasks.mjs with Claude Code, without Tree of Knowledge and with it, and checks each result
// with a script. It uses your Claude account, so it is not part of the tests.
//
//   node evals/benchmark/run.mjs [--model haiku] [--runs 1] [--at-once 6] [task...]
//
// Each run has its own copy of the project in a temporary folder and an empty Tree of Knowledge store. The
// results go to evals/benchmark/results/<model>.json.

import { execFile, spawn } from "node:child_process";
import {
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { tasks } from "./tasks.mjs";

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		model: { type: "string", default: "haiku" },
		runs: { type: "string", default: "1" },
		"at-once": { type: "string", default: "6" },
	},
});
const here = fileURLToPath(new URL(".", import.meta.url));
const plugin = join(here, "../../plugins/claude-code");
const work = realpathSync(mkdtempSync(join(tmpdir(), "tree-benchmark-")));
const chosen = tasks.filter((t) => positionals.length === 0 || positionals.includes(t.id));
const run = promisify(execFile);

const put = (dir, files = {}) => {
	for (const [file, text] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, file)), { recursive: true });
		writeFileSync(join(dir, file), text);
	}
};
const envFor = (dir, home) => {
	const { CLAUDECODE, CLAUDE_CODE_ENTRYPOINT, ...env } = process.env;
	return {
		...env,
		TREE_OF_KNOWLEDGE_HOME: join(home, ".tree-of-knowledge"),
		PATH: `${join(dir, ".venv/bin")}${delimiter}${process.env.PATH}`,
	};
};

async function template(task) {
	const dir = join(work, "templates", task.id);
	mkdirSync(dir, { recursive: true });
	put(dir, task.files);
	if (task.npm) {
		await run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error", ...task.npm], {
			cwd: dir,
		});
	}
	if (task.pip) writeFileSync(join(dir, "requirements.txt"), `${task.pip.join("\n")}\n`);
	return dir;
}

function agent(task, dir, home, withTree) {
	const args = [
		...["-p", task.prompt, "--model", values.model, "--setting-sources", "project"],
		...["--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits"],
		...["--allowedTools", "Bash,Read,Write,Edit,Glob,Grep"],
		...(withTree ? ["--plugin-dir", plugin] : []),
	];
	return new Promise((resolve) => {
		const child = spawn("claude", args, {
			cwd: dir,
			env: envFor(dir, home),
			stdio: ["ignore", "pipe", "ignore"],
		});
		const timer = setTimeout(() => child.kill(), 300_000);
		let out = "";
		child.stdout.on("data", (d) => {
			out += d;
		});
		child.on("close", () => {
			clearTimeout(timer);
			resolve(out);
		});
	});
}

async function one(task, from, arm, n) {
	const home = join(work, "runs", `${task.id}-${arm}-${n}`);
	const dir = join(home, "app");
	cpSync(from, dir, { recursive: true, verbatimSymlinks: true });
	const env = envFor(dir, home);
	// A virtual environment has its own path inside, so it cannot be copied.
	if (task.pip) {
		await run("uv", ["venv", "-q", ".venv"], { cwd: dir });
		await run("uv", ["pip", "install", "-q", "-r", "requirements.txt"], { cwd: dir });
	}
	if (task.setup) await run("bash", ["-c", task.setup], { cwd: dir, env });

	const out = await agent(task, dir, home, arm === "tree");
	writeFileSync(join(home, "log.jsonl"), out);
	const lines = out.split("\n").filter(Boolean);
	const last = JSON.parse(lines.at(-1) ?? "{}");
	put(dir, task.check);
	const works = await run("bash", ["-c", task.run], { cwd: dir, env, timeout: 90_000 }).then(
		() => true,
		() => false,
	);
	const events = join(home, ".tree-of-knowledge/events.jsonl");
	const cards = existsSync(events)
		? readFileSync(events, "utf-8").split('"type":"injected"').length - 1
		: 0;
	return {
		task: task.id,
		arm,
		works,
		finished: last.type === "result" && !last.is_error,
		turns: last.num_turns ?? 0,
		seconds: Math.round((last.duration_ms ?? 0) / 1000),
		usd: Number((last.total_cost_usd ?? 0).toFixed(4)),
		cards,
	};
}

const templates = new Map(await Promise.all(chosen.map(async (t) => [t.id, await template(t)])));
const queue = [];
for (let n = 1; n <= Number(values.runs); n++) {
	for (const task of chosen) for (const arm of ["none", "tree"]) queue.push([task, arm, n]);
}
const results = [];
await Promise.all(
	Array.from({ length: Number(values["at-once"]) }, async () => {
		while (queue.length > 0) {
			const [task, arm, n] = queue.shift();
			results.push(await one(task, templates.get(task.id), arm, n));
		}
	}),
);

const sum = (list, key) => list.reduce((n, r) => n + Number(r[key]), 0);
const summary = {};
for (const task of chosen) {
	const of = (arm) => results.filter((r) => r.task === task.id && r.arm === arm);
	const show = (arm) =>
		`${sum(of(arm), "works")}/${of(arm).length} work, ${sum(of(arm), "turns")} turns, ${sum(of(arm), "seconds")}s`;
	console.log(
		`${task.id.padEnd(20)} without: ${show("none").padEnd(28)} with: ${show("tree")}, ${sum(of("tree"), "cards")} cards`,
	);
}
for (const arm of ["none", "tree"]) {
	const list = results.filter((r) => r.arm === arm);
	summary[arm] = {
		works: sum(list, "works"),
		of: list.length,
		turns: sum(list, "turns"),
		seconds: sum(list, "seconds"),
		usd: Number(sum(list, "usd").toFixed(3)),
	};
	console.log(
		arm === "none" ? "Without Tree of Knowledge:" : "With Tree of Knowledge:   ",
		JSON.stringify(summary[arm]),
	);
}
if (results.some((r) => !r.finished)) console.log("Some runs did not finish; see the logs.");
console.log(`Logs: ${work}`);

mkdirSync(join(here, "results"), { recursive: true });
const { stdout } = await run("claude", ["--version"]);
writeFileSync(
	join(here, "results", `${values.model}.json`),
	`${JSON.stringify({ model: values.model, tool: stdout.trim(), runs: Number(values.runs), summary, results: results.sort((a, b) => (a.task + a.arm < b.task + b.arm ? -1 : 1)) }, null, "\t")}\n`,
);
