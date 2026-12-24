import { VERSION } from "../version.js";
import { handleSearch } from "./search.js";
import { handleStats } from "./stats.js";

export async function handleCommand(command: string, args: string[]): Promise<void> {
	switch (command) {
		case "search":
			await handleSearch(args);
			break;

		case "stats":
			await handleStats();
			break;

		case "version":
			console.log(`tree-of-knowledge ${VERSION}`);
			break;

		default:
			console.error(`Unknown command: ${command}`);
			process.exit(1);
	}
}
