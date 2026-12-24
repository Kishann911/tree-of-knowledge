import { deleteSession } from "../store/index.js";
import { handleEdit } from "./edit.js";
import { handleFailure } from "./failure.js";
import { harnessOf, readInput, sessionIdOf } from "./payload.js";
import { handlePrompt } from "./prompt.js";
import { handleStop } from "./stop.js";

export async function handleHook(args: string[]): Promise<void> {
	const [event] = args;
	const harness = harnessOf(args);

	try {
		const input = await readInput();
		let output: object = {};
		if (event === "failure") output = await handleFailure(harness, input);
		else if (event === "edit") output = await handleEdit(harness, input);
		else if (event === "prompt") output = await handlePrompt(harness, input);
		else if (event === "stop") output = await handleStop(harness, input);
		else if (event === "end") await deleteSession(sessionIdOf(input));
		else throw new Error(`Unknown hook event: ${event}`);
		process.stdout.write(JSON.stringify(output));
	} catch (err) {
		// A Tree of Knowledge fault must never disturb the user's session, so report it and exit 0.
		console.error(`[tree-of-knowledge] ${err instanceof Error ? err.message : err}`);
		process.stdout.write("{}");
	}
}
