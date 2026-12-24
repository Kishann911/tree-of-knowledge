// Checks a card shared through the "Share a card" issue form before a maintainer reads it.
// The workflow passes the issue body in ISSUE_BODY and posts the report this prints as a comment.
// It only reads text: nothing from the issue is run.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import {
	destroysUnwarned,
	detectPii,
	lintPattern,
	riskyCard,
	riskyStep,
	runsDownload,
	scanFields,
} from "../packages/sanitizer/dist/index.js";

const FIELDS = {
	"Command that failed": "command",
	"Error output": "error",
	"What fixed it": "fix",
	Versions: "versions",
	Area: "area",
	"Card (optional)": "card",
};

/** The issue form's answers, keyed by field. GitHub writes each as "### Label" and the answer. */
export function readIssue(body) {
	const answers = {};
	const parts = String(body ?? "")
		.replace(/\r\n/g, "\n")
		.split(/^### /m);
	for (const part of parts.slice(1)) {
		const nl = part.indexOf("\n");
		const label = (nl < 0 ? part : part.slice(0, nl)).trim();
		const key = FIELDS[label];
		if (!key) continue;
		let text = nl < 0 ? "" : part.slice(nl + 1).trim();
		const fenced = text.match(/^```[\w-]*\n([\s\S]*?)\n?```$/);
		if (fenced) text = fenced[1];
		answers[key] = text === "_No response_" ? "" : text;
	}
	return answers;
}

/** The report on a shared card: problems that block it, and notes for the reviewer. */
export function checkSharedCard(body) {
	const answers = readIssue(body);
	const problems = [];
	const notes = [];

	for (const [key, label] of [
		["command", "the command that failed"],
		["error", "the error output"],
		["fix", "what fixed it"],
	]) {
		if (!answers[key]?.trim()) problems.push(`It is missing ${label}.`);
	}

	const { secrets, injection } = scanFields(answers);
	for (const s of secrets) problems.push(`It contains what looks like a secret (${s.type}).`);
	for (const i of injection) {
		problems.push(`It contains text that reads as instructions to an AI agent: "${i.text}".`);
	}

	// Anything an agent would read, and each line of the fix as a step.
	const shown = [answers.command, answers.fix, answers.versions, answers.area, answers.card];
	for (const text of shown) {
		const reason = text ? runsDownload(text) : null;
		if (reason) problems.push(`It has a command that ${reason}.`);
	}
	const fix = answers.fix ?? "";
	for (const line of fix.split("\n")) {
		// A "doesn't help" line names what not to do; it is still checked for downloads above.
		if (/^\W*(?:doesn't help|don't try|does not help|do not try)\b/i.test(line)) continue;
		const reason = riskyStep(line) ?? destroysUnwarned(line, fix);
		if (reason) problems.push(`A fix step has a command that ${reason}: \`${line.trim()}\``);
	}

	if (answers.card?.trim()) checkCardYaml(answers.card, problems, notes);
	else notes.push("No card was filled in, so a maintainer will write one from the fields.");

	const pii = new Set();
	for (const text of Object.values(answers)) for (const m of detectPii(text)) pii.add(m.type);
	if (pii.size > 0) {
		notes.push(
			`It may contain personal data (${[...pii].join(", ").toLowerCase()}). Check before adding the card.`,
		);
	}

	return { ok: problems.length === 0, problems: [...new Set(problems)], notes };
}

function checkCardYaml(text, problems, notes) {
	let parsed;
	try {
		parsed = parse(text);
	} catch (e) {
		problems.push(`The card is not valid YAML: ${String(e.message).split("\n")[0]}`);
		return;
	}
	const cards = Array.isArray(parsed)
		? parsed
		: Array.isArray(parsed?.cards)
			? parsed.cards
			: [parsed];
	if (cards.length !== 1 || !cards[0] || typeof cards[0] !== "object") {
		problems.push("The card field should hold exactly one card.");
		return;
	}
	const card = cards[0];
	if (typeof card.title !== "string" || !card.title.trim()) problems.push("The card has no title.");
	const fixes = Array.isArray(card.fixes) ? card.fixes : [];
	if (fixes.length === 0 || fixes.some((f) => !Array.isArray(f?.steps) || f.steps.length === 0)) {
		problems.push("Each of the card's fixes needs steps.");
	}
	const risky = riskyCard(card);
	if (risky) problems.push(`The card has a command that ${risky}.`);
	const { secrets, injection } = scanFields(card);
	if (secrets.length > 0)
		problems.push(`The card contains what looks like a secret (${secrets[0].type}).`);
	if (injection.length > 0)
		problems.push("The card contains text that reads as instructions to an AI agent.");

	const patterns = (Array.isArray(card.match) ? card.match : []).filter(
		(p) => typeof p === "string",
	);
	if (patterns.length === 0) notes.push("The card has no error pattern yet.");
	const regexes = [];
	for (const p of patterns) {
		const lint = lintPattern(p);
		if (!lint.ok) problems.push(`The pattern \`${p}\` is not allowed: ${lint.issues.join(", ")}.`);
		else regexes.push(new RegExp(p, "im"));
	}
	// Sharing replaces private values with placeholders; put back ordinary ones to test the patterns.
	const example = (typeof card.example === "string" ? card.example : "").replace(
		/<(EMAIL|NAME|PHONE|HOME|ACCOUNT|T|SSN|RESOURCE|IP|HOST|CC|P|U|URL|name|host|owner|repo)>/g,
		(_, k) => STAND_INS[k],
	);
	if (example && regexes.length > 0 && !regexes.some((r) => r.test(example))) {
		// A link's path is cut to "…" when shared, so such an example cannot be checked here.
		if (example.includes("…")) {
			notes.push("The example was shortened for privacy. Check the pattern against a full one.");
		} else problems.push("None of the card's patterns matches its example.");
	}
}

const STAND_INS = {
	EMAIL: "dev@example.com",
	NAME: "app",
	PHONE: "555-0100",
	HOME: "/home/dev",
	ACCOUNT: "123456789012",
	T: "2024-01-01T00:00:00Z",
	SSN: "000-00-0000",
	RESOURCE: "app",
	IP: "203.0.113.7",
	HOST: "host.example.com",
	CC: "4111111111111111",
	P: "/home/dev/app/index.js",
	U: "123e4567-e89b-12d3-a456-426614174000",
	URL: "https://example.com/app",
	name: "app",
	host: "host.example.com",
	owner: "owner",
	repo: "repo",
};

export function report({ ok, problems, notes }) {
	const lines = ["<!-- tree-card-check -->", "### Automatic card check", ""];
	if (ok) {
		lines.push("✅ **No problems found.** A maintainer still reviews every card before it ships.");
	} else {
		lines.push(
			"❌ **This card can't be added as it is.** Edit the issue to fix these, and the check runs again:",
			"",
			...problems.map((p) => `- ${p}`),
		);
	}
	if (notes.length > 0)
		lines.push("", "Notes for the reviewer:", "", ...notes.map((n) => `- ${n}`));
	lines.push(
		"",
		"<sub>Tree of Knowledge cards are shown to other people's AI agents, so they must never run downloaded scripts, send files away, turn off safety checks, damage the machine or delete data without saying so.</sub>",
	);
	return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const result = checkSharedCard(process.env.ISSUE_BODY ?? "");
	const out = process.argv[2];
	const json = JSON.stringify({ ok: result.ok, comment: report(result) });
	if (out) writeFileSync(out, json);
	else console.log(json);
}
