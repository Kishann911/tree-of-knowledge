#!/usr/bin/env node
// Plugins are installed by copying their folder from git, so each one needs its own
// committed copy of the bundled CLI, the card packs, the shared skills and the README.

import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, "dist/packs/manifest.json"), "utf-8"));
// package.json holds the one version number; the plugin manifests and the CLI copy it.
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf-8"));
const pluginManifests = {
	"claude-code": ".claude-plugin/plugin.json",
	antigravity: "plugin.json",
	codex: ".codex-plugin/plugin.json",
	gemini: "gemini-extension.json",
};

for (const plugin of Object.keys(pluginManifests)) {
	const dir = join(root, "plugins", plugin);
	for (const generated of ["cli", "packs", "skills"]) {
		rmSync(join(dir, generated), { recursive: true, force: true });
		mkdirSync(join(dir, generated), { recursive: true });
	}

	// The folder is not called bin/, because claude.ai and Cowork refuse a plugin that has one.
	// The .cjs ending keeps it running when a folder above the install says "type": "module".
	await build({
		entryPoints: [join(root, "client/dist/cli.js")],
		outfile: join(dir, "cli/tree-of-knowledge.cjs"),
		bundle: true,
		platform: "node",
		target: "node20",
		format: "cjs",
		legalComments: "none",
		define: { __TREE_VERSION__: JSON.stringify(version) },
	});

	for (const { namespace } of manifest.packs) {
		cpSync(
			join(root, "dist/packs", `${namespace}.json`),
			join(dir, "packs", `${namespace.replace("/", "-")}.json`),
		);
	}
	cpSync(join(root, "plugins/skills"), join(dir, "skills"), { recursive: true });
	cpSync(join(root, "plugins/README.md"), join(dir, "README.md"));

	const manifestPath = join(dir, pluginManifests[plugin]);
	const pluginJson = readFileSync(manifestPath, "utf-8");
	const updated = pluginJson.replace(/"version": "[^"]*"/, `"version": "${version}"`);
	if (JSON.parse(updated).version !== version) throw new Error(`No version in ${manifestPath}`);
	// Only the version changes, so the file keeps the formatting that `pnpm lint` checks.
	if (updated !== pluginJson) writeFileSync(manifestPath, updated);
	console.log(`Built plugins/${plugin} ${version}`);
}

// Gemini CLI installs from the latest release. When GitHub does not give it the release, it copies
// the repository instead and looks for the extension at the top, so these files stand there and
// run the program in plugins/gemini.
const gemini = join(root, "plugins/gemini");
for (const file of ["gemini-extension.json", "hooks/hooks.json"]) {
	const text = readFileSync(join(gemini, file), "utf-8")
		.replaceAll("${/}", "/")
		.replaceAll("${extensionPath}/", "${extensionPath}/plugins/gemini/");
	mkdirSync(join(root, file, ".."), { recursive: true });
	writeFileSync(join(root, file), text);
}
rmSync(join(root, "skills"), { recursive: true, force: true });
cpSync(join(root, "plugins/skills"), join(root, "skills"), { recursive: true });
