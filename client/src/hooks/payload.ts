import { open } from "node:fs/promises";
import { certainlyPassed, hiddenFailure, withoutFileText } from "./hidden.js";

export type Harness = "claude" | "antigravity" | "codex" | "gemini";

export interface FailurePayload {
	sessionId: string;
	cwd: string;
	command: string;
	output: string;
	exitCode?: number;
	/**
	 * The tool reported success, but the way the command was chained can hide a failure. It is
	 * certain when the command printed its own exit code, and only possible otherwise.
	 */
	hidden?: "certain" | "possible";
	/** The command did not fail at all. */
	passed?: boolean;
}

/** What Claude Code reports for a Bash command that succeeded. */
interface ClaudeBashResponse {
	stdout?: string;
	stderr?: string;
	interrupted?: boolean;
}

/** Gemini CLI's shell tool result. Codex sends the command output as a plain string. */
interface GeminiToolResponse {
	llmContent?: string | { text?: string }[];
	returnDisplay?: unknown;
	error?: { message?: string } | string;
}

interface ClaudeInput {
	session_id?: string;
	hook_event_name?: string;
	cwd?: string;
	tool_input?: {
		command?: string;
		file_path?: string;
		content?: string;
		new_string?: string;
		edits?: { new_string?: string }[];
	};
	error?: string;
	is_interrupt?: boolean;
	stop_hook_active?: boolean;
	prompt?: string;
	// Codex and Gemini CLI use the same base fields as Claude Code, plus these.
	tool_response?: string | (GeminiToolResponse & ClaudeBashResponse);
	tool_use_id?: string;
	transcript_path?: string;
}

interface AntigravityInput {
	conversationId?: string;
	workspacePaths?: string[];
	cwd?: string;
	toolCall?: {
		args?: { CommandLine?: string; Path?: string; Content?: string; Replacement?: string };
	};
	result?: string;
	error?: string;
	continuationActive?: boolean;
	lastUserInput?: string;
}

export type HookInput = ClaudeInput & AntigravityInput;

export function harnessOf(args: string[]): Harness {
	for (const name of ["antigravity", "codex", "gemini"] as const) {
		if (args.includes(name)) return name;
	}
	return "claude";
}

export async function readInput(): Promise<HookInput> {
	const chunks: Buffer[] = [];
	for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
	return JSON.parse(Buffer.concat(chunks).toString("utf-8")) as HookInput;
}

export function sessionIdOf(input: HookInput): string {
	return input.session_id ?? input.conversationId ?? "unknown";
}

const TRANSCRIPT_TAIL_BYTES = 4 * 1024 * 1024;

/**
 * Codex runs PostToolUse after every shell command and leaves the exit code out of the
 * payload, but its session transcript records it, under the same ID, before the hook runs.
 */
export async function codexExitCode(
	transcriptPath: string | undefined,
	toolUseId: string | undefined,
): Promise<number | undefined> {
	if (!transcriptPath || !toolUseId) return undefined;
	let text: string;
	try {
		const file = await open(transcriptPath, "r");
		try {
			const { size } = await file.stat();
			const start = Math.max(0, size - TRANSCRIPT_TAIL_BYTES);
			const buffer = Buffer.alloc(size - start);
			await file.read(buffer, 0, buffer.length, start);
			text = buffer.toString("utf-8");
		} finally {
			await file.close();
		}
	} catch {
		return undefined;
	}
	const needle = `"id":${JSON.stringify(toolUseId)}`;
	const lines = text.split("\n");
	for (let i = lines.length - 1; i >= 0; i--) {
		const line = lines[i];
		if (!line.includes(needle) || !line.includes('"exit_code"')) continue;
		const code = /"exit_code":(-?\d+)/.exec(line);
		if (code) return Number(code[1]);
	}
	return undefined;
}

function geminiOutput(response: GeminiToolResponse | undefined): string {
	const content = response?.llmContent;
	const text = Array.isArray(content)
		? content.map((part) => part.text ?? "").join("\n")
		: (content ?? "");
	return text
		.replace(/^<untrusted_context>\n?/, "")
		.replace(/\n?<\/untrusted_context>$/, "")
		.trim();
}

function errorText(error: GeminiToolResponse["error"]): string {
	if (!error) return "";
	return typeof error === "string" ? error : (error.message ?? "");
}

/** What really happened to a command that reported success, or null when there is no telling. */
async function afterSuccess(
	base: Pick<FailurePayload, "sessionId" | "cwd">,
	command: string,
	output: string,
): Promise<FailurePayload | null> {
	const found = hiddenFailure(command, output);
	if (!found) {
		return certainlyPassed(command, output) ? { ...base, command, output, passed: true } : null;
	}
	if (found.exitCode !== undefined) {
		return { ...base, command, output, exitCode: found.exitCode, hidden: "certain" };
	}
	const printed = await withoutFileText(command, output, base.cwd);
	return printed?.trim() ? { ...base, command, output: printed, hidden: "possible" } : null;
}

export async function parseCommand(
	harness: Harness,
	input: HookInput,
): Promise<FailurePayload | null> {
	const base = {
		sessionId: sessionIdOf(input),
		cwd: input.cwd || input.workspacePaths?.[0] || process.cwd(),
	};

	if (harness === "codex") {
		const command = input.tool_input?.command;
		const response = input.tool_response;
		const output =
			typeof response === "string" ? response : response ? JSON.stringify(response) : "";
		if (!command) return null;
		// Without the exit code there is no telling a failure from output that only mentions an
		// error (for example `cat npm-debug.log`), so stay quiet.
		const exitCode = await codexExitCode(input.transcript_path, input.tool_use_id);
		if (exitCode === undefined) return null;
		if (exitCode === 0) return afterSuccess(base, command, output);
		return output ? { ...base, command, output, exitCode } : null;
	}

	if (harness === "gemini") {
		const command = input.tool_input?.command;
		const response = typeof input.tool_response === "object" ? input.tool_response : undefined;
		const output = [geminiOutput(response), errorText(response?.error)].filter(Boolean).join("\n");
		if (!command) return null;
		// Gemini adds this line only when the command failed.
		const exit = /^Exit Code: (-?\d+)$/m.exec(output);
		const exitCode = exit ? Number(exit[1]) : undefined;
		if (exitCode === undefined && !response?.error) return afterSuccess(base, command, output);
		return { ...base, command, output, exitCode };
	}

	if (harness === "claude" && input.hook_event_name === "PostToolUse") {
		const command = input.tool_input?.command;
		const response = typeof input.tool_response === "object" ? input.tool_response : undefined;
		if (!command || !response || response.interrupted) return null;
		const output = [response.stdout, response.stderr].filter(Boolean).join("\n");
		return afterSuccess(base, command, output);
	}

	const command =
		harness === "claude" ? input.tool_input?.command : input.toolCall?.args?.CommandLine;
	const output =
		harness === "claude"
			? (input.error ?? "")
			: [input.result, input.error].filter(Boolean).join("\n");
	if (!command || !output || input.is_interrupt) return null;

	const exit = /exit(?:ed with)? code:? (\d+)/i.exec(output);
	const exitCode = exit ? Number(exit[1]) : undefined;
	// Antigravity runs this hook after successful commands too.
	if (exitCode === 0 || (harness === "antigravity" && exitCode === undefined && !input.error)) {
		return afterSuccess(base, command, output);
	}

	return { ...base, command, output, exitCode };
}
