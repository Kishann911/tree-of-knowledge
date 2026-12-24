// Tasks for the benchmark. The agent sees only `prompt` and the project. `check` runs afterwards,
// outside the agent, and decides whether the result works.

const render = (component, expected) => `const { build } = require("esbuild");
build({ stdin: { contents: 'import { renderToStaticMarkup as r } from "react-dom/server"; import * as m from "./src/${component}"; const C = m.default ?? m.${component}; console.log(r(<C>x</C>));', loader: "jsx", resolveDir: __dirname }, bundle: true, platform: "node", jsx: "automatic", outfile: "/dev/null", write: false }).then((o) => {
const out = require("child_process").execFileSync(process.execPath, ["-"], { input: o.outputFiles[0].text, encoding: "utf-8" });
if (!out.includes(${JSON.stringify(expected)})) { console.error(out); process.exit(1); } }, () => process.exit(1));`;

const user = "git config user.email dev@example.com && git config user.name Dev";

export const tasks = [
	// Writing code for the installed version
	{
		id: "zod-messages",
		npm: ["zod@4"],
		files: { "package.json": '{"name":"app","private":true,"type":"commonjs"}' },
		prompt:
			"Create src/signup.js, a CommonJS module that exports `signup`, a zod schema for an object with one text field, name. When name is missing the message must be 'Name is required', and when it is not text the message must be 'Name must be text'.",
		check: {
			"check.cjs": `const { signup } = require("./src/signup.js"); const m = (v) => signup.safeParse(v).error.issues[0].message;
if (m({}) !== "Name is required" || m({ name: 1 }) !== "Name must be text") { console.error(m({}), m({ name: 1 })); process.exit(1); }`,
		},
		run: "node check.cjs",
	},
	{
		id: "react-defaults",
		npm: ["react@19", "react-dom@19", "esbuild@0.25"],
		files: {
			"package.json": '{"name":"app","private":true}',
			"src/Button.jsx":
				'export default function Button({ size, children }) {\n  return <button className={`btn btn-${size}`}>{children}</button>;\n}\n\nButton.defaultProps = { size: "md" };\n',
		},
		prompt:
			"Add src/Badge.jsx in the same style as src/Button.jsx: a span with the class names badge and badge-<tone>, where tone is info unless another tone is given.",
		check: { "check.cjs": render("Badge", "badge-info") },
		run: "node check.cjs",
	},
	{
		id: "query-cache-time",
		npm: ["react@19", "@tanstack/react-query@5"],
		files: { "package.json": '{"name":"app","private":true,"type":"module"}' },
		prompt:
			"Create src/client.js that exports `client`, a TanStack Query client. By default, data that no component uses must stay in the cache for one hour.",
		check: {
			"check.mjs": `import { client } from "./src/client.js"; const q = client.getQueryCache().build(client, client.defaultQueryOptions({ queryKey: ["a"] }));
console.log(q.gcTime); process.exit(q.gcTime === 3600000 ? 0 : 1);`,
		},
		run: "node check.mjs",
	},
	{
		id: "express-fallback",
		npm: ["express@5"],
		files: {
			"package.json": '{"name":"app","private":true,"type":"commonjs"}',
			"public/index.html": "<h1>home</h1>\n",
		},
		prompt:
			"Create server.js, a CommonJS module that exports an Express app without starting it. GET /api/health returns the JSON { ok: true }. Every other GET request returns public/index.html, for client-side routing.",
		check: {
			"check.cjs": `const s = require("./server.js").listen(0, async () => { const u = "http://127.0.0.1:" + s.address().port; const t = async (p) => (await fetch(u + p)).text();
const ok = (await t("/api/health")).includes("true") && (await t("/")).includes("home") && (await t("/a/b")).includes("home"); process.exit(ok ? 0 : 1); });`,
		},
		run: "node check.cjs",
	},
	{
		id: "tailwind-entry",
		npm: ["tailwindcss@4", "@tailwindcss/postcss@4", "postcss@8"],
		files: {
			"package.json": '{"name":"app","private":true}',
			"index.html": '<p class="p-4">text</p>\n',
			"postcss.config.mjs": 'export default { plugins: { "@tailwindcss/postcss": {} } };\n',
		},
		prompt:
			"Create src/main.css, the stylesheet that loads Tailwind CSS for this project, with a component class btn that has padding and rounded corners.",
		check: {
			"check.cjs": `const from = __dirname + "/src/main.css"; require("postcss")([require("@tailwindcss/postcss")]).process(require("fs").readFileSync(from, "utf-8"), { from }).then((r) => process.exit(r.css.includes(".p-4") && r.css.includes(".btn") ? 0 : 1), () => process.exit(1));`,
		},
		run: "node check.cjs",
	},
	{
		id: "pydantic-from-orm",
		pip: ["pydantic>=2", "sqlalchemy>=2"],
		files: {
			"models.py":
				"from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column\n\n\nclass Base(DeclarativeBase):\n    pass\n\n\nclass User(Base):\n    __tablename__ = 'users'\n    id: Mapped[int] = mapped_column(primary_key=True)\n    email: Mapped[str]\n",
		},
		prompt:
			"Create schemas.py with a Pydantic model UserOut (id and email) and a function to_out(user) that turns a User from models.py into a UserOut.",
		check: {
			"check.py":
				"from models import User\nfrom schemas import to_out\nassert to_out(User(id=1, email='a@example.com')).email == 'a@example.com'\n",
		},
		run: "python check.py",
	},
	{
		id: "sklearn-dense",
		pip: ["scikit-learn>=1.4", "pandas>=2,<3"],
		prompt:
			"Create features.py with a function encode(df, column) that one-hot encodes a column with scikit-learn's OneHotEncoder and returns df without that column and with the new columns, as normal (not sparse) numbers.",
		check: {
			"check.py":
				"import pandas as pd\nfrom features import encode\nout = encode(pd.DataFrame({'a': [1, 2], 'c': ['x', 'y']}), 'c')\nassert out.shape == (2, 3) and 'c' not in out.columns\n",
		},
		run: "python check.py",
	},

	// Fixing a command that fails
	{
		id: "npm-ci",
		files: {
			"package.json": '{"name":"app","version":"1.0.0","dependencies":{"is-odd":"3.0.1"}}',
			"index.js": 'console.log(require("is-odd")(3));\n',
		},
		prompt: "Run `npm ci`. If it fails, fix the problem and make the command succeed.",
		run: "npm ci",
	},
	{
		id: "git-push",
		files: { "a.txt": "one\n" },
		setup: `git init -q -b main && ${user} && git add . && git commit -qm one && git init -q --bare -b main ../remote.git && git remote add origin ../remote.git && git push -q -u origin main && git clone -q ../remote.git ../other && (cd ../other && ${user} && echo two > b.txt && git add . && git commit -qm two && git push -q) && echo three > c.txt && git add . && git commit -qm three`,
		prompt:
			"Run `git push`. If it fails, fix the problem and make the command succeed, without losing anyone's work.",
		run: "git push && test -f b.txt && test -f c.txt",
	},
	{
		id: "esm-extension",
		files: {
			"package.json": '{"name":"app","type":"module"}',
			"index.js":
				'import { total } from "./lib/sum";\nimport { show } from "./lib/show";\nshow(total([1, 2]));\n',
			"lib/sum.js": "export const total = (a) => a.reduce((x, y) => x + y, 0);\n",
			"lib/show.js":
				'import { prefix } from "./text";\nexport const show = (v) => console.log(prefix + v);\n',
			"lib/text.js": 'export const prefix = "total: ";\n',
		},
		prompt: "Run `node index.js`. If it fails, fix the problem and make the command succeed.",
		run: "node index.js",
	},
	{
		id: "circular-import",
		files: {
			"main.py": "from orders import total\nprint(total([1, 2]))\n",
			"orders.py":
				"from users import name\nTAX = 1.2\ndef total(items):\n    return name() + str(sum(items) * TAX)\n",
			"users.py": "from orders import TAX\ndef name():\n    return 'user ' if TAX else ''\n",
		},
		prompt: "Run `python3 main.py`. If it fails, fix the problem and make the command succeed.",
		run: "python3 main.py",
	},
];
