import { describe, expect, it } from "vitest";
import { lintPattern } from "../pattern.js";

describe("lintPattern", () => {
	it.each([
		"(a+)+$",
		"(a*)*",
		"(.*)*x",
		"(\\w+\\s?)+$",
		"([a-z]+)*",
		"(?:a{1,3})+",
		"(?:a[a-z]+)+",
		"(?:\\.?\\d+)+",
		"(x+x+)+y",
	])("rejects the nested repeat %s", (p) => {
		expect(lintPattern(p).issues).toContain("nested repeat, like (a+)+");
	});

	it("rejects repeated alternations whose branches overlap", () => {
		expect(lintPattern("(a|aa)+").ok).toBe(false);
		expect(lintPattern("(?:\\w|\\d)*end").ok).toBe(false);
	});

	it("rejects backreferences, invalid regexes and too many wildcards", () => {
		expect(lintPattern("(a)\\1").issues).toContain("backreference");
		expect(lintPattern("(unclosed").ok).toBe(false);
		expect(lintPattern("a.*b.*c.*d").issues).toContain("more than 2 unbounded wildcards");
	});

	it.each([
		"EADDRINUSE",
		"\\d+(?:\\.\\d+)*",
		"(?:-\\w+)*",
		"(?:,\\s*\\w+)*",
		"(?:npm|pnpm)+ install",
		"(?:\\s|\\w)+",
		"(a+){2}",
		"Cannot find module '[^']+' from '[^']+'",
		'column "[^"]+" (of relation "[^"]+" )?does not exist',
		"Module .+ has no exported member",
		"x(?=a+)y",
		"error\\[E\\d{4}\\]",
	])("allows %s", (p) => {
		expect(lintPattern(p)).toEqual({ ok: true, issues: [] });
	});
});
