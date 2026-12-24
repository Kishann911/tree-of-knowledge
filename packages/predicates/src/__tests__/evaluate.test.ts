import { describe, expect, it } from "vitest";
import { type EnvironmentFacts, evaluate } from "../index.js";

const facts: EnvironmentFacts = {
	deps: { next: "15.1.0" },
	runtime: { node: "22.4.1" },
	os: { platform: "darwin", arch: "arm64" },
	files: new Set(["Dockerfile"]),
	config: {},
};

describe("evaluate", () => {
	it.each([
		["dep in range", { dep: { name: "next", range: ">=15 <16" } }, "true"],
		["dep out of range", { dep: { name: "next", range: "<15" } }, "false"],
		["missing dep", { dep: { name: "react", range: "*" } }, "unknown"],
		["runtime", { runtime: { name: "node", range: ">=22" } }, "true"],
		["os", { os: ["linux"] }, "false"],
		["empty", {}, "unknown"],
		["all with one false", { all: [{ os: ["darwin"] }, { os: ["linux"] }] }, "false"],
		["any with one true", { any: [{ os: ["linux"] }, { os: ["darwin"] }] }, "true"],
		["none", { none: [{ os: ["linux"] }] }, "true"],
		[
			"all true but none violated",
			{ all: [{ os: ["darwin"] }], none: [{ os: ["darwin"] }] },
			"false",
		],
	] as const)("%s", (_name, predicate, expected) => {
		expect(evaluate(predicate as never, facts)).toBe(expected);
	});
});
