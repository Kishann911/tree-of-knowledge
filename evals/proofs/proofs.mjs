// Cards proven by running them. For each card, by slug: `run` shows the failure and must fail,
// and `fixed` applies the numbered fix of the card and must succeed, both in the same folder.
//
//   npm, pip   packages to install first, with the version the card is about
//   files      written before anything runs. `setup` runs after them and must succeed
//   needs      a program that must be installed (npm and pip add their own)
//   os, minNode, when   the platform, the Node.js version, or a check that must pass for the proof
//              to make sense on this machine. It is skipped otherwise
//
// Python commands run with the virtual environment's python as `python`.

const has = (name, expr) =>
	`if (!(${expr})) { console.error("${name} is missing"); process.exit(1); }`;
/** An export that is gone, and the one that replaced it. */
const gone = (pkg, name, newPkg, newName) => ({
	files: {
		"old.cjs": has(name, `require("${pkg}").${name}`),
		"new.cjs": has(newName, `require("${newPkg}").${newName}`),
	},
	run: "node old.cjs",
	fixed: "node new.cjs",
});
const py = (old, now) => ({
	files: { "old.py": old, "new.py": now },
	run: "python old.py",
	fixed: "python new.py",
});
export const proofs = {
	// Removed JavaScript APIs
	"gotcha-react19-dom-render": {
		fix: 1,
		npm: ["react@19", "react-dom@19"],
		...gone("react-dom", "render", "react-dom/client", "createRoot"),
	},
	"gotcha-react19-finddomnode": {
		fix: 1,
		npm: ["react@19", "react-dom@19"],
		...gone("react-dom", "findDOMNode", "react", "useRef"),
	},
	"gotcha-react19-function-defaultprops": {
		fix: 1,
		npm: ["react@19", "react-dom@19"],
		// What <Button /> compiles to.
		files: {
			"old.cjs": `const { jsx } = require("react/jsx-runtime"); const { renderToStaticMarkup: r } = require("react-dom/server");
function Button({ size }) { return jsx("b", { children: String(size) }); } Button.defaultProps = { size: "md" };
const out = r(jsx(Button, {})); if (out !== "<b>md</b>") { console.error("got " + out); process.exit(1); }`,
			"new.cjs": `const { jsx } = require("react/jsx-runtime"); const { renderToStaticMarkup: r } = require("react-dom/server");
function Button({ size = "md" }) { return jsx("b", { children: String(size) }); }
if (r(jsx(Button, {})) !== "<b>md</b>") process.exit(1);`,
		},
		run: "node old.cjs",
		fixed: "node new.cjs",
	},
	"gotcha-express5-wildcard": {
		fix: 1,
		npm: ["express@5"],
		files: {
			"old.cjs": `require("express")().get("*", () => {});`,
			"new.cjs": `require("express")().get("/{*splat}", () => {});`,
		},
		run: "node old.cjs",
		fixed: "node new.cjs",
	},
	"gotcha-express5-removed-methods": {
		fix: 1,
		npm: ["express@5"],
		files: {
			"old.cjs": `require("express")().del("/a", () => {});`,
			"new.cjs": `require("express")().delete("/a", () => {});`,
		},
		run: "node old.cjs",
		fixed: "node new.cjs",
	},
	"gotcha-express5-req-query-assign": {
		fix: 1,
		npm: ["express@5"],
		files: {
			"t.cjs": `const app = require("express")(); const old = process.argv[2] === "old";
app.use((req, res, next) => { if (old) req.query = { a: "clean" }; else res.locals.query = { a: "clean" }; next(); });
app.get("/", (req, res) => res.json(old ? req.query : res.locals.query));
const s = app.listen(0, async () => { const j = await (await fetch("http://127.0.0.1:" + s.address().port + "/?a=dirty")).json(); s.close();
if (j.a !== "clean") { console.error("still " + j.a); process.exitCode = 1; } });`,
		},
		run: "node t.cjs old",
		fixed: "node t.cjs new",
	},
	"gotcha-tailwind4-directives": {
		fix: 1,
		npm: ["tailwindcss@4", "@tailwindcss/postcss@4", "postcss@8"],
		files: {
			"page.html": '<p class="p-4">text</p>',
			"old.css": "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
			"new.css": '@import "tailwindcss";\n',
			"t.cjs": `const from = __dirname + "/" + process.argv[2]; const css = require("fs").readFileSync(from, "utf-8");
require("postcss")([require("@tailwindcss/postcss")]).process(css, { from }).then((r) => { if (!r.css.includes(".p-4")) { console.error("no styles for p-4"); process.exit(1); } }, (e) => { console.error(e.message); process.exit(1); });`,
		},
		run: "node t.cjs old.css",
		fixed: "node t.cjs new.css",
	},
	"gotcha-tailwind4-postcss-plugin": {
		fix: 1,
		npm: ["tailwindcss@4", "@tailwindcss/postcss@4", "postcss@8"],
		files: {
			"t.cjs": `const p = require(process.argv[2]); require("postcss")([p]).process('@import "tailwindcss";', { from: __dirname + "/a.css" }).then(() => {}, (e) => { console.error(e.message); process.exit(1); });`,
		},
		run: "node t.cjs tailwindcss",
		fixed: "node t.cjs @tailwindcss/postcss",
	},
	"gotcha-react-router6-switch": {
		fix: 1,
		npm: ["react@18", "react-dom@18", "react-router-dom@6"],
		...gone("react-router-dom", "Switch", "react-router-dom", "Routes"),
	},
	"gotcha-tanstack-query5-cachetime": {
		fix: 1,
		npm: ["react@19", "@tanstack/react-query@5"],
		files: {
			"t.cjs": `const { QueryClient } = require("@tanstack/react-query"); const c = new QueryClient();
const q = c.getQueryCache().build(c, { queryKey: ["a"], [process.argv[2]]: 5 }); if (q.gcTime !== 5) { console.error("kept the default, " + q.gcTime); process.exitCode = 1; } c.clear();`,
		},
		run: "node t.cjs cacheTime",
		fixed: "node t.cjs gcTime",
	},
	"gotcha-tanstack-query5-object-form": {
		fix: 1,
		npm: ["react@19", "react-dom@19", "@tanstack/react-query@5"],
		files: {
			"t.cjs": `const { createElement: h } = require("react"); const { renderToString } = require("react-dom/server"); const q = require("@tanstack/react-query");
const old = process.argv[2] === "old"; const client = new q.QueryClient(); client.setQueryData(["a"], "data");
function C() { const r = old ? q.useQuery(["a"], () => "data") : q.useQuery({ queryKey: ["a"], queryFn: () => "data" }); return String(r.data); }
const out = renderToString(h(q.QueryClientProvider, { client }, h(C))); client.clear(); if (out !== "data") { console.error("got " + out); process.exit(1); }`,
		},
		run: "node t.cjs old",
		fixed: "node t.cjs new",
	},
	"gotcha-mongoose7-callbacks": {
		fix: 1,
		npm: ["mongoose@8"],
		files: {
			"t.cjs": `const m = require("mongoose"); const U = m.model("U", new m.Schema({ a: String }));
if (process.argv[2] === "old") U.findOne({}, (err, u) => {}); else if (typeof U.findOne({}).then !== "function") process.exit(1);`,
		},
		run: "node t.cjs old",
		fixed: "node t.cjs new",
	},
	"gotcha-zod4-error-options": {
		fix: 1,
		npm: ["zod@4"],
		files: {
			"t.cjs": `const { z } = require("zod"); const m = z.string({ [process.argv[2]]: "Name is required" }).safeParse(undefined).error.issues[0].message;
if (m !== "Name is required") { console.error("got: " + m); process.exit(1); }`,
		},
		run: "node t.cjs required_error",
		fixed: "node t.cjs error",
	},
	"gotcha-eslint9-eslintrc": {
		fix: 1,
		npm: ["eslint@9", "@eslint/js@9"],
		files: {
			".eslintrc.json": '{ "root": true, "extends": "eslint:recommended" }',
			"a.js": "var a = 1;\na;\n",
		},
		run: "npx --no-install eslint a.js",
		fixed: `printf 'import js from "@eslint/js";\\nexport default [js.configs.recommended];\\n' > eslint.config.mjs && npx --no-install eslint a.js`,
	},
	"gotcha-node22-import-assert": {
		fix: 1,
		needs: "node",
		minNode: 22,
		files: {
			"d.json": '{"a":1}',
			"old.mjs": 'import d from "./d.json" assert { type: "json" };\nd.a;\n',
			"new.mjs": 'import d from "./d.json" with { type: "json" };\nd.a;\n',
		},
		run: "node old.mjs",
		fixed: "node new.mjs",
	},
	"gotcha-openai-node4-configuration": {
		fix: 1,
		npm: ["openai@5"],
		files: {
			"old.cjs": 'const { Configuration } = require("openai"); new Configuration({ apiKey: "x" });',
			"new.cjs":
				'const OpenAI = require("openai"); const c = new (OpenAI.default ?? OpenAI)({ apiKey: "x" }); if (!c.chat.completions.create) process.exit(1);',
		},
		run: "node old.cjs",
		fixed: "node new.cjs",
	},
	"gotcha-rtk2-extrareducers-object": {
		fix: 1,
		npm: ["@reduxjs/toolkit@2"],
		files: {
			"t.cjs": `const { createSlice } = require("@reduxjs/toolkit"); const f = () => 1;
const s = createSlice({ name: "a", initialState: 0, reducers: {}, extraReducers: process.argv[2] === "old" ? { "x/done": f } : (b) => { b.addCase("x/done", f); } });
if (s.reducer(0, { type: "x/done" }) !== 1) process.exit(1);`,
		},
		run: "node t.cjs old",
		fixed: "node t.cjs new",
	},
	"gotcha-vue3-global-api": {
		fix: 1,
		npm: ["vue@3"],
		files: {
			"old.cjs": 'const Vue = require("vue"); new Vue({});',
			"new.cjs": 'const { createApp } = require("vue"); if (!createApp({}).use) process.exit(1);',
		},
		run: "node old.cjs",
		fixed: "node new.cjs",
	},
	"gotcha-jest30-matcher-aliases": {
		fix: 1,
		npm: ["jest@30"],
		files: {
			"old.test.js":
				'test("a", () => { const f = jest.fn(); f("a"); expect(f).toBeCalledWith("a"); });',
			"new.test.js":
				'test("a", () => { const f = jest.fn(); f("a"); expect(f).toHaveBeenCalledWith("a"); });',
			"package.json": '{"name":"proof","private":true}',
		},
		run: "npx --no-install jest old",
		fixed: "npx --no-install jest new",
	},

	// Removed Python APIs
	"gotcha-pandas2-append": {
		fix: 1,
		pip: ["pandas>=2,<3"],
		...py(
			"import pandas as pd\ndf = pd.DataFrame([{'a': 1}])\ndf = df.append({'a': 2}, ignore_index=True)\n",
			"import pandas as pd\ndf = pd.DataFrame([{'a': 1}])\ndf = pd.concat([df, pd.DataFrame([{'a': 2}])], ignore_index=True)\nassert len(df) == 2\n",
		),
	},
	"gotcha-pandas2-iteritems": {
		fix: 1,
		pip: ["pandas>=2,<3"],
		...py(
			"import pandas as pd\nlist(pd.DataFrame({'a': [1]}).iteritems())\n",
			"import pandas as pd\nassert len(list(pd.DataFrame({'a': [1]}).items())) == 1\n",
		),
	},
	"gotcha-numpy124-type-aliases": {
		fix: 1,
		pip: ["numpy>=2"],
		...py(
			"import numpy as np\nnp.zeros(3, dtype=np.int)\n",
			"import numpy as np\nnp.zeros(3, dtype=int)\nnp.zeros(3, dtype=np.int64)\n",
		),
	},
	"gotcha-numpy2-removed-names": {
		fix: 1,
		pip: ["numpy>=2"],
		...py(
			"import numpy as np\nold = 'NaN NAN Inf Infinity infty PINF NINF float_ complex_ string_ unicode_ product cumproduct alltrue sometrue'.split()\nleft = [n for n in old if hasattr(np, n)]\nprint('still there:', left)\nraise SystemExit(0 if left else 1)\n",
			"import numpy as np\nnp.nan, np.inf, np.float64, np.complex128, np.bytes_, np.str_, np.prod, np.cumprod, np.all, np.any\n",
		),
	},
	"gotcha-pydantic2-basesettings": {
		fix: 1,
		pip: ["pydantic>=2", "pydantic-settings"],
		...py(
			"from pydantic import BaseSettings\n",
			"from pydantic_settings import BaseSettings, SettingsConfigDict\n",
		),
	},
	"gotcha-pydantic2-field-regex": {
		fix: 1,
		pip: ["pydantic>=2"],
		...py(
			"from pydantic import BaseModel, Field\nclass A(BaseModel):\n    c: str = Field(..., regex='^[A-Z]+$')\n",
			"from pydantic import BaseModel, Field\nclass A(BaseModel):\n    c: str = Field(..., pattern='^[A-Z]+$')\nA(c='AB')\n",
		),
	},
	"gotcha-pydantic2-orm-mode": {
		fix: 1,
		pip: ["pydantic>=2"],
		...py(
			"from pydantic import BaseModel\nclass Row:\n    a = 1\nclass A(BaseModel):\n    a: int\n    class Config:\n        orm_mode = True\nA.model_validate(Row())\n",
			"from pydantic import BaseModel, ConfigDict\nclass Row:\n    a = 1\nclass A(BaseModel):\n    model_config = ConfigDict(from_attributes=True)\n    a: int\nassert A.model_validate(Row()).a == 1\n",
		),
	},
	"gotcha-sqlalchemy2-engine-execute": {
		fix: 1,
		pip: ["sqlalchemy>=2"],
		...py(
			"from sqlalchemy import create_engine, text\ncreate_engine('sqlite://').execute(text('SELECT 1'))\n",
			"from sqlalchemy import create_engine, text\nwith create_engine('sqlite://').connect() as conn:\n    assert conn.execute(text('SELECT 1')).scalar() == 1\n",
		),
	},
	"gotcha-sqlalchemy2-raw-sql": {
		fix: 1,
		pip: ["sqlalchemy>=2"],
		...py(
			"from sqlalchemy import create_engine\nwith create_engine('sqlite://').connect() as conn:\n    conn.execute('SELECT 1')\n",
			"from sqlalchemy import create_engine, text\nwith create_engine('sqlite://').connect() as conn:\n    assert conn.execute(text('SELECT :n'), {'n': 1}).scalar() == 1\n",
		),
	},
	"gotcha-openai1-chatcompletion": {
		fix: 1,
		pip: ["openai>=1"],
		...py(
			"import openai\nopenai.api_key = 'x'\nopenai.ChatCompletion.create(model='m', messages=[])\n",
			"from openai import OpenAI, AsyncOpenAI\nassert callable(OpenAI(api_key='x').chat.completions.create)\n",
		),
	},
	"gotcha-flask23-before-first-request": {
		fix: 1,
		pip: ["flask>=2.3"],
		...py(
			"from flask import Flask\napp = Flask(__name__)\n@app.before_first_request\ndef start(): pass\n",
			"from flask import Flask\napp = Flask(__name__)\nwith app.app_context():\n    pass\n",
		),
	},
	"gotcha-django4-removed-imports": {
		fix: 1,
		pip: ["django>=4"],
		...py(
			"from django.conf.urls import url\n",
			"from django.urls import path, re_path\nfrom django.utils.translation import gettext, gettext_lazy\nfrom django.utils.encoding import force_str, smart_str\n",
		),
	},
	"gotcha-httpx028-proxies": {
		fix: 1,
		pip: ["httpx>=0.28"],
		...py(
			"import httpx\nhttpx.Client(proxies='http://localhost:8080')\n",
			"import httpx\nhttpx.Client(proxy='http://localhost:8080')\n",
		),
	},
	"gotcha-matplotlib39-get-cmap": {
		fix: 1,
		pip: ["matplotlib>=3.9"],
		...py(
			"import matplotlib\nmatplotlib.use('Agg')\nimport matplotlib.pyplot as plt\nplt.cm.get_cmap('viridis', 5)\n",
			"import matplotlib\nmatplotlib.use('Agg')\nimport matplotlib.pyplot as plt\nmatplotlib.colormaps['viridis'].resampled(5)\nplt.get_cmap('viridis', 5)\n",
		),
	},
	"gotcha-scipy114-simps": {
		fix: 1,
		pip: ["scipy>=1.14"],
		...py(
			"from scipy.integrate import simps\n",
			"from scipy.integrate import simpson, trapezoid, cumulative_trapezoid\nsimpson([1, 2, 3], x=[0, 1, 2])\n",
		),
	},
	"gotcha-sklearn12-removed": {
		fix: 1,
		pip: ["scikit-learn>=1.4"],
		...py(
			"from sklearn.preprocessing import OneHotEncoder\nOneHotEncoder(sparse=False)\n",
			"from sklearn.preprocessing import OneHotEncoder\nOneHotEncoder(sparse_output=False)\nfrom sklearn.metrics import ConfusionMatrixDisplay\nConfusionMatrixDisplay.from_estimator\nfrom sklearn.datasets import fetch_california_housing, load_diabetes\n",
		),
	},
	"gotcha-pytest8-nose-setup": {
		fix: 1,
		pip: ["pytest>=8"],
		files: {
			"test_old.py":
				"class TestA:\n    def setup(self):\n        self.a = 1\n    def test_a(self):\n        assert self.a == 1\n",
			"test_new.py":
				"class TestA:\n    def setup_method(self):\n        self.a = 1\n    def test_a(self):\n        assert self.a == 1\n",
		},
		run: "python -m pytest -q test_old.py",
		fixed: "python -m pytest -q test_new.py",
	},

	// Errors, with the failure from evals/corpus/scenarios.mjs where there is one
	"npm-ci-no-lockfile": {
		fix: 1,
		corpus: "npm-ci-without-lockfile",
		fixed: "npm install --no-audit --no-fund && npm ci",
	},
	"npm-ci-out-of-sync": {
		fix: 1,
		corpus: "npm-ci-out-of-sync",
		fixed: "npm install --no-audit --no-fund && npm ci --no-audit --no-fund",
	},
	"npm-missing-script": {
		fix: 1,
		corpus: "npm-missing-script",
		files: {
			"package.json": '{"name":"app","version":"1.0.0","scripts":{"build:web":"echo built"}}',
		},
		fixed: "npm run && npm run build:web",
	},
	"npm-enoent-package-json": {
		fix: 1,
		corpus: "npm-no-package-json",
		files: {
			"web/package.json": '{"name":"web","version":"1.0.0","scripts":{"build":"echo built"}}',
		},
		fixed: "npm run build --prefix web",
	},
	"npm-eresolve": {
		fix: 1,
		corpus: "npm-eresolve",
		fixed: "npm install react@18.3.1 react-dom@18.3.1 --no-audit --no-fund",
	},
	"npm-etarget": {
		fix: 1,
		corpus: "npm-notarget",
		fixed: "npm view left-pad versions && npm install left-pad@1.3.0 --no-audit --no-fund",
	},
	"npm-ejsonparse": {
		fix: 1,
		corpus: "npm-ejsonparse",
		fixed: `printf '{ "name": "app" }' > package.json && npm install --offline --no-audit --no-fund`,
	},
	"pnpm-outdated-lockfile": {
		fix: 1,
		corpus: "pnpm-outdated-lockfile",
		fixed: "pnpm install --no-frozen-lockfile && pnpm install --frozen-lockfile",
	},
	"node-cjs-cannot-find-module": {
		fix: 1,
		corpus: "node-cjs-missing-package",
		fixed: "npm init -y && npm install express --no-audit --no-fund && node a.js",
	},
	"node-esm-module-not-found": {
		fix: 1,
		corpus: "node-esm-missing-extension",
		minNode: 22,
		fixed: `printf "import './b.js';" > a.mjs && node a.mjs`,
	},
	"node-eaddrinuse": {
		fix: 2,
		corpus: "node-eaddrinuse",
		fixed: `PORT=41234 node -e "const s = require('http').createServer().listen(process.env.PORT, () => s.close())"`,
	},
	"node-econnrefused": {
		fix: 1,
		needs: "node",
		run: `node -e "require('http').get('http://127.0.0.1:41301', () => {})"`,
		fixed: `node -e "const h = require('http'); const s = h.createServer((q, r) => r.end()).listen(41301, () => h.get('http://127.0.0.1:41301', (r) => { r.resume(); s.close(); }))"`,
	},
	"node-dirname-not-defined-esm": {
		fix: 1,
		corpus: "node-dirname-in-esm",
		minNode: 22,
		fixed: `printf 'if (!import.meta.dirname) process.exit(1);' > a.mjs && node a.mjs`,
	},
	"node-json-import-attribute": {
		fix: 1,
		corpus: "node-json-import-attribute",
		fixed: `printf "import d from './d.json' with { type: 'json' };" > a.mjs && node a.mjs`,
	},
	"node-await-outside-module": {
		fix: 1,
		corpus: "node-top-level-await-cjs",
		fixed: "mv a.cjs a.mjs && node a.mjs",
	},
	"node-require-not-defined-esm": {
		fix: 1,
		corpus: "node-require-in-esm",
		fixed: `printf "import fs from 'fs'; fs.existsSync('a');" > a.mjs && node a.mjs`,
	},
	"node-unknown-file-extension-ts": {
		fix: 2,
		corpus: "node-unknown-file-extension",
		minNode: 24,
		fixed: "node a.ts",
	},
	"node-heap-out-of-memory": {
		fix: 1,
		needs: "node",
		files: {
			"a.cjs": "const a = []; for (let i = 0; i < 120; i++) a.push(new Array(1e5).fill(i));",
		},
		run: "NODE_OPTIONS=--max-old-space-size=32 node a.cjs",
		fixed: "NODE_OPTIONS=--max-old-space-size=1024 node a.cjs",
	},
	"node-enoent-open": {
		fix: 1,
		needs: "node",
		files: {
			"app/settings.json": "{}",
			"app/old.cjs": "require('fs').readFileSync('settings.json');",
			"app/new.cjs":
				"require('fs').readFileSync(require('path').join(__dirname, 'settings.json'));",
		},
		run: "node app/old.cjs",
		fixed: "node app/new.cjs",
	},
	"node-invalid-url": {
		fix: 1,
		corpus: "node-invalid-url",
		fixed: `node -e "new URL('/api/users', 'http://localhost:3000')"`,
	},
	"py-module-not-found": {
		fix: 1,
		needs: "python3",
		setup: "python3 -m venv .venv",
		run: ".venv/bin/python -c 'import six'",
		fixed: ".venv/bin/python -m pip install -q six && .venv/bin/python -c 'import six'",
	},
	"py-relative-import-no-parent": {
		fix: 1,
		corpus: "py-relative-import",
		fixed: "python3 -m pkg.a",
	},
	"py-circular-import": {
		fix: 1,
		corpus: "py-circular-import",
		fixed:
			"printf 'x = 1\\n' > shared.py && printf 'from b import y\\nfrom shared import x\\n' > a.py && printf 'from shared import x\\ny = 2\\n' > b.py && python3 a.py",
	},
	"py-unicode-decode-error": {
		fix: 1,
		corpus: "py-unicode-decode",
		fixed: `python3 -c "assert open('latin1.txt', encoding='latin-1').read() == 'caf\\xe9\\n'"`,
	},
	"py-collections-abc-moved": {
		fix: 1,
		corpus: "py-collections-mapping",
		fixed: "python3 -c 'from collections.abc import Mapping'",
	},
	"pip-externally-managed": {
		fix: 1,
		corpus: "py-pip-externally-managed",
		// Only where the system's Python is marked as managed, as with Homebrew and Debian.
		when: `python3 -c "import os, sys, sysconfig; sys.exit(not os.path.exists(os.path.join(sysconfig.get_path('stdlib'), 'EXTERNALLY-MANAGED')))"`,
		fixed:
			"python3 -m venv .venv && . .venv/bin/activate && pip install -q requests && python -c 'import requests'",
	},
	"uv-no-pyproject": {
		fix: 1,
		corpus: "uv-no-pyproject",
		fixed: "uv init -q && uv add -q six",
	},
	"ts2307-cannot-find-module": {
		fix: 1,
		needs: "npm",
		files: { "a.ts": "import { z } from 'zod';\nz.string();\n" },
		run: 'node "$TSC" --noEmit --pretty false --skipLibCheck --module esnext --moduleResolution bundler a.ts',
		fixed:
			'npm install zod --no-audit --no-fund && node "$TSC" --noEmit --pretty false --skipLibCheck --module esnext --moduleResolution bundler a.ts',
	},
	"ts7016-no-declaration-file": {
		fix: 2,
		corpus: "ts-no-declaration-file",
		run: 'node "$TSC" --noEmit --pretty false --strict --module esnext --moduleResolution bundler a.ts',
		fixed: `printf "declare module 'legacy-lib';" > legacy-lib.d.ts && node "$TSC" --noEmit --pretty false --strict --module esnext --moduleResolution bundler a.ts legacy-lib.d.ts`,
	},
	"ts2580-node-types-missing": {
		fix: 1,
		corpus: "ts-cannot-find-name-require",
		fixed: `npm install -D @types/node --no-audit --no-fund && node "$TSC" --noEmit --pretty false --types node a.ts`,
	},
	"git-push-rejected-fetch-first": {
		fix: 1,
		corpus: "git-push-fetch-first",
		fixed: "git pull --rebase && git push",
	},
	"git-divergent-branches": {
		fix: 1,
		corpus: "git-pull-divergent",
		fixed: "git config --global pull.rebase true && git pull",
	},
	"git-merge-conflict": {
		fix: 1,
		corpus: "git-merge-conflict",
		fixed:
			"printf 'both\\n' > f.txt && git add f.txt && git commit -qm merge && git diff --quiet HEAD",
	},
	"git-unrelated-histories": {
		fix: 1,
		corpus: "git-unrelated-histories",
		fixed: "git pull other main --allow-unrelated-histories --no-rebase --no-edit",
	},
	"git-src-refspec-no-match": {
		fix: 1,
		corpus: "git-src-refspec",
		fixed:
			"printf 'one\\n' > a.txt && git add a.txt && git commit -qm first && git push -u origin main",
	},
	"git-not-a-repository": {
		fix: 1,
		corpus: "git-not-a-repository",
		fixed: "git init -q && git status",
	},
	"git-local-changes-overwritten": {
		fix: 1,
		corpus: "git-checkout-would-overwrite",
		fixed: "git stash && git checkout other && git stash list | grep -q stash@",
	},
	"git-index-lock": {
		fix: 1,
		corpus: "git-index-lock",
		fixed: "rm .git/index.lock && git add b.txt",
	},
	"git-pathspec-not-match": {
		fix: 1,
		needs: "git",
		setup:
			"git init -q --bare -b main ../remote.git && git init -q -b main ../other && (cd ../other && git config user.email dev@example.com && git config user.name Dev && git commit -q --allow-empty -m one && git push -q ../remote.git main) && git clone -q ../remote.git . && (cd ../other && git push -q ../remote.git main:feature/login)",
		run: "git switch feature/login",
		fixed: "git fetch && git switch feature/login",
	},
	"git-no-upstream": {
		fix: 1,
		corpus: "git-no-upstream-branch",
		fixed: "git push -u origin HEAD",
	},
	"git-author-identity-unknown": {
		fix: 1,
		corpus: "git-identity-unknown",
		fixed: `git config --global user.name "Your Name" && git config --global user.email "you@example.com" && git commit -m first`,
	},
	"git-cherry-pick-empty": {
		fix: 1,
		corpus: "git-cherry-pick-empty",
		fixed: "git cherry-pick --skip && ! test -e .git/CHERRY_PICK_HEAD",
	},
	"git-branch-used-by-worktree": {
		fix: 1,
		corpus: "git-branch-used-by-worktree",
		fixed: "git worktree list && git worktree remove ../wt && git checkout topic",
	},
	"git-tag-already-exists": { fix: 1, corpus: "git-tag-exists", fixed: "git tag v1.0.1" },
	"git-remote-already-exists": {
		fix: 1,
		corpus: "git-remote-exists",
		fixed: "git remote set-url origin ../y.git && git remote -v | grep -q y.git",
	},
	"git-no-push-destination": {
		fix: 1,
		corpus: "git-no-push-destination",
		setup:
			"git init -q -b main && git config user.email dev@example.com && git config user.name Dev && git commit -q --allow-empty -m one && git init -q --bare ../remote.git",
		fixed: "git remote add origin ../remote.git && git push -u origin main",
	},
	"git-shallow-clone-history": {
		fix: 1,
		needs: "git",
		setup:
			'git init -q -b main ../other && (cd ../other && git config user.email dev@example.com && git config user.name Dev && git commit -q --allow-empty -m one && git commit -q --allow-empty -m two) && git clone -q --depth 1 "file://$PWD/../other" .',
		run: "git log HEAD~1",
		fixed: "git fetch origin main --depth=50 && git log HEAD~1",
	},
	"bash-unbound-variable": {
		fix: 1,
		corpus: "sh-unbound-variable",
		fixed: "API_TOKEN=x bash deploy.sh",
	},
	"shell-permission-denied-exec": {
		fix: 1,
		corpus: "sh-permission-denied",
		fixed: "chmod +x deploy.sh && ./deploy.sh",
	},
	"shell-bad-interpreter-crlf": {
		fix: 1,
		corpus: "sh-bad-interpreter-crlf",
		fixed: "perl -pi -e 's/\\r$//' run.sh && ./run.sh",
	},
	"shell-command-not-found": {
		fix: 1,
		npm: ["semver@7"],
		files: { "package.json": '{"name":"app","private":true}' },
		run: "semver 1.2.3",
		fixed: "npx --no-install semver 1.2.3",
	},
	"macos-sed-in-place": {
		fix: 1,
		os: "darwin",
		corpus: "sh-bsd-sed-in-place",
		fixed: "sed -i '' 's/a/b/' f.txt && grep -q b f.txt",
	},
	"macos-grep-no-p": {
		fix: 1,
		os: "darwin",
		corpus: "sh-bsd-grep-p",
		fixed: "grep -E '[0-9]' f.txt",
	},
	"macos-date-illegal-option": {
		fix: 1,
		os: "darwin",
		corpus: "sh-bsd-date-d",
		fixed: "date -v-1d",
	},
	"make-missing-separator": {
		fix: 1,
		corpus: "make-missing-separator",
		fixed: "printf 'build:\\n\\techo building\\n' > Makefile && make build",
	},
	"c-header-not-found": {
		fix: 1,
		corpus: "clang-header-not-found",
		files: { "a.c": '#include "config.h"\nint main(void) { return 0; }\n', "include/config.h": "" },
		fixed: "cc -Iinclude a.c",
	},
	"java-could-not-find-main-class": {
		fix: 1,
		needs: "javac",
		files: {
			"src/com/example/Main.java":
				"package com.example;\npublic class Main {\n  public static void main(String[] a) {}\n}\n",
		},
		setup: "javac -d out src/com/example/Main.java",
		run: "java -cp out Main",
		fixed: "java -cp out com.example.Main",
	},
	"javac-public-class-file-name": {
		fix: 1,
		corpus: "javac-public-class-file-name",
		fixed: "mv App.java Main.java && javac Main.java",
	},
	"ruby-cannot-load-such-file": {
		fix: 1,
		needs: "ruby",
		files: {
			"helper.rb": "X = 1\n",
			"old.rb": 'require "helper"\n',
			"new.rb": 'require_relative "helper"\n',
		},
		run: "ruby old.rb",
		fixed: "ruby new.rb",
	},
	"sqlite-no-such-table": {
		fix: 1,
		needs: "sqlite3",
		setup: "mkdir data && sqlite3 data/app.db 'create table users (id integer);'",
		run: "sqlite3 app.db 'select * from users;'",
		fixed: "sqlite3 data/app.db .tables && sqlite3 \"$PWD/data/app.db\" 'select * from users;'",
	},
	"sqlite-unique-constraint": {
		fix: 1,
		corpus: "sqlite-unique-constraint",
		fixed:
			"sqlite3 app.db 'insert into t values (1) on conflict(id) do update set id = excluded.id;'",
	},
};
