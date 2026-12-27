import { realpathSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

export function treeHome(): string {
	return process.env.TREE_OF_KNOWLEDGE_HOME ?? join(homedir(), ".tree-of-knowledge");
}

export function userPacksDir(): string {
	return join(treeHome(), "packs");
}

/** Packs ship next to the CLI: <plugin>/cli/tree-of-knowledge.cjs and <plugin>/packs. */
export function bundledPacksDir(): string {
	return (
		process.env.TREE_OF_KNOWLEDGE_PACKS ??
		join(dirname(realpathSync(process.argv[1])), "..", "packs")
	);
}
