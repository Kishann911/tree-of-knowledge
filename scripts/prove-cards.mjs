#!/usr/bin/env node
// Proves cards by running them: the failure really happens, Tree of Knowledge shows this card for it, and the
// card's fix really works. Proofs are in evals/proofs/proofs.mjs and what passed is recorded in
// evals/proofs/results.json, which the build adds to the cards.
//
//   node scripts/prove-cards.mjs              run every proof and record the results
//   node scripts/prove-cards.mjs <slug>...    run some of them and record those
//   node scripts/prove-cards.mjs --check      run, record nothing, and fail if a proof fails
//
// Needs the built plugins (pnpm build:plugins). Each proof runs in its own temporary folder with
// its own home folder. Packages come from the npm and PyPI registries.

import { spawn, spawnSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { scenarios } from "../evals/corpus/scenarios.mjs";
import { proofs } from "../evals/proofs/proofs.mjs";
import { uuidFromSlug } from "./card-id.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const BIN = join(root, "plugins/claude-code/cli/tree-of-knowledge.cjs");
const RESULTS = join(root, "evals/proofs/results.json");
const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--"));
const AT_ONCE = Math.max(4, Math.min(10, availableParallelism()));

const cards = new Map();
for (const file of readdirSync(join(root, "seeds")).filter((f) => f.endsWith(".yaml"))) {
	for (const card of parse(readFileSync(join(root, "seeds", file), "utf-8")).cards) {
		cards.set(card.slug, card);
	}
}

const work = mkdtempSync(join(tmpdir(), "tree-proofs-"));
const cache = join(tmpdir(), "tree-proofs-cache");
const has = (program) =>
	spawnSync(process.platform === "win32" ? "where" : "which", [program]).status === 0;
const uv = has("uv");

function sh(command, cwd, env) {
	return new Promise((resolve) => {
		const child = spawn("bash", ["-c", command], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
		let output = "";
		const timer = setTimeout(() => child.kill("SIGKILL"), 240_000);
		for (const s of [child.stdout, child.stderr]) {
			s.on("data", (d) => {
				output += d;
			});
		}
		child.on("close", (code) => {
			clearTimeout(timer);
			resolve({ code: code ?? 1, output });
		});
	});
}

/** The titles of the cards Tree of Knowledge shows for a hook event. */
function shown(event, payload, cwd, home) {
	const r = spawnSync(process.execPath, [BIN, "hook", event], {
		input: JSON.stringify({ session_id: "proof", cwd, ...payload }),
		env: { ...process.env, TREE_OF_KNOWLEDGE_HOME: join(home, ".tree-of-knowledge") },
		encoding: "utf-8",
	});
	const text = JSON.parse(r.stdout || "{}").hookSpecificOutput?.additionalContext ?? "";
	return [...text.matchAll(/card="([^"]+)"/g)].map((m) => m[1]);
}

/** The program a proof depends on most, with the command that prints its version. */
const VERSIONS = [
	["pnpm", "pnpm", "pnpm --version"],
	["npm", "npm", "npm --version"],
	["node", "Node.js", "node --version"],
	["uv", "uv", "uv --version"],
	["python3", "Python", "python3 --version"],
	["pip3", "Python", "python3 --version"],
	["git", "git", "git --version"],
	["javac", "Java", "javac -version"],
	["ruby", "Ruby", "ruby --version"],
	["sqlite3", "SQLite", "sqlite3 --version"],
	["make", "make", "make --version"],
	["cc", "C compiler", "cc --version"],
	["bash", "bash", "bash --version"],
];

const SAMPLE_PATHS = [
	"src/a.jsx",
	"src/a.js",
	"app/page.tsx",
	"a.css",
	"postcss.config.js",
	".eslintrc.json",
	"a.py",
	"test_a.py",
];

const versionOf = (dir, pkg) => {
	const name = pkg.replace(/(?<=.)@[^@]*$/, "");
	return `${name} ${JSON.parse(readFileSync(join(dir, "node_modules", name, "package.json"), "utf-8")).version}`;
};

async function prove(slug, proof) {
	const card = cards.get(slug);
	if (!card) return { slug, problem: "there is no card with this slug" };
	const scenario = proof.corpus ? scenarios.find((s) => s.id === proof.corpus) : undefined;
	if (proof.corpus && !scenario) return { slug, problem: `no corpus scenario ${proof.corpus}` };
	const p = { ...scenario, ...proof };
	const needs = [p.needs, p.npm && "npm", p.pip && "python3"].flat().filter(Boolean);
	const missing = needs.find((n) => n !== "tsc" && !has(n));
	if (missing) return { slug, skipped: `${missing} is not installed` };
	if (p.minNode && Number(process.versions.node.split(".")[0]) < p.minNode) {
		return { slug, skipped: `needs Node.js ${p.minNode}` };
	}
	if (p.os && p.os !== process.platform) return { slug, skipped: `needs ${p.os}` };

	const dir = join(work, slug, "app");
	const home = join(work, slug, "home");
	mkdirSync(dir, { recursive: true });
	mkdirSync(home, { recursive: true });
	const venv = join(dir, ".venv", process.platform === "win32" ? "Scripts" : "bin");
	const env = {
		...process.env,
		HOME: home,
		USERPROFILE: home,
		GIT_CONFIG_NOSYSTEM: "1",
		GIT_TERMINAL_PROMPT: "0",
		npm_config_cache: join(cache, "npm"),
		npm_config_update_notifier: "false",
		UV_CACHE_DIR: join(cache, "uv"),
		PIP_CACHE_DIR: join(cache, "pip"),
		PIP_DISABLE_PIP_VERSION_CHECK: "1",
		TSC: join(root, "node_modules/typescript/bin/tsc"),
		NO_COLOR: "1",
		...(p.pip
			? { PATH: `${venv}${delimiter}${process.env.PATH}`, VIRTUAL_ENV: join(dir, ".venv") }
			: {}),
	};
	if (p.when && (await sh(p.when, dir, env)).code !== 0) {
		return { slug, skipped: "this machine is set up differently" };
	}
	const used = [];
	for (const [file, text] of Object.entries(p.files ?? {})) {
		mkdirSync(dirname(join(dir, file)), { recursive: true });
		writeFileSync(join(dir, file), text);
	}
	if (p.npm) {
		const list = p.npm.map((n) => `'${n}'`).join(" ");
		const r = await sh(`npm install --no-audit --no-fund --loglevel=error ${list}`, dir, env);
		if (r.code !== 0) return { slug, problem: `npm install failed:\n${r.output.slice(-600)}` };
		used.push(...p.npm.map((n) => versionOf(dir, n)));
	}
	if (p.pip) {
		const list = p.pip.map((n) => `'${n}'`).join(" ");
		const install = uv
			? `uv venv -q .venv && uv pip install -q ${list}`
			: `python3 -m venv .venv && python -m pip install -q ${list}`;
		const r = await sh(install, dir, env);
		if (r.code !== 0) return { slug, problem: `pip install failed:\n${r.output.slice(-600)}` };
		const names = p.pip.map((n) => n.replace(/[<>=!~].*$/, ""));
		const versions = await sh(
			`python -c "import importlib.metadata as m, platform; print('|'.join([n + ' ' + m.version(n) for n in '${names.join(" ")}'.split()] + ['Python ' + platform.python_version()]))"`,
			dir,
			env,
		);
		used.push(...versions.output.trim().split("|"));
	}
	if (p.setup) {
		const r = await sh(p.setup, dir, env);
		if (r.code !== 0) return { slug, problem: `setup failed:\n${r.output.slice(-600)}` };
	}

	const failed = await sh(p.run, dir, env);
	if (failed.code === 0) return { slug, problem: "the failure did not happen" };
	const id = card.id ?? uuidFromSlug(slug);
	let ids;
	if (card.kind === "gotcha") {
		const path = SAMPLE_PATHS.find((f) =>
			[card.files].flat().some((re) => new RegExp(re).test(`/${f}`)),
		);
		const content = [card.example].flat()[0];
		ids = shown(
			"edit",
			{ tool_name: "Write", tool_input: { file_path: join(dir, path), content } },
			dir,
			home,
		);
	} else {
		ids = shown("failure", { tool_input: { command: p.run }, error: failed.output }, dir, home);
	}
	if (!ids.includes(id)) {
		return {
			slug,
			problem: `Tree of Knowledge did not show this card. Output:\n${failed.output.slice(-600)}`,
		};
	}

	const fixed = await sh(p.fixed, dir, env);
	if (fixed.code !== 0)
		return { slug, problem: `the fix did not work:\n${fixed.output.slice(-600)}` };
	const [, tool, version] = VERSIONS.find(([need]) => needs.includes(need)) ?? [];
	if (tool && !p.pip) {
		const { output } = await sh(version, dir, env);
		used.push(`${tool} ${output.match(/\d+(?:\.\d+)+/)?.[0] ?? ""}`.trim());
	}
	const os = { darwin: "macOS", win32: "Windows", linux: "Linux" }[process.platform];
	return { slug, fix: p.fix, env: [...used, os].join(", ") };
}

const queue = Object.entries(proofs).filter(([slug]) => only.length === 0 || only.includes(slug));
const results = [];
await Promise.all(
	Array.from({ length: AT_ONCE }, async () => {
		while (queue.length > 0) {
			const [slug, proof] = queue.shift();
			results.push(await prove(slug, proof).catch((e) => ({ slug, problem: String(e) })));
		}
	}),
);

const proven = results.filter((r) => r.env);
for (const r of results.filter((r) => r.problem)) console.log(`FAILED  ${r.slug}: ${r.problem}\n`);
for (const r of results.filter((r) => r.skipped)) console.log(`skipped ${r.slug}: ${r.skipped}`);
console.log(`Proven: ${proven.length} of ${results.length}`);

if (!check) {
	const old = existsSync(RESULTS) ? JSON.parse(readFileSync(RESULTS, "utf-8")) : {};
	for (const { slug, problem } of results) if (problem) delete old[slug];
	for (const { slug, fix, env } of proven) old[slug] = { fix, env };
	const sorted = Object.fromEntries(Object.entries(old).sort(([a], [b]) => (a < b ? -1 : 1)));
	writeFileSync(RESULTS, `${JSON.stringify(sorted, null, "\t")}\n`);
}
rmSync(work, { recursive: true, force: true });
if (results.some((r) => r.problem)) process.exitCode = 1;
