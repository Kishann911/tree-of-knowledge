// Failures that a "successful" command line hides, and errors that keep coming back.
import { describe, expect, it } from "vitest";
import { canHideFailure, hiddenFailure, splitCommand } from "../../client/dist/hooks/hidden.js";
import { countError, errorSignature, isLoop } from "../../client/dist/hooks/loop.js";

describe("canHideFailure", () => {
	it.each([
		'npm ci; echo "exit=$?"; ls -la',
		"npm ci 2>&1 | tail -40",
		"cd app && npm run build 2>&1 | tail -20",
		"python3 main.py || true",
		"node app.mjs || echo failed",
		"npm test\ngit status",
		"(cd api && cargo build); ls",
		"NODE_ENV=test npx vitest run |& head -50",
		"node server.js & sleep 2; curl -s localhost:3000",
		"cat > a.mjs <<'EOF'\nimport './x.js';\nEOF\nnode a.mjs; echo $?",
		"sudo timeout 60 docker build . | cat",
	])("sees that %j can hide one", (command) => {
		expect(canHideFailure(command)).toBe(true);
	});

	it.each([
		"npm ci",
		"cd app && npm ci",
		"ls -la; npm ci", // the last command's result is the line's result
		"cat npm-debug.log | tail -50",
		"grep -rn ERESOLVE . | head; ls",
		"git log --oneline | head; git status",
		"docker logs web 2>&1 | tail -100",
		"npm ci || npm install", // the second attempt worked
		"set -o pipefail; npm ci | tail -5",
		"npm run build > out.log 2>&1",
		"echo 'a; b | c'",
		"mkdir -p logs; cat logs/npm-debug.log",
		"cat > a.sh <<'EOF'\nnpm ci; ls\nEOF",
	])("trusts the result of %j", (command) => {
		expect(canHideFailure(command)).toBe(false);
	});

	it("keeps quotes, substitutions and redirections whole", () => {
		const split = (c: string) => splitCommand(c).map((p) => `${p.text} ${p.next}`.trim());
		expect(split('git commit -m "a; b && c" && git push')).toEqual([
			'git commit -m "a; b && c" &&',
			"git push",
		]);
		expect(split("x=$(cat a | head -1; ls) ; npm ci 2>&1 &>log")).toEqual([
			"x=$(cat a | head -1; ls) ;",
			"npm ci 2>&1 &>log",
		]);
	});
});

describe("hiddenFailure", () => {
	it("reads the exit code the command printed", () => {
		expect(hiddenFailure('npm ci; echo "exit=$?"; ls', "npm error x\nexit=1\na")).toEqual({
			exitCode: 1,
		});
		expect(hiddenFailure("npm ci; echo $?", "npm error x\n243")).toEqual({ exitCode: 243 });
		expect(hiddenFailure('npm ci; echo "EXIT: $?"', "added 3 packages\nEXIT: 0")).toBeNull();
		// The 0 belongs to tail, not to npm.
		expect(hiddenFailure("npm ci | tail -5; echo $?", "npm error x\n0")).toEqual({});
		expect(
			hiddenFailure('npm ci | tail -5; echo "s=${PIPESTATUS[0]}"', "npm error x\ns=1"),
		).toEqual({ exitCode: 1 });
	});

	it("needs a printed exit code when the output includes a file's text", () => {
		expect(hiddenFailure("npm ci; echo $?; cat notes.md", "npm error x\n1\nnotes")).toEqual({
			exitCode: 1,
		});
		expect(hiddenFailure("npm ci | grep error", "npm error x")).toEqual({});
	});

	it("believes a test summary in which everything passed", () => {
		expect(hiddenFailure("npm test | tail -9", "Error: boom (handled)\n12 passed")).toBeNull();
		expect(hiddenFailure("npm test | tail -9", "Error: boom\n2 failed | 12 passed")).toEqual({});
	});
});

describe("errorSignature", () => {
	it("is the same when only times, lines, process IDs or counts differ", () => {
		const a = errorSignature("src/a.ts:10:5 - error TS2345: Argument is not assignable.");
		expect(errorSignature("src/a.ts:99:1 - error TS2345: Argument is not assignable.")).toBe(a);
		expect(errorSignature("Error: worker 48211 timed out after 30s")).toBe(
			errorSignature("Error: worker 51007 timed out after 31s"),
		);
	});

	it("differs when the error moved on", () => {
		expect(errorSignature("Error: Cannot find module 'a'")).not.toBe(
			errorSignature("Error: Cannot find module 'b'"),
		);
		expect(errorSignature("Error: Request failed with status code 404")).not.toBe(
			errorSignature("Error: Request failed with status code 500"),
		);
	});
});

describe("countError", () => {
	it("counts repeats, and starts again after a long break", () => {
		const session = { injectedCardIds: [], failureCount: 0, saveSuggested: false };
		const minute = 60_000;
		expect(countError(session, "x", 0)).toBe(1);
		expect(countError(session, "x", 10 * minute)).toBe(2);
		expect(countError(session, "y", 10 * minute)).toBe(1);
		expect(countError(session, "x", 60 * minute)).toBe(1);
	});

	it("speaks up on the 3rd, 6th, 12th and 24th time only", () => {
		const said = Array.from({ length: 30 }, (_, i) => i + 1).filter(isLoop);
		expect(said).toEqual([3, 6, 12, 24]);
	});
});
