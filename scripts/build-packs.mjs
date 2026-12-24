#!/usr/bin/env node
// Builds the card packs shipped with the plugins.
//
// Seeds are YAML files in seeds/ (short form, see seeds/README.md) or JSON files with full
// cards. Every card is validated, checked for unsafe text, and written to
// dist/packs/<namespace>.json with a manifest.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import {
	lintPattern,
	lintVerifyCmd,
	riskyCard,
	scanFields,
} from "../packages/sanitizer/dist/index.js";
import { CardSchema } from "../packages/schema/dist/index.js";
import { uuidFromSlug } from "./card-id.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const seedsDir = join(root, "seeds");
const outDir = join(root, "dist", "packs");

// What scripts/prove-cards.mjs recorded: by slug, the fix it ran and where.
const proofs = JSON.parse(readFileSync(join(root, "evals/proofs/results.json"), "utf-8"));
const proofsUsed = new Set();

const list = (v) => (v === undefined ? undefined : Array.isArray(v) ? v : [v]);

// YAML turns words like null, true or 404 into other types; cards only hold text.
function text(v, where) {
	if (v === null || typeof v !== "object") return String(v);
	throw new Error(
		`${where}: expected text but got ${JSON.stringify(v)} (quote text that contains ": ")`,
	);
}

/** Short YAML form → full card. */
function expand(c, file) {
	const where = `${file}: ${c.slug ?? c.title}`;
	if (!c.slug) throw new Error(`${where}: missing slug`);
	if (!c.fixes?.length) throw new Error(`${where}: needs at least one fix`);
	const examples = list(c.example ?? c.examples);
	if (!examples?.length) throw new Error(`${where}: needs an example of the real error output`);
	const match = Array.isArray(c.match) ? { patterns: c.match } : c.match;
	if (match && c.fallback) match.fallback = true;
	const gotcha = c.kind === "gotcha";
	if (gotcha) checkGotcha(c, examples, where);
	else if (!match && !c.family) throw new Error(`${where}: needs match patterns or a family`);
	const proof = proofs[c.slug];
	if (proof) {
		proofsUsed.add(c.slug);
		if (!c.fixes[proof.fix - 1]) throw new Error(`${where}: the proof names fix ${proof.fix}`);
	}
	return {
		id: c.id ?? uuidFromSlug(c.slug),
		...(c.family ? { family: c.family } : {}),
		kind: c.kind ?? "fix",
		status: "published",
		title: c.title,
		summary: c.summary,
		...(match ? { match } : {}),
		...(gotcha ? { code: { patterns: list(c.code), files: list(c.files) } } : {}),
		examples: examples.map((e) => text(e, `${where} example`).trim()),
		applies_if: c.applies_if ?? {},
		...(c.cause ? { root_cause: c.cause } : {}),
		...(c.avoid
			? {
					dead_ends: list(c.avoid).map((d) =>
						typeof d === "string" ? { tried: d } : { tried: d.tried, why: d.why },
					),
				}
			: {}),
		solutions: c.fixes.map((f, i) => ({
			id: `s${i + 1}`,
			title: f.title,
			...(f.limits ? { limits: f.limits } : {}),
			steps: list(f.steps).map((step) => text(step, `${where} step`)),
			...(f.verify ? { verify: { cmd: f.verify } } : {}),
			...(proof?.fix === i + 1 ? { evidence: { sandbox: [{ env: proof.env, ok: true }] } } : {}),
		})),
		tags: (list(c.tags) ?? []).map((t) => text(t, `${where} tag`)),
		...(c.refs ? { refs: list(c.refs).map((url) => ({ kind: "docs", url })) } : {}),
		provenance: { source: "seed", sig: "unsigned" },
	};
}

/**
 * A gotcha is checked against code as it is written, so it must match its example of the old way,
 * and must not match the corrected code.
 */
function checkGotcha(c, examples, where) {
	if (!c.code || !c.files || !c.ok) throw new Error(`${where}: a gotcha needs code, files and ok`);
	const hit = (t) => list(c.code).some((p) => new RegExp(p, "m").test(t));
	for (const e of examples) {
		if (!hit(e)) throw new Error(`${where}: no code pattern matches the example: ${e}`);
	}
	for (const e of list(c.ok)) {
		if (hit(e)) throw new Error(`${where}: a code pattern also matches the corrected code: ${e}`);
	}
}

function readSeeds() {
	const byNamespace = new Map();
	for (const file of readdirSync(seedsDir).sort()) {
		let namespace;
		let area;
		let cards;
		if (file.endsWith(".yaml")) {
			const doc = parse(readFileSync(join(seedsDir, file), "utf-8"));
			({ namespace, area } = doc);
			cards = (doc.cards ?? []).map((c) => expand(c, file));
		} else if (file.endsWith(".json")) {
			({ namespace, area, cards } = JSON.parse(readFileSync(join(seedsDir, file), "utf-8")));
		} else continue;
		if (!namespace) throw new Error(`${file}: missing namespace`);
		// The area files the pack in the README chart and tells people sharing a card where it goes.
		if (!area) throw new Error(`${file}: missing area`);
		const pack = byNamespace.get(namespace) ?? { seed: file, area, entries: [] };
		for (const card of cards) pack.entries.push({ card, file });
		byNamespace.set(namespace, pack);
	}
	return byNamespace;
}

rmSync(outDir, { recursive: true, force: true });
const packs = [];
const ids = new Map();
let total = 0;

for (const [namespace, { seed, area, entries }] of [...readSeeds()].sort()) {
	const cards = [];
	for (const { card, file } of entries) {
		const where = `${file}: "${card.title}"`;
		const parsed = CardSchema.safeParse(card);
		if (!parsed.success) throw new Error(`${where} is invalid: ${parsed.error}`);
		if (ids.has(card.id)) throw new Error(`${where}: duplicate ID, also in ${ids.get(card.id)}`);
		ids.set(card.id, file);
		const { code } = card;
		for (const p of [
			...(card.match?.patterns ?? []),
			...(code?.patterns ?? []),
			...(code?.files ?? []),
		]) {
			// Invalid, or shaped so that it could hang the hook that runs it on error output.
			const lint = lintPattern(p);
			if (!lint.ok) throw new Error(`${where}: bad pattern ${p}: ${lint.issues.join(", ")}`);
		}
		// Every field on its own text: in JSON, a quoted value hides behind escaped quotes.
		const { secrets, injection } = scanFields(card);
		if (injection.length > 0) {
			throw new Error(`${where}: contains text that reads as instructions to the agent`);
		}
		if (secrets.length > 0) {
			throw new Error(`${where}: contains what looks like a secret (${secrets[0].type})`);
		}
		// Agents may follow a card's steps.
		const risky = riskyCard(card);
		if (risky) throw new Error(`${where}: has a command that ${risky}`);
		for (const s of card.solutions) {
			if (s.verify && !lintVerifyCmd(s.verify.cmd).ok) {
				throw new Error(`${where}: unsafe verify command ${s.verify.cmd}`);
			}
		}
		cards.push(card);
	}

	const body = `${JSON.stringify({ version: 1, namespace, seed, area, cards })}\n`;
	const outPath = join(outDir, `${namespace}.json`);
	mkdirSync(dirname(outPath), { recursive: true });
	writeFileSync(outPath, body);
	packs.push({
		namespace,
		path: `${namespace}.json`,
		card_count: cards.length,
		checksum: `sha256:${createHash("sha256").update(body).digest("hex")}`,
	});
	total += cards.length;
}

const unknown = Object.keys(proofs).filter((slug) => !proofsUsed.has(slug));
if (unknown.length > 0)
	throw new Error(`Proofs for cards that do not exist: ${unknown.join(", ")}`);

writeFileSync(join(outDir, "manifest.json"), `${JSON.stringify({ version: 1, packs }, null, 2)}\n`);
console.log(`Built ${packs.length} packs, ${total} cards`);
