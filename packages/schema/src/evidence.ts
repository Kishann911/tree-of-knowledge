import { z } from "zod";

const SandboxResult = z.object({
	env: z.string(),
	ok: z.boolean(),
});

const ProfileBucketOutcome = z.object({
	ok: z.number().int().min(0),
	fail: z.number().int().min(0),
});

const Publisher = z
	.object({
		vendor: z.string(),
		verified: z.boolean(),
	})
	.nullable();

export const EvidenceSchema = z.object({
	sandbox: z.array(SandboxResult).optional(),
	by_profile: z.record(z.string(), ProfileBucketOutcome).optional(),
	confirmations: z.number().int().min(0).default(0),
	publisher: Publisher.default(null),
});

export type Evidence = z.infer<typeof EvidenceSchema>;
