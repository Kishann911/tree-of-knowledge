// Commands that fail for real, run by capture.mjs in empty temporary folders. Each one records
// the exact output the tool prints, so the corpus tests cards against real errors.
//
// `needs` is the program that must be installed. `network: true` scenarios reach the npm
// registry. `setup` runs first and must succeed; `run` must fail.

const git =
	"git init -q -b main && git config user.email dev@example.com && git config user.name Dev";
const commit = (file, text, msg = file) =>
	`printf '${text}\\n' > ${file} && git add ${file} && git commit -qm '${msg}'`;
const remote = `${git} && ${commit("a.txt", "one")} && git init -q --bare -b main ../remote.git && git remote add origin ../remote.git && git push -q -u origin main 2>/dev/null`;
const tsc = 'node "$TSC" --noEmit --pretty false';

export const scenarios = [
	// Node.js
	{
		id: "node-esm-missing-file",
		needs: "node",
		files: { "a.mjs": "import './missing.js';\n" },
		run: "node a.mjs",
	},
	{
		id: "node-esm-missing-extension",
		needs: "node",
		files: { "a.mjs": "import './b';\n", "b.js": "export default 1;\n" },
		run: "node a.mjs",
	},
	{
		id: "node-cjs-missing-package",
		needs: "node",
		files: { "a.js": "require('express');\n" },
		run: "node a.js",
	},
	{
		id: "node-esm-missing-package",
		needs: "node",
		files: { "a.mjs": "import express from 'express';\n" },
		run: "node a.mjs",
	},
	{
		id: "node-eaddrinuse",
		needs: "node",
		setup:
			"(node -e \"require('http').createServer().listen(41233); setTimeout(() => process.exit(), 4000)\" >/dev/null 2>&1 &) && sleep 1",
		run: "node -e \"require('http').createServer().listen(41233)\"",
	},
	{
		id: "node-econnrefused",
		needs: "node",
		run: "node -e \"require('http').get('http://127.0.0.1:41299', () => {})\"",
	},
	{
		id: "node-fetch-failed",
		needs: "node",
		run: "node --input-type=module -e \"await fetch('http://127.0.0.1:41299')\"",
	},
	{
		id: "node-dirname-in-esm",
		needs: "node",
		files: { "a.mjs": "console.log(__dirname);\n" },
		run: "node a.mjs",
	},
	{
		id: "node-json-import-attribute",
		needs: "node",
		files: { "a.mjs": "import d from './d.json';\nconsole.log(d);\n", "d.json": "{}\n" },
		run: "node a.mjs",
	},
	{
		id: "node-top-level-await-cjs",
		needs: "node",
		files: { "a.cjs": "await Promise.resolve(1);\n" },
		run: "node a.cjs",
	},
	{
		id: "node-require-in-esm",
		needs: "node",
		files: { "a.mjs": "const fs = require('fs');\n" },
		run: "node a.mjs",
	},
	{
		id: "node-syntax-error",
		needs: "node",
		files: { "a.js": "function broken( {\n" },
		run: "node a.js",
	},
	{
		id: "node-undefined-property",
		needs: "node",
		files: { "a.js": "const user = undefined;\nconsole.log(user.name);\n" },
		run: "node a.js",
	},
	{
		id: "node-not-a-function",
		needs: "node",
		files: { "a.js": "const api = {};\napi.fetchUsers();\n" },
		run: "node a.js",
	},
	{
		id: "node-heap-out-of-memory",
		needs: "node",
		run: 'node --max-old-space-size=16 -e "const a = []; for (;;) a.push(new Array(1e5).fill(1))"',
	},
	{
		id: "node-unknown-file-extension",
		needs: "node",
		files: { "a.ts": "const n: number = 1;\nexport {};\n", "package.json": '{"type":"module"}\n' },
		run: "node --no-experimental-strip-types a.ts",
	},

	// npm and pnpm
	{
		id: "npm-missing-script",
		needs: "npm",
		files: { "package.json": '{"name":"app","version":"1.0.0","scripts":{"start":"node a.js"}}\n' },
		run: "npm run build",
	},
	{ id: "npm-no-package-json", needs: "npm", run: "npm run build" },
	{
		id: "npm-ci-without-lockfile",
		needs: "npm",
		files: { "package.json": '{"name":"app","version":"1.0.0"}\n' },
		run: "npm ci",
	},
	{
		id: "npm-ci-out-of-sync",
		needs: "npm",
		network: true,
		files: {
			"package.json": '{"name":"app","version":"1.0.0","dependencies":{"left-pad":"1.3.0"}}\n',
			"package-lock.json":
				'{"name":"app","version":"1.0.0","lockfileVersion":3,"requires":true,"packages":{"":{"name":"app","version":"1.0.0"}}}\n',
		},
		run: "npm ci --no-audit --no-fund",
	},
	{
		id: "npm-eresolve",
		needs: "npm",
		network: true,
		files: {
			"package.json":
				'{"name":"app","version":"1.0.0","dependencies":{"react":"17.0.2","react-dom":"18.3.1"}}\n',
		},
		run: "npm install --no-audit --no-fund",
	},
	{
		id: "npm-e404",
		needs: "npm",
		network: true,
		files: { "package.json": '{"name":"app","version":"1.0.0"}\n' },
		run: "npm install tree-corpus-no-such-package-zz9 --no-audit --no-fund",
	},
	{
		id: "npm-notarget",
		needs: "npm",
		network: true,
		files: { "package.json": '{"name":"app","version":"1.0.0"}\n' },
		run: "npm install left-pad@99.0.0 --no-audit --no-fund",
	},
	{
		id: "pnpm-outdated-lockfile",
		needs: "pnpm",
		files: {
			"package.json": '{"name":"app","version":"1.0.0","dependencies":{"left-pad":"1.3.0"}}\n',
			"pnpm-lock.yaml":
				"lockfileVersion: '9.0'\n\nsettings:\n  autoInstallPeers: true\n  excludeLinksFromLockfile: false\n\nimporters:\n\n  .: {}\n",
		},
		run: "pnpm install --frozen-lockfile --offline",
	},

	// TypeScript
	{
		id: "ts-cannot-find-module",
		needs: "node",
		files: { "a.ts": "import x from 'nope';\nconsole.log(x);\n" },
		run: `${tsc} a.ts`,
	},
	{
		id: "ts-type-not-assignable",
		needs: "node",
		files: { "a.ts": "const count: number = 'three';\nconsole.log(count);\n" },
		run: `${tsc} a.ts`,
	},
	{
		id: "ts-property-does-not-exist",
		needs: "node",
		files: { "a.ts": "const user = { name: 'a' };\nconsole.log(user.email);\n" },
		run: `${tsc} a.ts`,
	},
	{
		id: "ts-no-declaration-file",
		needs: "node",
		files: {
			"node_modules/legacy-lib/package.json":
				'{"name":"legacy-lib","version":"1.0.0","main":"index.js"}\n',
			"node_modules/legacy-lib/index.js": "module.exports = 1;\n",
			"a.ts": "import lib from 'legacy-lib';\nconsole.log(lib);\n",
		},
		run: `${tsc} --strict --esModuleInterop --moduleResolution node10 --module commonjs a.ts`,
	},
	{
		id: "ts-cannot-find-name-require",
		needs: "node",
		files: { "a.ts": "const fs = require('fs');\nconsole.log(fs);\n" },
		run: `${tsc} a.ts`,
	},
	{
		id: "ts-possibly-undefined",
		needs: "node",
		files: { "a.ts": "function f(s?: string) { return s.length; }\nconsole.log(f());\n" },
		run: `${tsc} --strict a.ts`,
	},
	{
		id: "ts-implicit-any",
		needs: "node",
		files: { "a.ts": "function add(a, b) { return a + b; }\nconsole.log(add(1, 2));\n" },
		run: `${tsc} --strict a.ts`,
	},

	// Python
	{ id: "py-module-not-found", needs: "python3", run: "python3 -c 'import requests_tree_missing'" },
	{ id: "py-pip-externally-managed", needs: "pip3", run: "pip3 install requests" },
	{
		id: "py-zero-division",
		needs: "python3",
		files: { "calc.py": "print(1 / 0)\n" },
		run: "python3 calc.py",
	},
	{
		id: "py-indentation-error",
		needs: "python3",
		files: { "a.py": "def f():\nreturn 1\n" },
		run: "python3 a.py",
	},
	{
		id: "py-key-error",
		needs: "python3",
		files: { "a.py": "config = {}\nprint(config['token'])\n" },
		run: "python3 a.py",
	},
	{
		id: "py-none-attribute",
		needs: "python3",
		files: { "a.py": "name = None\nprint(name.split())\n" },
		run: "python3 a.py",
	},
	{
		id: "py-str-int-concat",
		needs: "python3",
		files: { "a.py": "age = 3\nprint('age: ' + age)\n" },
		run: "python3 a.py",
	},
	{
		id: "py-relative-import",
		needs: "python3",
		files: { "pkg/__init__.py": "", "pkg/a.py": "from .b import x\n", "pkg/b.py": "x = 1\n" },
		run: "python3 pkg/a.py",
	},
	{
		id: "py-circular-import",
		needs: "python3",
		files: { "a.py": "from b import y\nx = 1\n", "b.py": "from a import x\ny = 2\n" },
		run: "python3 a.py",
	},
	{
		id: "py-unicode-decode",
		needs: "python3",
		setup: "printf 'caf\\xe9\\n' > latin1.txt",
		files: { "a.py": "print(open('latin1.txt', encoding='utf-8').read())\n" },
		run: "python3 a.py",
	},
	{
		id: "py-json-decode-empty",
		needs: "python3",
		run: "python3 -c 'import json; json.loads(\"\")'",
	},
	{
		id: "py-recursion",
		needs: "python3",
		files: { "a.py": "def f(n):\n    return f(n + 1)\nf(0)\n" },
		run: "python3 a.py",
	},
	{
		id: "py-chained-exception",
		needs: "python3",
		files: {
			"a.py": "try:\n    {}['k']\nexcept KeyError:\n    raise RuntimeError('config missing')\n",
		},
		run: "python3 a.py",
	},
	{ id: "uv-no-pyproject", needs: "uv", run: "uv add requests --offline" },

	// git
	{ id: "git-not-a-repository", needs: "git", run: "git status" },
	{
		id: "git-no-push-destination",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")}`,
		run: "git push",
	},
	{
		id: "git-no-upstream-branch",
		needs: "git",
		setup: `${remote} && git checkout -qb feature && ${commit("b.txt", "two")}`,
		run: "git push",
	},
	{
		id: "git-push-fetch-first",
		needs: "git",
		setup: `${remote} && git clone -q ../remote.git ../other && (cd ../other && git config user.email dev@example.com && git config user.name Dev && ${commit("c.txt", "three")} && git push -q) && ${commit("d.txt", "four")}`,
		run: "git push",
	},
	{
		id: "git-pull-divergent",
		needs: "git",
		setup: `${remote} && git clone -q ../remote.git ../other && (cd ../other && git config user.email dev@example.com && git config user.name Dev && ${commit("c.txt", "three")} && git push -q) && ${commit("d.txt", "four")}`,
		run: "git pull",
	},
	{
		id: "git-merge-conflict",
		needs: "git",
		setup: `${git} && ${commit("f.txt", "base")} && git checkout -qb other && ${commit("f.txt", "theirs", "theirs")} && git checkout -q main && ${commit("f.txt", "ours", "ours")}`,
		run: "git merge other",
	},
	{
		id: "git-checkout-would-overwrite",
		needs: "git",
		setup: `${git} && ${commit("f.txt", "base")} && git checkout -qb other && ${commit("f.txt", "theirs", "theirs")} && git checkout -q main && printf 'local\\n' > f.txt`,
		run: "git checkout other",
	},
	{
		id: "git-unrelated-histories",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")} && git init -q -b main ../other && (cd ../other && git config user.email dev@example.com && git config user.name Dev && ${commit("b.txt", "two")}) && git remote add other ../other && git fetch -q other`,
		run: "git merge other/main",
	},
	{
		id: "git-src-refspec",
		needs: "git",
		setup: `${git} && git init -q --bare ../remote.git && git remote add origin ../remote.git`,
		run: "git push -u origin main",
	},
	{
		id: "git-tag-exists",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")} && git tag v1.0.0`,
		run: "git tag v1.0.0",
	},
	{
		id: "git-remote-exists",
		needs: "git",
		setup: `${git} && git remote add origin ../x.git`,
		run: "git remote add origin ../y.git",
	},
	{
		id: "git-branch-used-by-worktree",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")} && git branch topic && git worktree add -q ../wt topic`,
		run: "git checkout topic",
	},
	{
		id: "git-index-lock",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")} && touch .git/index.lock && printf 'x\\n' > b.txt`,
		run: "git add b.txt",
	},
	// Where the host name has no domain, git cannot guess an identity; useConfigOnly fails the same way everywhere.
	{
		id: "git-identity-unknown",
		needs: "git",
		setup:
			"git init -q -b main && git config user.useConfigOnly true && printf 'x\\n' > a.txt && git add a.txt",
		run: "git commit -m first",
	},
	{
		id: "git-unknown-revision",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")}`,
		run: "git log HEAD~5",
	},
	{
		id: "git-cherry-pick-empty",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")} && git checkout -qb other && ${commit("b.txt", "two")} && git checkout -q main && git cherry-pick other >/dev/null`,
		run: "git cherry-pick other",
	},

	// Shell and OS
	{ id: "sh-command-not-found", needs: "bash", run: "frobnicate --all" },
	{ id: "zsh-command-not-found", needs: "zsh", run: "zsh -c 'frobnicate --all'" },
	{
		id: "sh-permission-denied",
		needs: "bash",
		files: { "deploy.sh": "#!/bin/sh\necho deploying\n" },
		setup: "chmod -x deploy.sh",
		run: "./deploy.sh",
	},
	{
		id: "zsh-permission-denied",
		needs: "zsh",
		files: { "deploy.sh": "#!/bin/sh\necho deploying\n" },
		setup: "chmod -x deploy.sh",
		run: "zsh -c ./deploy.sh",
	},
	{
		id: "sh-unbound-variable",
		needs: "bash",
		files: { "deploy.sh": '#!/bin/bash\nset -u\necho "token: $API_TOKEN"\n' },
		run: "bash deploy.sh",
	},
	{
		id: "sh-bad-interpreter-crlf",
		needs: "bash",
		setup: "printf '#!/bin/bash\\r\\necho hi\\r\\n' > run.sh && chmod +x run.sh",
		run: "./run.sh",
	},
	{
		id: "sh-unexpected-eof",
		needs: "bash",
		files: { "a.sh": "if true; then\n  echo yes\n" },
		run: "bash a.sh",
	},
	{
		id: "sh-bsd-sed-in-place",
		needs: "bash",
		files: { "f.txt": "a\n" },
		run: "sed -i 's/a/b/' f.txt",
	},
	{ id: "sh-bsd-date-d", needs: "bash", run: "date -d yesterday" },
	{ id: "sh-bsd-grep-p", needs: "bash", files: { "f.txt": "a1\n" }, run: "grep -P '\\d' f.txt" },
	{
		id: "make-missing-separator",
		needs: "make",
		files: { Makefile: "build:\n    echo building\n" },
		run: "make build",
	},
	{
		id: "make-no-rule",
		needs: "make",
		files: { Makefile: "build:\n\techo building\n" },
		run: "make deploy",
	},
	{ id: "curl-connection-refused", needs: "curl", run: "curl -sS http://127.0.0.1:41299/health" },
	{ id: "curl-could-not-resolve", needs: "curl", run: "curl -sS http://tree-corpus.invalid/" },

	// C, Java, Ruby, databases
	{
		id: "clang-header-not-found",
		needs: "cc",
		files: { "a.c": '#include "config.h"\nint main(void) { return 0; }\n' },
		run: "cc a.c",
	},
	{
		id: "clang-undefined-symbol",
		needs: "cc",
		files: { "a.c": "int helper(void);\nint main(void) { return helper(); }\n" },
		run: "cc a.c",
	},
	{
		id: "javac-cannot-find-symbol",
		needs: "javac",
		files: {
			"Main.java":
				"public class Main {\n  public static void main(String[] a) {\n    System.out.println(count);\n  }\n}\n",
		},
		run: "javac Main.java",
	},
	{
		id: "javac-public-class-file-name",
		needs: "javac",
		files: { "App.java": "public class Main {}\n" },
		run: "javac App.java",
	},
	{ id: "java-main-class-not-found", needs: "java", run: "java Missing" },
	{
		id: "java-null-pointer",
		needs: "java",
		files: {
			"Main.java":
				"public class Main {\n  public static void main(String[] a) {\n    String s = null;\n    System.out.println(s.length());\n  }\n}\n",
		},
		run: "java Main.java",
	},
	{ id: "ruby-load-error", needs: "ruby", run: "ruby -e 'require \"nokogiri_tree_missing\"'" },
	{ id: "bundler-no-gemfile", needs: "bundle", run: "bundle install" },
	{ id: "sqlite-no-such-table", needs: "sqlite3", run: "sqlite3 app.db 'select * from users;'" },
	{
		id: "sqlite-unique-constraint",
		needs: "sqlite3",
		setup: "sqlite3 app.db 'create table t (id integer primary key); insert into t values (1);'",
		run: "sqlite3 app.db 'insert into t values (1);'",
	},
	{
		id: "mysql-cannot-connect",
		needs: "mysql",
		run: "mysql -h 127.0.0.1 -P 41306 -u root -e 'select 1'",
	},
	// Held out: labelled before their first run and run once to measure accuracy on errors the
	// matching was not tuned on. See README.md.
	{
		id: "npm-ejsonparse",
		needs: "npm",
		files: { "package.json": '{ "name": "app", }\n' },
		run: "npm install --offline --no-audit --no-fund",
	},
	{
		id: "node-enoent-read",
		needs: "node",
		run: "node -e \"require('fs').readFileSync('config.json')\"",
	},
	{ id: "py-file-not-found", needs: "python3", run: "python3 -c \"open('settings.toml')\"" },
	{ id: "py-invalid-literal", needs: "python3", run: "python3 -c \"int('abc')\"" },
	{
		id: "git-rebase-continue-none",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")}`,
		run: "git rebase --continue",
	},
	{
		id: "git-stash-pop-empty",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")}`,
		run: "git stash pop",
	},
	{
		id: "ts-argument-not-assignable",
		needs: "node",
		files: { "a.ts": "function double(n: number) { return n * 2; }\nconsole.log(double('2'));\n" },
		run: `${tsc} a.ts`,
	},
	{
		id: "ts-redeclare-block-scoped",
		needs: "node",
		files: { "a.ts": "let total = 1;\nlet total = 2;\nconsole.log(total);\n" },
		run: `${tsc} a.ts`,
	},
	{
		id: "node-esm-no-export",
		needs: "node",
		files: {
			"a.mjs": "import { load } from './b.mjs';\nload();\n",
			"b.mjs": "export function read() {}\n",
		},
		run: "node a.mjs",
	},
	{ id: "sh-cd-missing", needs: "bash", run: "cd ./build/output" },
	{
		id: "sh-cat-permission",
		needs: "bash",
		files: { "secret.txt": "x\n" },
		setup: "chmod 000 secret.txt",
		run: "cat secret.txt",
	},
	{ id: "make-no-makefile", needs: "make", run: "make" },
	{
		id: "javac-incompatible-types",
		needs: "javac",
		files: {
			"Main.java":
				'public class Main {\n  public static void main(String[] a) {\n    int n = "3";\n  }\n}\n',
		},
		run: "javac Main.java",
	},
	{ id: "ruby-nil-method", needs: "ruby", run: "ruby -e 'name = nil; puts name.upcase'" },
	{ id: "node-invalid-url", needs: "node", run: "node -e \"new URL('/api/users')\"" },
	{
		id: "py-collections-mapping",
		needs: "python3",
		run: "python3 -c 'from collections import Mapping'",
	},
	{
		id: "py-index-error",
		needs: "python3",
		files: { "a.py": "items = []\nprint(items[0])\n" },
		run: "python3 a.py",
	},
	{
		id: "py-unbound-local",
		needs: "python3",
		files: { "a.py": "count = 0\ndef bump():\n    count += 1\nbump()\n" },
		run: "python3 a.py",
	},
	{ id: "node-json-empty", needs: "node", run: "node -e \"JSON.parse('')\"" },
	{
		id: "node-spawn-enoent",
		needs: "node",
		run: "node -e \"require('child_process').spawn('frobctl', ['build'])\"",
	},
	{ id: "node-not-iterable", needs: "node", run: 'node -e "const [first] = undefined"' },
	{ id: "sqlite-syntax-error", needs: "sqlite3", run: "sqlite3 app.db 'selec * from users;'" },
	{
		id: "git-pathspec",
		needs: "git",
		setup: `${git} && ${commit("a.txt", "one")}`,
		run: "git checkout feature/login",
	},
	{
		id: "git-merge-unmerged-files",
		needs: "git",
		setup: `${git} && ${commit("f.txt", "base")} && git checkout -qb other && ${commit("f.txt", "theirs", "theirs")} && git checkout -q main && ${commit("f.txt", "ours", "ours")} && (git merge other >/dev/null 2>&1 || true)`,
		run: "git merge other",
	},
	{
		id: "node-require-relative-missing",
		needs: "node",
		files: { "a.js": "require('./lib/helpers');\n" },
		run: "node a.js",
	},
];
