#!/usr/bin/env node

import { handleCommand } from "./commands/router.js";
import { handleHook } from "./hooks/router.js";
import { serveMcp } from "./mcp.js";
import { VERSION } from "./version.js";

const args = process.argv.slice(2);
const command = args[0];

async function main(): Promise<void> {
	switch (command) {
		case "hook":
			await handleHook(args.slice(1));
			break;

		case "mcp":
			if (args[1] === "serve") {
				await serveMcp();
			} else {
				console.error("Usage: tree-of-knowledge mcp serve");
				process.exit(1);
			}
			break;

		case "search":
		case "stats":
		case "version":
			await handleCommand(command, args.slice(1));
			break;

		case "--help":
		case "-h":
		case undefined:
			printHelp();
			break;

		case "--version":
		case "-v":
			console.log(`tree-of-knowledge ${VERSION}`);
			break;

		default:
			console.error(`Unknown command: ${command}`);
			printHelp();
			process.exit(1);
	}
}

function printHelp(): void {
	console.log(`Tree of Knowledge

Usage:
  tree-of-knowledge hook <event>       Handle a harness hook event
  tree-of-knowledge mcp serve          Start the MCP server (stdio)
  tree-of-knowledge search <query>     Search the knowledge base
  tree-of-knowledge stats              Show usage statistics
  tree-of-knowledge version            Show version info

Options:
  -h, --help             Show this help
  -v, --version          Show version`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
