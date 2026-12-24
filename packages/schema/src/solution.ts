import { z } from "zod";
import { SolutionStatus } from "./enums.js";
import { EvidenceSchema } from "./evidence.js";
import { PredicateSchema } from "./predicate.js";
import { VerifySchema } from "./verify.js";

const FitsSchema = z.record(z.string(), z.union([z.array(z.string()), z.string()]));

const DeadEnd = z.object({
	tried: z.string(),
	why: z.string().optional(),
});

export const SolutionSchema = z.object({
	id: z.string().regex(/^s\d+$/),
	title: z.string().max(200),
	status: SolutionStatus.default("active"),
	fits: FitsSchema.default({}),
	requires: PredicateSchema.optional(),
	imposes: z.array(z.string()).default([]),
	limits: z.string().min(1).optional(),
	tradeoffs: z.array(z.string()).default([]),
	steps: z.array(z.string()).min(1),
	patch: z.string().optional(),
	verify: VerifySchema.optional(),
	dead_ends: z.array(DeadEnd).optional(),
	edge_cases: z.array(z.string()).optional(),
	test_vectors: z.array(z.record(z.string(), z.unknown())).optional(),
	complexity: z.string().optional(),
	checklist: z.array(z.string()).optional(),
	reference_impl: z.string().optional(),
	evidence: EvidenceSchema.default({}),
});

export type Solution = z.infer<typeof SolutionSchema>;
