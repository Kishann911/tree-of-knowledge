import { z } from "zod";

export const FingerprintSchema = z.object({
	pid: z.string().regex(/^tree:[a-z]+\/[a-z0-9._-]+/),
	family: z.string().optional(),
	ns: z.string(),
	name: z.string(),
	version: z.string(),
	code: z.string(),
	sig: z.string().regex(/^[0-9a-f]{8}$/),
	template: z.string(),
	frames: z.array(z.string()).default([]),
	normalizer: z.string().default("norm1"),
});

export type Fingerprint = z.infer<typeof FingerprintSchema>;
