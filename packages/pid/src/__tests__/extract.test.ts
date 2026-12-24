import { describe, expect, it } from "vitest";
import { extractPid } from "../extract.js";
import { extractNode } from "../extractors/node.js";
import { extractNpm } from "../extractors/npm.js";
import { extractPostgres } from "../extractors/postgres.js";
import { extractPython } from "../extractors/python.js";
import { extractTypeScript } from "../extractors/typescript.js";
import { computeSig } from "../hash.js";
import { shouldIgnore } from "../ignore.js";
import { normalize } from "../normalize.js";

describe("PID spec test vectors (PID-SPEC.md §7)", () => {
	it("Postgres: ON CONFLICT / 42P10", async () => {
		const output =
			"ERROR:  there is no unique or exclusion constraint matching the ON CONFLICT specification";
		const result = await extractPid("psql seed.sql", output, {
			postgres: "16",
		});
		expect(result).not.toBeNull();
		expect(result!.ns).toBe("db");
		expect(result!.name).toBe("postgres");
		expect(result!.code).toBe("42P10");
		expect(result!.version).toBe("16");
		expect(result!.pid).toBe("tree:db/postgres@16/42P10/52a38050");
	});

	it("Node: ERR_REQUIRE_ESM", async () => {
		const output =
			"Error [ERR_REQUIRE_ESM]: require() of ES Module /Users/me/app/node_modules/chalk/source/index.js from /Users/me/app/src/cli.js not supported.";
		const result = await extractPid("node src/cli.js", output, {
			node: "20",
		});
		expect(result).not.toBeNull();
		expect(result!.ns).toBe("rt");
		expect(result!.name).toBe("node");
		expect(result!.code).toBe("ERR_REQUIRE_ESM");
		expect(result!.version).toBe("20");
		expect(result!.pid).toBe("tree:rt/node@20/ERR_REQUIRE_ESM/759b7e2c");
	});

	it("Django: ImproperlyConfigured", async () => {
		const output = `Traceback (most recent call last):
  File "/usr/lib/python3.12/site-packages/django/conf/__init__.py", line 83, in _setup
    raise ImproperlyConfigured(...)
  File "/usr/lib/python3.12/site-packages/django/conf/__init__.py", line 70, in __getattr__
    self._setup(name)
django.core.exceptions.ImproperlyConfigured: Requested setting INSTALLED_APPS, but settings are not configured. You must either define the environment variable DJANGO_SETTINGS_MODULE or call settings.configure() before accessing settings.`;
		const result = await extractPid("python manage.py runserver", output, {
			django: "5",
		});
		expect(result).not.toBeNull();
		expect(result!.ns).toBe("pypi");
		expect(result!.name).toBe("django");
		expect(result!.code).toBe("ImproperlyConfigured");
		expect(result!.version).toBe("5");
		expect(result!.pid).toBe("tree:pypi/django@5/ImproperlyConfigured/6f97c593");
	});

	it("npm: ERESOLVE", async () => {
		const output = `npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree`;
		const result = await extractPid("npm install", output, { npm: "10" });
		expect(result).not.toBeNull();
		expect(result!.ns).toBe("tool");
		expect(result!.name).toBe("npm");
		expect(result!.code).toBe("ERESOLVE");
		expect(result!.version).toBe("10");
		expect(result!.pid).toBe("tree:tool/npm@10/ERESOLVE/f1ee8c56");
	});
});

describe("Extractor unit tests", () => {
	it("extractPostgres: finds SQLSTATE from message lookup", () => {
		const result = extractPostgres("ERROR:  sorry, too many clients already");
		expect(result).not.toBeNull();
		expect(result!.code).toBe("53300");
	});

	it("extractPostgres: finds explicit SQLSTATE", () => {
		const result = extractPostgres(
			'psql:seed.sql:12: ERROR:  duplicate key value violates unique constraint "users_pkey"\nSQLSTATE: 23505',
		);
		expect(result).not.toBeNull();
		expect(result!.code).toBe("23505");
	});

	it("extractPostgres: returns null for non-postgres output", () => {
		const result = extractPostgres("TypeError: cannot read property");
		expect(result).toBeNull();
	});

	it("extractNode: finds ERR_ code", () => {
		const result = extractNode("Error [ERR_MODULE_NOT_FOUND]: Cannot find module");
		expect(result).not.toBeNull();
		expect(result!.code).toBe("ERR_MODULE_NOT_FOUND");
	});

	it("extractNode: finds errno", () => {
		const result = extractNode("Error: connect ECONNREFUSED 127.0.0.1:5432");
		expect(result).not.toBeNull();
		expect(result!.code).toBe("ECONNREFUSED");
	});

	it("extractTypeScript: finds TS error code", () => {
		const result = extractTypeScript(
			"src/index.ts(10,5): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.",
		);
		expect(result).not.toBeNull();
		expect(result!.code).toBe("TS2345");
		expect(result!.ns).toBe("npm");
		expect(result!.name).toBe("typescript");
	});

	it("extractPython: finds exception class", () => {
		const result = extractPython(
			"pydantic.errors.PydanticUserError: Field 'name' defined on a base class was overridden",
		);
		expect(result).not.toBeNull();
		expect(result!.code).toBe("PydanticUserError");
		expect(result!.name).toBe("pydantic");
	});

	it("extractNpm: finds npm error code", () => {
		const result = extractNpm(
			"npm ERR! code E404\nnpm ERR! 404 Not Found - GET https://registry.npmjs.org/nonexistent-pkg",
		);
		expect(result).not.toBeNull();
		expect(result!.code).toBe("E404");
	});
});

describe("Normalizer", () => {
	it("replaces absolute paths with <P>", () => {
		const result = normalize("Cannot find module '/Users/me/app/src/index.ts'");
		expect(result).toContain("<P>");
		expect(result).not.toContain("/Users/me");
	});

	it("replaces node_modules paths with <pkg:NAME>", () => {
		const result = normalize(
			"require() of ES Module /Users/me/app/node_modules/chalk/source/index.js",
		);
		expect(result).toContain("<pkg:chalk>");
	});

	it("replaces UUIDs", () => {
		const result = normalize("Error processing 550e8400-e29b-41d4-a716-446655440000");
		expect(result).toContain("<U>");
	});

	it("replaces URLs", () => {
		const result = normalize("Failed to fetch https://api.example.com/v1/users");
		expect(result).toContain("<URL>");
	});

	it("truncates to 300 characters", () => {
		const long = "a".repeat(500);
		const result = normalize(long);
		expect(result.length).toBeLessThanOrEqual(300);
	});
});

describe("Same error, same PID", () => {
	const message =
		"Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/a/b/utils' imported from /a/b/app.mjs";
	const pid = async (output: string, command = "node app.mjs") =>
		(await extractPid(command, output))?.pid;

	it("ignores CRLF line endings, colour codes and project paths", async () => {
		const expected = await pid(`${message}\n    at x`);
		expect(expected).toBe("tree:rt/node@x/ERR_MODULE_NOT_FOUND/9753e433");
		expect(await pid(`${message}\r\n    at x\r\n`)).toBe(expected);
		expect(await pid(`\u001b[31m${message}\u001b[39m\n`)).toBe(expected);
		expect(await pid(message.replaceAll("/a/b/", "/Users/me/other/"))).toBe(expected);
	});

	it("gives old and new npm output the same PID", async () => {
		const old = "npm ERR! code ERESOLVE\nnpm ERR! ERESOLVE unable to resolve dependency tree";
		expect(await pid(old.replaceAll("ERR!", "error"), "npm install")).toBe(
			await pid(old, "npm install"),
		);
	});

	it("finds an uncaught Java exception", async () => {
		const output = 'Exception in thread "main" java.lang.IllegalStateException: Not ready';
		expect(await pid(output, "java -jar app.jar")).toContain(
			"tree:maven/java@x/IllegalStateException/",
		);
	});

	it("does not label a JavaScript error as Python", async () => {
		expect(await pid("TypeError: x is not a function\n    at a.js:1:1")).toBeUndefined();
	});
});

describe("Signature computation", () => {
	it("produces 8-character hex string", async () => {
		const sig = await computeSig("42P10", "test template", []);
		expect(sig).toMatch(/^[0-9a-f]{8}$/);
	});

	it("is deterministic", async () => {
		const sig1 = await computeSig("ERR_REQUIRE_ESM", "test", ["frame1"]);
		const sig2 = await computeSig("ERR_REQUIRE_ESM", "test", ["frame1"]);
		expect(sig1).toBe(sig2);
	});

	it("differs for different inputs", async () => {
		const sig1 = await computeSig("ERR_A", "test", []);
		const sig2 = await computeSig("ERR_B", "test", []);
		expect(sig1).not.toBe(sig2);
	});
});

describe("Ignore list", () => {
	it("ignores grep exit 1", () => {
		expect(shouldIgnore("grep -r pattern .", 1)).toBe(true);
	});

	it("ignores diff exit 1", () => {
		expect(shouldIgnore("diff file1 file2", 1)).toBe(true);
	});

	it("does not ignore grep exit 2", () => {
		expect(shouldIgnore("grep -r pattern .", 2)).toBe(false);
	});

	it("does not ignore npm exit 1", () => {
		expect(shouldIgnore("npm test", 1)).toBe(false);
	});
});
