import { z } from "zod";

export const CardKind = z.enum(["fix", "migrate", "recipe", "algo", "pkg", "gotcha"]);
export type CardKind = z.infer<typeof CardKind>;

export const CardStatus = z.enum([
	"candidate",
	"published",
	"private",
	"stale",
	"quarantined",
	"archived",
	"superseded",
]);
export type CardStatus = z.infer<typeof CardStatus>;

export const SolutionStatus = z.enum(["active", "deprecated", "quarantined"]);
export type SolutionStatus = z.infer<typeof SolutionStatus>;

export const OutcomeKind = z.enum([
	"injected",
	"applied",
	"succeeded",
	"failed",
	"wrong",
	"flagged",
]);
export type OutcomeKind = z.infer<typeof OutcomeKind>;

export const CaptureMode = z.enum(["auto", "ask", "off"]);
export type CaptureMode = z.infer<typeof CaptureMode>;

export const CardScope = z.enum(["public", "org"]);
export type CardScope = z.infer<typeof CardScope>;

export const ProvenanceSource = z.enum(["seed", "contrib", "vendor", "synthetic"]);
export type ProvenanceSource = z.infer<typeof ProvenanceSource>;
