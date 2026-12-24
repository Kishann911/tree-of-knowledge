import { z } from "zod";
import { CardKind, CardStatus } from "./enums.js";
import { PredicateSchema } from "./predicate.js";
import { ProvenanceSchema } from "./provenance.js";
import { SolutionSchema } from "./solution.js";

const DeadEnd = z.object({
	tried: z.string(),
	why: z.string().optional(),
});

/**
 * Regexes (case-insensitive) tested against error output and user prompts. They let a card
 * match errors that have no stable code. `commands`, if set, limits matching on a failed
 * command to commands that match one of these regexes.
 */
export const MatchSchema = z.object({
	patterns: z.array(z.string().min(3)).min(1),
	commands: z.array(z.string()).optional(),
	/** Broad cards (for example "X is not a function") lose to any other matching card. */
	fallback: z.boolean().optional(),
});

/**
 * For a gotcha: code that looks right but is wrong for the installed version, such as an API that
 * was removed. Checked against what an agent writes to a file, so it is case-sensitive.
 */
export const CodeSchema = z.object({
	patterns: z.array(z.string().min(3)).min(1),
	/** Regexes for the file's path. */
	files: z.array(z.string().min(2)).min(1),
});

const SourceRef = z.object({
	kind: z.enum(["issue", "pr", "changelog", "docs", "osv", "synthetic", "session"]),
	url: z.string().url().optional(),
	license: z.string().optional(),
});

export const CardSchema = z.object({
	id: z.string().uuid(),
	pid: z.string().optional(),
	family: z.string().optional(),
	kind: CardKind,
	status: CardStatus.default("candidate"),
	scope: z.enum(["public", "org"]).default("public"),
	org_id: z.string().uuid().optional(),
	title: z.string().max(100),
	summary: z.string().max(500),
	template: z.string().optional(),
	match: MatchSchema.optional(),
	code: CodeSchema.optional(),
	/** Real error output, or code for a gotcha, that this card must match. CI checks every example. */
	examples: z.array(z.string()).optional(),
	/** For a card saved from a session: the command that failed, with personal data removed. */
	command: z.string().optional(),
	applies_if: PredicateSchema,
	root_cause: z.string().optional(),
	dead_ends: z.array(DeadEnd).optional(),
	solutions: z.array(SolutionSchema).min(1),
	tags: z.array(z.string()).optional(),
	refs: z.array(SourceRef).optional(),
	provenance: ProvenanceSchema,
	version: z.number().int().positive().default(1),
	supersedes: z.string().uuid().optional(),
	license: z.string().optional(),
	created_at: z.string().datetime().optional(),
	updated_at: z.string().datetime().optional(),
});

export type Card = z.infer<typeof CardSchema>;

/**
 * Cards from packs that people write by hand (.tree-of-knowledge/pack.json, ~/.tree-of-knowledge/packs). The ID can be any
 * text, and fields that the save tool fills in have defaults. Everything else is checked as for
 * any card, so a malformed card can be skipped instead of breaking the lookup.
 */
export const LocalCardSchema = CardSchema.extend({
	id: z.string().min(1),
	kind: CardKind.default("fix"),
	summary: z.string().max(500).default(""),
	applies_if: PredicateSchema.default({}),
	provenance: ProvenanceSchema.default({ source: "contrib", sig: "unsigned" }),
});
