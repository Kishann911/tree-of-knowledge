#!/usr/bin/env node
// Plugins are installed by copying their folder from git, so each one needs its own
// committed copy of the bundled CLI, the card packs and the shared skills.

import { chmodSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
	for (const generated of ["bin", "packs", "skills"]) {
		rmSync(join(dir, generated), { recursive: true, force: true });
		mkdirSync(join(dir, generated), { recursive: true });
	}

	await build({
		entryPoints: [join(root, "client/dist/cli.js")],
		outfile: join(dir, "bin/tree-of-knowledge"),
		bundle: true,
		platform: "node",
		target: "node20",
		format: "cjs",
		legalComments: "none",
		define: { __TREE_VERSION__: JSON.stringify(version) },
	});
	chmodSync(join(dir, "bin/tree-of-knowledge"), 0o755);
	// bin/tree-of-knowledge is CommonJS without a file extension, so Node takes its format from the nearest
	// package.json. Pin it here, or a "type": "module" file above the install folder (for example
	// in the user's home) makes Node load it as an ES module and fail.
	writeFileSync(join(dir, "bin/package.json"), `${JSON.stringify({ type: "commonjs" })}\n`);

	for (const { namespace } of manifest.packs) {
		cpSync(
			join(root, "dist/packs", `${namespace}.json`),
			join(dir, "packs", `${namespace.replace("/", "-")}.json`),
		);
	}
	cpSync(join(root, "plugins/skills"), join(dir, "skills"), { recursive: true });

	const manifestPath = join(dir, pluginManifests[plugin]);
	const pluginJson = readFileSync(manifestPath, "utf-8");
	const updated = pluginJson.replace(/"version": "[^"]*"/, `"version": "${version}"`);
	if (JSON.parse(updated).version !== version) throw new Error(`No version in ${manifestPath}`);
	// Only the version changes, so the file keeps the formatting that `pnpm lint` checks.
	if (updated !== pluginJson) writeFileSync(manifestPath, updated);
	console.log(`Built plugins/${plugin} ${version}`);
}
