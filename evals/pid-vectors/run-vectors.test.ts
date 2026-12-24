import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractPid } from "@tree/pid";
import { describe, expect, it } from "vitest";

const __dirname = dirname(fileURLToPath(import.meta.url));
const vectors = JSON.parse(readFileSync(join(__dirname, "vectors.json"), "utf-8"));

describe("PID Eval Vectors", () => {
	for (const vector of vectors.vectors) {
		it(`${vector.id}: ${vector.description}`, async () => {
			const result = await extractPid(
				vector.input.command,
				vector.input.output,
				vector.input.envVersions ?? {},
			);

			expect(result).not.toBeNull();
			expect(result!.ns).toBe(vector.expected.ns);
			expect(result!.name).toBe(vector.expected.name);
			expect(result!.code).toBe(vector.expected.code);
			expect(result!.version).toBe(vector.expected.version);

			if (vector.expected.pid) {
				expect(result!.pid).toBe(vector.expected.pid);
			}
		});
	}
});
