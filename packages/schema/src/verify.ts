import { z } from "zod";

const ReproFile = z.object({
	path: z.string(),
	content: z.string(),
});

const SandboxConfig = z.object({
	image: z.string(),
	setup: z.array(z.string()).optional(),
});

const ExpectConfig = z.object({
	exit: z.number().optional(),
	stdout_re: z.string().optional(),
	stderr_re: z.string().optional(),
});

export const VerifySchema = z.object({
	cmd: z.string(),
	expect: ExpectConfig.optional(),
	repro: z.array(ReproFile).optional(),
	sandbox: SandboxConfig.optional(),
	timeout_s: z.number().int().positive().default(60),
});

export type Verify = z.infer<typeof VerifySchema>;
