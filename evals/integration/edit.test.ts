import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Card } from "@tree/schema";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { handleEdit, readPatch } from "../../client/dist/hooks/edit.js";

const plugin = fileURLToPath(new URL("../../plugins/claude-code", import.meta.url));
const packs = join(plugin, "packs");
const gotchas: Card[] = readdirSync(packs)
	.filter((f) => f.startsWith("gotcha-"))
	.flatMap((f) => JSON.parse(readFileSync(join(packs, f), "utf-8")).cards);

const SAMPLES = [
	"src/App.jsx",
	"src/server.js",
	"app/page.tsx",
	"src/main.css",
	"postcss.config.js",
	".eslintrc.json",
	"src/main.py",
	"tests/test_main.py",
	".github/workflows/ci.yml",
	"k8s/app.yaml",
];

let cwd: string;
let session = 0;
const env = {
	TREE_OF_KNOWLEDGE_HOME: process.env.TREE_OF_KNOWLEDGE_HOME,
	TREE_OF_KNOWLEDGE_PACKS: process.env.TREE_OF_KNOWLEDGE_PACKS,
};

beforeAll(() => {
	process.env.TREE_OF_KNOWLEDGE_HOME = mkdtempSync(join(tmpdir(), "tree-home-"));
	process.env.TREE_OF_KNOWLEDGE_PACKS = packs;
});
afterAll(() => {
	for (const [key, value] of Object.entries(env)) {
		if (value === undefined) delete process.env[key];
		else process.env[key] = value;
	}
});
beforeEach(() => {
	cwd = mkdtempSync(join(tmpdir(), "tree-project-"));
	session++;
});

function put(file: string, text: string) {
	mkdirSync(dirname(join(cwd, file)), { recursive: true });
	writeFileSync(join(cwd, file), text);
}

/** The text the agent gets after writing a file. */
async function write(file_path: string, content: string): Promise<string> {
	const out = (await handleEdit("claude", {
		session_id: `edit-${session}`,
		cwd,
		tool_input: { file_path: join(cwd, file_path), content },
	})) as { hookSpecificOutput?: { additionalContext: string } };
	return out.hookSpecificOutput?.additionalContext ?? "";
}

/** The package and the first version a card is about. */
function conditionOf(card: Card): { name: string; from: string } | null {
	const dep = (card.applies_if as { all?: { dep?: { name: string; range: string } }[] })?.all?.[0]
		?.dep;
	return dep ? { name: dep.name, from: dep.range.replace(">=", "") } : null;
}
const full = (v: string) => [...v.split("."), "0", "0"].slice(0, 3).join(".");
const RENDER = 'ReactDOM.render(<App />, document.getElementById("root"));\n';
const npmDeps = (deps: object) => put("package.json", JSON.stringify({ dependencies: deps }));

describe("Code checked as it is written", () => {
	it("has gotchas for JavaScript, Python and CI", () => {
		expect(gotchas.length).toBeGreaterThanOrEqual(40);
	});

	it.each(gotchas.map((card) => [card.title, card] as const))("%s", async (_, card) => {
		const file = SAMPLES.find((f) =>
			(card.code?.files ?? []).some((re) =>
				new RegExp(re).test(join("/p", f).replaceAll("\\", "/")),
			),
		);
		expect(file, "a sample file for this card").toBeDefined();
		const condition = conditionOf(card);
		const install = (version: string) => {
			if (!condition) return;
			if (file?.endsWith(".py")) put("requirements.txt", `${condition.name}==${version}\n`);
			else npmDeps({ [condition.name]: `^${version}` });
		};
		for (const example of card.examples ?? []) {
			session++;
			install(condition ? full(condition.from) : "");
			const shown = (await write(file as string, example)).includes(card.id);
			const node = Number(process.versions.node.split(".")[0]);
			expect(shown).toBe(
				JSON.stringify(card.applies_if ?? {}).includes('"runtime"') ? node >= 22 : true,
			);
			if (!condition) continue;
			session++;
			install("0.9.0");
			expect(await write(file as string, example)).not.toContain(card.id);
		}
	});

	it("says which version the project uses, and where the code is", async () => {
		npmDeps({ "react-dom": "^19.0.0" });
		const text = await write("src/index.jsx", RENDER);
		expect(text).toContain("Matched the code you just wrote.");
		expect(text).toContain("File: src/index.jsx. This project uses react-dom");
		expect(text).toContain("https://react.dev/blog/2024/04/25/react-19-upgrade-guide");
	});

	it("trusts the installed version more than the range in the manifest", async () => {
		npmDeps({ "react-dom": ">=17" });
		put("node_modules/react-dom/package.json", '{"version":"18.3.1"}');
		expect(await write("src/index.jsx", RENDER)).toBe("");
		put("node_modules/react-dom/package.json", '{"version":"19.1.0"}');
		expect(await write("src/index.jsx", RENDER)).toContain("ReactDOM.render was removed");
	});

	it("reads Python versions from the virtual environment", async () => {
		put(".venv/lib/python3.12/site-packages/pandas-2.2.3.dist-info/METADATA", "");
		expect(await write("a.py", "df = df.append(row, ignore_index=True)\n")).toContain("pd.concat");
	});

	it("uses the manifest nearest to the file in a monorepo", async () => {
		npmDeps({ "react-dom": "^19.0.0" });
		put("apps/old/package.json", '{"dependencies":{"react-dom":"^18.0.0"}}');
		expect(await write("apps/old/src/index.jsx", RENDER)).toBe("");
		expect(await write("apps/new/src/index.jsx", RENDER)).toContain("react-dom");
	});

	it("stays silent when the version is unknown, for installed files and for correct code", async () => {
		expect(await write("src/index.jsx", RENDER)).toBe("");
		npmDeps({ "react-dom": "^19.0.0" });
		expect(await write("node_modules/lib/index.jsx", RENDER)).toBe("");
		expect(await write("dist/index.js", RENDER)).toBe("");
		expect(await write("README.md", RENDER)).toBe("");
		expect(await write("src/index.jsx", "createRoot(el).render(<App />);\n")).toBe("");
	});

	it("shows each card once per session", async () => {
		npmDeps({ "react-dom": "^19.0.0" });
		expect(await write("src/a.jsx", RENDER)).not.toBe("");
		expect(await write("src/b.jsx", RENDER)).toBe("");
	});

	it("reads what each tool adds, not what it removes", async () => {
		npmDeps({ "react-dom": "^19.0.0" });
		const patch = (sign: string) =>
			`*** Begin Patch\n*** Update File: src/a.jsx\n@@\n${sign}${RENDER}*** End Patch`;
		const codex = (command: string) =>
			handleEdit("codex", { session_id: `codex-${session}`, cwd, tool_input: { command } });
		expect(await codex(patch("-"))).toEqual({});
		expect(JSON.stringify(await codex(patch("+")))).toContain("ReactDOM.render was removed");

		const edit = await handleEdit("claude", {
			session_id: `e-${session}`,
			cwd,
			tool_input: { file_path: join(cwd, "a.jsx"), old_string: RENDER, new_string: "ok" } as object,
		});
		expect(edit).toEqual({});

		const gemini = await handleEdit("gemini", {
			session_id: `g-${session}`,
			cwd,
			tool_input: { file_path: "src/a.jsx", new_string: RENDER },
		});
		expect(JSON.stringify(gemini)).toContain('"hookEventName":"AfterTool"');

		const agy = (await handleEdit("antigravity", {
			conversationId: `a-${session}`,
			cwd,
			toolCall: { args: { Path: join(cwd, "src/a.jsx"), Content: RENDER } },
			result: "File written.",
		})) as { overwriteResult: string };
		expect(agy.overwriteResult).toMatch(/^File written\.\n\n<tree-card/);
	});

	it("follows files a patch adds and moves", () => {
		expect(
			readPatch(
				"*** Begin Patch\n*** Add File: a.py\n+x = 1\n*** Update File: b.py\n*** Move to: c.py\n@@\n-old\n+new\n same\n*** End Patch",
			),
		).toEqual([
			{ path: "a.py", text: "x = 1\n" },
			{ path: "c.py", text: "new\n" },
		]);
	});

	it.each(["claude-code", "codex", "antigravity", "gemini"])("is registered in %s", (name) => {
		const dir = fileURLToPath(new URL(`../../plugins/${name}`, import.meta.url));
		const file = name === "antigravity" ? "hooks.json" : "hooks/hooks.json";
		expect(readFileSync(join(dir, file), "utf-8")).toMatch(/hook[", ]+edit/);
	});

	it("runs from the installed plugin", () => {
		npmDeps({ express: "5.1.0" });
		const r = spawnSync("node", [join(plugin, "cli/tree-of-knowledge.cjs"), "hook", "edit"], {
			input: JSON.stringify({
				session_id: "bin",
				cwd,
				tool_input: { file_path: join(cwd, "app.js"), content: 'app.get("*", handler);\n' },
			}),
			env: { ...process.env, TREE_OF_KNOWLEDGE_PACKS: undefined },
			encoding: "utf-8",
		});
		expect(JSON.parse(r.stdout).hookSpecificOutput.additionalContext).toContain("/{*splat}");
	});
});
