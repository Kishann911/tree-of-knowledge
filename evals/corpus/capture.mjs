#!/usr/bin/env node
// Runs the commands in scenarios.mjs and saves what each one printed to cases/<id>.json.
//
//   node evals/corpus/capture.mjs              every scenario
//   node evals/corpus/capture.mjs git-index-lock npm-e404
//   node evals/corpus/capture.mjs --offline    skip the ones that need the npm registry
//
// Each command runs in an empty temporary folder with its own home folder and no git identity.
// Paths, the user name, the host name and the user's git name and email are replaced before
// anything is written, so the files can be committed. A file that still contains one is not saved.
//
// Each case file also says which card the error should get ("card", a seed file and slug such as
// "git/git-index-lock", or null), why when that is not obvious, and held_out for cases labelled
// before their first run. Capturing a case again keeps all three. A new case has no "card" yet:
// corpus.test.ts fails until you add one.

import { spawnSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { homedir, hostname, tmpdir, userInfo } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { scenarios } from "./scenarios.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const casesDir = join(here, "cases");
const args = process.argv.slice(2);
const only = new Set(args.filter((a) => !a.startsWith("--")));
const offline = args.includes("--offline");
const TSC = createRequire(join(here, "../../package.json")).resolve("typescript/bin/tsc");
const root = realpathSync(mkdtempSync(join(tmpdir(), "tree-corpus-")));

const sh = (command, cwd, env, timeout = 120_000) =>
	spawnSync("bash", ["-c", command], { cwd, env, encoding: "utf-8", timeout });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const gitConfig = (key) => sh(`git config --global ${key}`, root, process.env).stdout.trim();
// The account's full name, which git and other tools use when they guess an identity.
const fullName = sh(
	'id -F 2>/dev/null || getent passwd "$(id -un)" | cut -d: -f5 | cut -d, -f1',
	root,
	process.env,
).stdout.trim();

// Text that must never reach a committed file, and what replaces it.
const PRIVATE = [
	[homedir(), "/home/dev"],
	[gitConfig("user.email"), "dev@example.com"],
	[gitConfig("user.name"), "Dev"],
	[fullName, "Dev"],
	...fullName.split(/\s+/).map((part) => [part, "Dev"]),
	[hostname(), "devbox"],
	[hostname().split(".")[0], "devbox"],
	[userInfo().username, "dev"],
].filter(([from]) => from.length >= 3);

function scrub(text, dir) {
	const pairs = [
		[dir, "/home/dev"],
		[dir.replace(/^\/private\//, "/"), "/home/dev"],
		[root, "/tmp"],
		[root.replace(/^\/private\//, "/"), "/tmp"],
		...PRIVATE,
	].sort((a, b) => b[0].length - a[0].length);
	// biome-ignore lint/suspicious/noControlCharactersInRegex: matches terminal colour codes
	let out = text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
	for (const [from, to] of pairs) out = out.replace(new RegExp(escapeRegex(from), "gi"), to);
	return out;
}

const leaks = (text) =>
	PRIVATE.map(([from]) => from).filter((from) => text.toLowerCase().includes(from.toLowerCase()));

mkdirSync(casesDir, { recursive: true });
let saved = 0;
const problems = [];
for (const s of scenarios) {
	if (only.size > 0 && !only.has(s.id)) continue;
	if (offline && s.network) continue;
	if (sh(`command -v ${s.needs}`, root, process.env).status !== 0) {
		console.log(`skip  ${s.id}: ${s.needs} is not installed`);
		continue;
	}
	// The project runs in <dir>/app, with <dir> as its home folder, so ../remote.git, logs and
	// temporary files all end up under <dir> and read as /home/dev in the saved output.
	const dir = join(root, s.id);
	const app = join(dir, "app");
	mkdirSync(join(dir, "tmp"), { recursive: true });
	mkdirSync(app, { recursive: true });
	for (const [file, text] of Object.entries(s.files ?? {})) {
		mkdirSync(dirname(join(app, file)), { recursive: true });
		writeFileSync(join(app, file), text);
	}
	const env = {
		PATH: process.env.PATH,
		HOME: dir,
		TMPDIR: join(dir, "tmp"),
		USER: "dev",
		LANG: "en_US.UTF-8",
		TERM: "dumb",
		NO_COLOR: "1",
		GIT_CONFIG_NOSYSTEM: "1",
		TSC,
	};
	if (s.setup) {
		const r = sh(s.setup, app, env);
		if (r.status !== 0) {
			problems.push(`${s.id}: setup failed\n${r.stdout}${r.stderr}`);
			continue;
		}
	}
	const r = sh(`exec 2>&1\n${s.run}`, app, env, 90_000);
	if (r.error) {
		problems.push(`${s.id}: ${r.error.message}`);
		continue;
	}
	if (r.status === 0) {
		problems.push(`${s.id}: the command succeeded\n${r.stdout}`);
		continue;
	}
	const output = scrub(r.stdout, dir).trimEnd();
	const command = s.run.replaceAll('node "$TSC"', "npx tsc");
	const found = leaks(output + command);
	if (found.length > 0) {
		problems.push(`${s.id}: output still contains private text, not saved`);
		continue;
	}
	const file = join(casesDir, `${s.id}.json`);
	const { card, why, held_out } = existsSync(file) ? JSON.parse(readFileSync(file, "utf-8")) : {};
	const record = { id: s.id, command, exit_code: r.status ?? 1, output, card, why, held_out };
	writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
	console.log(`saved ${s.id}: ${output.split("\n").find((l) => l.trim()) ?? ""}`.slice(0, 150));
	saved++;
}
rmSync(root, { recursive: true, force: true });
console.log(`\nSaved ${saved} case(s).`);
for (const p of problems) console.log(`\nPROBLEM ${p}`);
process.exitCode = problems.length > 0 ? 1 : 0;
