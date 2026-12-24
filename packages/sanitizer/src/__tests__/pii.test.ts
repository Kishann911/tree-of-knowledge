import { describe, expect, it } from "vitest";
import { redactPii } from "../index.js";

describe("redactPii", () => {
	it.each([
		["C:\\Users\\alice\\repo\\app.ts", "<HOME>\\repo\\app.ts"],
		['open "C:\\\\Users\\\\John Smith\\\\AppData\\\\npm"', 'open "<HOME>\\\\AppData\\\\npm"'],
		["The folder C:\\Users\\Bob is not writable", "The folder <HOME> is not writable"],
		["/home/alice/app and /Users/bob/x", "<HOME>/app and <HOME>/x"],
	])("removes the user's name from home folders: %s", (text, want) => {
		expect(redactPii(text)).toBe(want);
	});

	it.each([
		[
			"User arn:aws:iam::123456789012:user/alice is not authorized",
			"User arn:aws:iam::<ACCOUNT>:user/<NAME> is not authorized",
		],
		[
			"arn:aws:sts::123456789012:assumed-role/Deploy/ci is not authorized",
			"arn:aws:sts::<ACCOUNT>:assumed-role/<NAME> is not authorized",
		],
		["on resource: arn:aws:s3:::acme-prod/key.txt", "on resource: arn:aws:s3:::<RESOURCE>"],
		[
			"arn:aws:lambda:us-east-1:123456789012:function:acme-billing",
			"arn:aws:lambda:us-east-1:<ACCOUNT>:function:<NAME>",
		],
	])("removes AWS accounts and resource names: %s", (text, want) => {
		expect(redactPii(text)).toBe(want);
	});

	it("removes hosts on private suffixes, but not file names that end the same way", () => {
		expect(redactPii("Could not resolve host: db.internal.acme.corp")).toBe(
			"Could not resolve host: <HOST>",
		);
		expect(redactPii("connect to host build-01.acme.local port 22")).toBe(
			"connect to host <HOST> port 22",
		);
		const files = "Loaded .env.local and settings.local.json, see docker-compose.local.yml";
		expect(redactPii(files)).toBe(files);
	});

	it("removes phone numbers, SSNs and card numbers that stand alone", () => {
		expect(redactPii("call +15551234567 or (555) 123-4567")).toBe("call <PHONE> or <PHONE>");
		expect(redactPii("ssn 123-45-6789")).toBe("ssn <SSN>");
		expect(redactPii("card 4111 1111 1111 1111")).toBe("card <CC>");
	});

	it("leaves IDs, hashes, timestamps and versions in error output alone", () => {
		const text =
			"at 1734912345678 commit 3f2a9c1234567890abcd request 1234567890 trace 4111111111111112 node v20.11.1 port 0.0.0.0:3000";
		expect(redactPii(text)).toBe(text);
	});
});
