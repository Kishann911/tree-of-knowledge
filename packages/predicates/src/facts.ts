import { readFile } from "node:fs/promises";
import { arch, platform } from "node:os";
import { join } from "node:path";

export interface EnvironmentFacts {
	deps: Record<string, string>;
	runtime: Record<string, string>;
	os: { platform: string; arch: string };
	files: Set<string>;
	config: Record<string, unknown>;
}

export async function gatherFacts(projectRoot: string): Promise<EnvironmentFacts> {
	const facts: EnvironmentFacts = {
		deps: {},
		runtime: {},
		os: { platform: platform(), arch: arch() },
		files: new Set(),
		config: {},
	};

	await Promise.allSettled([
		readNodeDeps(projectRoot, facts),
		readPythonDeps(projectRoot, facts),
		detectRuntime(facts),
		scanConfigFiles(projectRoot, facts),
	]);

	return facts;
}

async function readNodeDeps(root: string, facts: EnvironmentFacts): Promise<void> {
	try {
		const raw = await readFile(join(root, "package.json"), "utf-8");
		const pkg = JSON.parse(raw);
		const allDeps = {
			...pkg.dependencies,
			...pkg.devDependencies,
		};
		for (const [name, version] of Object.entries(allDeps)) {
			facts.deps[name] = String(version).replace(/^[\^~>=<]+/, "");
		}
		facts.files.add("package.json");
	} catch {
		// no package.json
	}
}

async function readPythonDeps(root: string, facts: EnvironmentFacts): Promise<void> {
	try {
		const raw = await readFile(join(root, "requirements.txt"), "utf-8");
		for (const line of raw.split("\n")) {
			const trimmed = line.trim();
			if (!trimmed || trimmed.startsWith("#")) continue;
			const match = /^([a-zA-Z0-9_.-]+)(?:[=<>!~]+(.+))?/.exec(trimmed);
			if (match) {
				facts.deps[match[1]] = match[2] ?? "*";
			}
		}
		facts.files.add("requirements.txt");
	} catch {
		// no requirements.txt
	}

	try {
		const raw = await readFile(join(root, "pyproject.toml"), "utf-8");
		facts.files.add("pyproject.toml");
		const depMatch = /\[project\][\s\S]*?dependencies\s*=\s*\[([\s\S]*?)\]/m.exec(raw);
		if (depMatch) {
			const deps = depMatch[1].match(/"([^"]+)"/g);
			if (deps) {
				for (const d of deps) {
					const clean = d.replace(/"/g, "");
					const m = /^([a-zA-Z0-9_.-]+)(?:[=<>!~]+(.+))?/.exec(clean);
					if (m) facts.deps[m[1]] = m[2] ?? "*";
				}
			}
		}
	} catch {
		// no pyproject.toml
	}
}

async function detectRuntime(facts: EnvironmentFacts): Promise<void> {
	if (typeof process !== "undefined") {
		facts.runtime.node = process.versions.node;
		facts.runtime.v8 = process.versions.v8;
	}
	if (typeof globalThis !== "undefined" && "Bun" in globalThis) {
		facts.runtime.bun = (globalThis as unknown as Record<string, { version: string }>).Bun.version;
	}
}

const CONFIG_FILES = [
	"docker-compose.yml",
	"docker-compose.yaml",
	"Dockerfile",
	"fly.toml",
	"vercel.json",
	"netlify.toml",
	"render.yaml",
	"railway.json",
	".env.example",
	"tsconfig.json",
	"biome.json",
	".eslintrc.json",
];

async function scanConfigFiles(root: string, facts: EnvironmentFacts): Promise<void> {
	await Promise.allSettled(
		CONFIG_FILES.map(async (file) => {
			try {
				await readFile(join(root, file), "utf-8");
				facts.files.add(file);
			} catch {
				// file doesn't exist
			}
		}),
	);
}
