import { createInterface } from "node:readline";
import { TOOLS } from "./tools.js";

const PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

interface McpRequest {
	jsonrpc: "2.0";
	id: number | string;
	method: string;
	params?: Record<string, unknown>;
}

interface McpResponse {
	jsonrpc: "2.0";
	id: number | string | null;
	result?: unknown;
	error?: { code: number; message: string };
}

export type McpHandler = (params: Record<string, unknown>) => Promise<unknown>;

const isObject = (v: unknown): v is Record<string, unknown> =>
	typeof v === "object" && v !== null && !Array.isArray(v);

function reply(response: McpResponse): void {
	process.stdout.write(`${JSON.stringify(response)}\n`);
}

export interface McpServerOptions {
	handlers: Record<string, McpHandler>;
	serverInfo?: { name: string; version: string };
}

export function createMcpServer(options: McpServerOptions) {
	const { handlers, serverInfo = { name: "tree-of-knowledge", version: "0.0.1" } } = options;

	async function handleRequest(request: McpRequest): Promise<McpResponse> {
		const { id, method } = request;
		const params = isObject(request.params) ? request.params : {};

		if (method === "initialize") {
			return {
				jsonrpc: "2.0",
				id,
				result: {
					protocolVersion: PROTOCOL_VERSIONS.includes(params.protocolVersion as string)
						? params.protocolVersion
						: PROTOCOL_VERSIONS[0],
					capabilities: { tools: {} },
					serverInfo,
				},
			};
		}

		if (method === "ping") {
			return { jsonrpc: "2.0", id, result: {} };
		}

		if (method === "tools/list") {
			return {
				jsonrpc: "2.0",
				id,
				result: { tools: TOOLS },
			};
		}

		if (method === "tools/call") {
			const toolName = params.name as string;
			const args = isObject(params.arguments) ? params.arguments : {};

			const handler = handlers[toolName];
			if (!handler) {
				return {
					jsonrpc: "2.0",
					id,
					error: { code: -32601, message: `Unknown tool: ${toolName}` },
				};
			}

			try {
				const result = await handler(args);
				return {
					jsonrpc: "2.0",
					id,
					result: {
						content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
					},
				};
			} catch (err) {
				const message = err instanceof Error ? err.message : String(err);
				return {
					jsonrpc: "2.0",
					id,
					result: {
						content: [{ type: "text", text: `Error: ${message}` }],
						isError: true,
					},
				};
			}
		}

		return {
			jsonrpc: "2.0",
			id,
			error: { code: -32601, message: `Unknown method: ${method}` },
		};
	}

	async function serveStdio(): Promise<void> {
		// MCP stdio is one JSON message per line, unlike LSP's Content-Length framing.
		for await (const line of createInterface({ input: process.stdin })) {
			if (!line.trim()) continue;
			let message: unknown;
			try {
				message = JSON.parse(line);
			} catch {
				reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
				continue;
			}
			// Valid JSON that is not a request object (null, a number, a batch) must not stop the server.
			if (!isObject(message) || typeof message.method !== "string") {
				reply({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } });
				continue;
			}
			const request = message as unknown as McpRequest;
			// Notifications have no ID and get no answer.
			if (request.id === undefined) continue;
			try {
				reply(await handleRequest(request));
			} catch (err) {
				const text = err instanceof Error ? err.message : String(err);
				reply({ jsonrpc: "2.0", id: request.id, error: { code: -32603, message: text } });
			}
		}
	}

	return { handleRequest, serveStdio };
}
