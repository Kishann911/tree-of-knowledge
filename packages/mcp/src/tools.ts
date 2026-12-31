/**
 * Tells the agent's app what a tool may do, so the app can decide when to ask the user first.
 * Written out for each tool, so that programs that only read the source find them too.
 */
interface ToolAnnotations {
	readOnlyHint: boolean;
	destructiveHint: boolean;
	idempotentHint: boolean;
	openWorldHint: boolean;
}

export interface McpTool {
	name: string;
	description: string;
	annotations: ToolAnnotations;
	inputSchema: Record<string, unknown>;
}

export const TOOLS: McpTool[] = [
	{
		name: "kb_search",
		description:
			"Search the Tree of Knowledge for solutions. Pass a PID (error fingerprint) for an exact match, or a few keywords (error code, tool, symptom). Returns matching cards, best first.",
		annotations: {
			readOnlyHint: true,
			destructiveHint: false,
			idempotentHint: true,
			openWorldHint: false,
		},
		inputSchema: {
			type: "object",
			properties: {
				pid: {
					type: "string",
					description: "Exact PID to look up (e.g., tree:db/postgres@16/42P10/52a38050)",
				},
				query: {
					type: "string",
					description: "Keywords to search for",
				},
				limit: {
					type: "number",
					description: "Max results to return (default 3)",
					default: 3,
				},
			},
		},
	},
	{
		name: "kb_lookup",
		description:
			"Look up a specific card by its ID. Returns the full card with all solutions, constraints, and evidence.",
		annotations: {
			readOnlyHint: true,
			destructiveHint: false,
			idempotentHint: true,
			openWorldHint: false,
		},
		inputSchema: {
			type: "object",
			properties: {
				card_id: {
					type: "string",
					description: "The card's unique identifier",
				},
			},
			required: ["card_id"],
		},
	},
	{
		name: "kb_feedback",
		description: "Report whether a card's solution worked or failed. Recorded on this machine.",
		annotations: {
			readOnlyHint: false,
			destructiveHint: false,
			idempotentHint: false,
			openWorldHint: false,
		},
		inputSchema: {
			type: "object",
			properties: {
				card_id: {
					type: "string",
					description: "The card's ID",
				},
				solution_id: {
					type: "string",
					description: "Which solution was tried (e.g., s1)",
				},
				outcome: {
					type: "string",
					enum: ["worked", "failed", "wrong", "partial"],
					description: "Whether the solution worked",
				},
				note: {
					type: "string",
					description: "Brief note about the outcome",
				},
			},
			required: ["card_id", "solution_id", "outcome"],
		},
	},
	{
		name: "kb_contribute",
		description:
			"Save a fix as a card on this machine, after the user agrees. Tree of Knowledge checks every field for secrets and instructions to the agent, removes personal data, and builds the match pattern from error_output. The result says whether Tree of Knowledge already ships a card for this error and, if not, suggests offering to share it.",
		annotations: {
			readOnlyHint: false,
			destructiveHint: false,
			idempotentHint: false,
			openWorldHint: false,
		},
		inputSchema: {
			type: "object",
			properties: {
				card: {
					type: "object",
					description: "The card: title, summary, root_cause, dead_ends, solutions and tags",
				},
				error_output: {
					type: "string",
					description:
						"The original error output, copied exactly. Required for fix cards. Tree of Knowledge keeps a redacted copy as the card's example and matches the same error next time.",
				},
				key_line: {
					type: "string",
					description:
						"Optional: the one line of error_output that names this problem. Tree of Knowledge picks one itself if you leave it out.",
				},
				command: {
					type: "string",
					description: "The command that produced the error",
				},
			},
			required: ["card"],
		},
	},
	{
		name: "kb_share",
		description:
			"Share a card saved on this machine or in this project with every Tree of Knowledge user. Makes a link to Tree of Knowledge's GitHub issue form with the card filled in, and opens it in the user's browser when open is true. Nothing is posted until the user presses Submit. Only call it after the user agrees.",
		annotations: {
			readOnlyHint: false,
			destructiveHint: false,
			idempotentHint: false,
			// It can open GitHub in the user's browser.
			openWorldHint: true,
		},
		inputSchema: {
			type: "object",
			properties: {
				card_id: {
					type: "string",
					description: "The card to share. Defaults to the card saved last on this machine.",
				},
				open: {
					type: "boolean",
					description: "Open the pre-filled issue in the user's browser",
				},
			},
		},
	},
	{
		name: "kb_stats",
		description:
			"Get Tree of Knowledge usage on this machine: cards injected, feedback, top recurring PIDs.",
		annotations: {
			readOnlyHint: true,
			destructiveHint: false,
			idempotentHint: true,
			openWorldHint: false,
		},
		inputSchema: { type: "object", properties: {} },
	},
];
