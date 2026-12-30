// Runs the install commands from the README for real, all of them at once. Each block of commands
// gets an empty home folder, so your own setup stays as it is. Then the installed copy gets an
// error and must answer with its card.
//
//   node scripts/check-install.mjs                     every agent on this machine
//   node scripts/check-install.mjs codex antigravity   only these, and they must be there
//
// It installs what is public: the main branch, and for Gemini CLI the latest release. When GitHub
// refuses the release, Gemini CLI copies the main branch instead, so that is checked too.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf-8");
const { version } = JSON.parse(read("package.json"));

/** The program of each agent, and the folder in which it keeps an installed plugin. */
const AGENTS = {
	"Claude Code": { program: "claude", folder: ".claude/plugins/cache/tree-of-knowledge/tree" },
	Codex: { program: "codex", folder: ".codex/plugins/cache/tree-of-knowledge/tree" },
	Antigravity: { program: "agy", folder: ".gemini/config/plugins/tree" },
	"Gemini CLI": { program: "gemini", folder: ".gemini/extensions/tree" },
};

/** The blocks in the README that install the plugin, each as a list of commands. */
const install = read("README.md").split("\n## Install\n")[1].split("\n### Try it\n")[0];
const blocks = [...install.matchAll(/```bash\n(.*?)\n```/gs)].map(([, block]) => block.split("\n"));

/** Makes GitHub's API refuse every request, as it does after 60 an hour without a login. */
const REFUSED = `--import=data:text/javascript,${encodeURIComponent(`
import https from "node:https";
import { syncBuiltinESMExports } from "node:module";
const { get } = https;
https.get = (url, ...rest) => get(String(url).replace("//api.github.com/", "//api.github.com/refused/"), ...rest);
syncBuiltinESMExports();`)}`;

function run(command, { home, input, refused }) {
	const env = { ...process.env, HOME: home, USERPROFILE: home, TREE_OF_KNOWLEDGE_HOME: home };
	if (refused) env.NODE_OPTIONS = REFUSED;
	// On Windows, Codex finds the real home folder whatever these say, so it is told directly.
	env.CODEX_HOME = join(home, ".codex");
	for (const name of ["CLAUDECODE", "CLAUDE_CONFIG_DIR", "GEMINI_CLI_HOME"]) delete env[name];
	return new Promise((resolve) => {
		const child = spawn(command, { cwd: home, env, shell: true, timeout: 120_000 });
		let output = "";
		for (const stream of [child.stdout, child.stderr])
			stream.on("data", (text) => {
				output += text;
			});
		child.on("close", (status) => resolve({ status, output }));
		child.stdin.on("error", () => {});
		child.stdin.end(input);
	});
}

/** Says what went wrong, or nothing. */
async function problem({ agent, commands, refused }, home) {
	for (const command of commands) {
		// Gemini CLI asks first. --consent is the yes to the plugin, and "y" the yes to the folder.
		const answered = command.startsWith("gemini") ? `${command} --consent` : command;
		const { status, output } = await run(answered, { home, input: "y\n", refused });
		if (status !== 0) return `"${command}" ended with ${status}:\n${output.trim().slice(-600)}`;
	}
	let folder = join(home, AGENTS[agent].folder);
	if (!existsSync(folder)) return `nothing was installed in ${AGENTS[agent].folder}`;
	// After a refusal, simulated or real, Gemini CLI has a copy of the whole repository.
	const copied = existsSync(join(folder, "plugins/gemini/cli"));
	if (refused && !copied) return "GitHub was not refusing, so this checked nothing";
	const cli = copied ? "plugins/gemini/cli" : "cli";
	// Some agents keep one folder for each version.
	if (!existsSync(join(folder, cli))) folder = join(folder, readdirSync(folder)[0]);
	if (!existsSync(join(folder, "hooks.json")) && !existsSync(join(folder, "hooks/hooks.json")))
		return "the hooks are missing";
	const tree = `node "${join(folder, cli, "tree-of-knowledge.cjs")}"`;
	const installed = (await run(`${tree} --version`, { home })).output.trim();
	if (!installed.includes(version)) return `it installed ${installed}, but this is ${version}`;
	const prompt = "Error: listen EADDRINUSE: address already in use :::3000";
	const input = JSON.stringify({ session_id: "s", cwd: home, prompt });
	const { output } = await run(`${tree} hook prompt claude-code`, { home, input });
	return output.includes("Port already in use") ? "" : `no card for the error, only: ${output}`;
}

const wanted = process.argv.slice(2).map((name) => name.toLowerCase());
const checks = [];
for (const [agent, { program }] of Object.entries(AGENTS)) {
	const named = wanted.some((name) => agent.toLowerCase().includes(name));
	if (wanted.length > 0 && !named) continue;
	const here = spawnSync(`${program} --version`, { shell: true }).status === 0;
	if (!here && !named) console.log(`-  ${agent}: not on this machine`);
	else if (!here) checks.push({ agent, commands: [program], failed: "not on this machine" });
	else
		for (const commands of blocks)
			if (commands.at(-1).startsWith(`${program} `)) checks.push({ agent, commands });
}
// Gemini CLI asks GitHub for the release, and copies the repository when GitHub refuses.
const release = checks.find(({ commands }) => /^gemini .* https:/.test(commands[0]));
if (release) checks.push({ ...release, refused: true });
await Promise.all(
	checks.map(async (check) => {
		if (check.failed) return;
		const home = mkdtempSync(join(tmpdir(), "tree-install-"));
		mkdirSync(join(home, ".codex"));
		check.failed = await problem(check, home);
		try {
			rmSync(home, { recursive: true, force: true, maxRetries: 5 });
		} catch {
			// An agent may still hold a file open. The system clears its temporary folder itself.
		}
	}),
);
for (const { agent, commands, failed, refused } of checks) {
	const how = refused ? " (GitHub refuses the release)" : "";
	console.log(`${failed ? "✘" : "✔"}  ${agent}: ${commands.join(" && ")}${how}`);
	if (failed) console.log(`   ${failed.replaceAll("\n", "\n   ")}`);
}
process.exit(checks.length > 0 && checks.every((check) => !check.failed) ? 0 : 1);
