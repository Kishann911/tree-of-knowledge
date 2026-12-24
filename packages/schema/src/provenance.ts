import { z } from "zod";
import { ProvenanceSource } from "./enums.js";

export const ProvenanceSchema = z.object({
	source: ProvenanceSource,
	install_hash: z.string().optional(),
	org_hash: z.string().optional(),
	harness: z.string().optional(),
	model: z.string().optional(),
	writer_version: z.string().optional(),
	sig: z.string(),
});

export type Provenance = z.infer<typeof ProvenanceSchema>;
