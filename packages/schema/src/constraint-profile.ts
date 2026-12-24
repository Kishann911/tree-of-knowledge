import { z } from "zod";

const ScaleTier = z.enum(["xs", "s", "m", "l"]);
const StageTier = z.enum(["prototype", "production", "regulated"]);
const DeployModel = z.enum(["serverless", "container", "vm", "edge", "client-app"]);
const InstanceModel = z.enum(["single", "multi", "multi-region"]);
const AvailabilityTier = z.enum(["best-effort", "99.9", "99.99+"]);
const ConsistencyTier = z.enum(["eventual-ok", "strong"]);
const LatencyTier = z.enum(["none", "<1s", "<200ms", "<50ms"]);
const CostTier = z.enum(["min-cost", "balanced", "perf-first"]);
const OpsTier = z.enum(["managed-only", "small-team", "platform-team"]);
const ComplianceTag = z.enum(["gdpr", "hipaa", "pci", "soc2", "fedramp"]);

export const ConstraintProfileSchema = z.object({
	cp: z.number().int().default(1),
	stage: StageTier.optional(),
	scale: z
		.object({
			users: ScaleTier.optional(),
			rps: ScaleTier.optional(),
		})
		.optional(),
	data: z
		.object({
			largest_table_rows: ScaleTier.optional(),
		})
		.optional(),
	deploy: z
		.object({
			model: DeployModel.optional(),
			instances: InstanceModel.optional(),
		})
		.optional(),
	availability: z
		.object({
			tier: AvailabilityTier.optional(),
			zero_downtime: z.boolean().optional(),
		})
		.optional(),
	consistency: ConsistencyTier.optional(),
	latency: z
		.object({
			p99: LatencyTier.optional(),
		})
		.optional(),
	compliance: z.array(ComplianceTag).optional(),
	cost: CostTier.optional(),
	ops: OpsTier.optional(),
});

export type ConstraintProfile = z.infer<typeof ConstraintProfileSchema>;
