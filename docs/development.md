# Developer guide

For what Tree of Knowledge does and how to install it, see the [README](../README.md). [CONTRIBUTING.md](../CONTRIBUTING.md) explains how to add a card and how to release a version.

## Start

You need Node.js 20 or later and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm build:plugins   # builds everything and writes plugins/*/{README.md,cli,packs,skills}
pnpm test
```

`plugins/*/{README.md,cli,packs,skills}` are generated but must be committed, because plugins are installed straight from git. CI fails when they are out of date. The same goes for `gemini-extension.json`, `hooks` and `skills` at the top of the repository: Gemini CLI uses them when GitHub does not give it the release and it copies the repository instead. Don't name a folder in a plugin `bin`: claude.ai and Cowork [refuse a plugin that has one](https://claude.com/docs/plugins/platform-support).

## Try your changes in an agent

| Tool | Command, from the root of this repository |
|---|---|
| Claude Code | `claude --plugin-dir plugins/claude-code` |
| Codex | `codex plugin marketplace add .`, then `codex plugin add tree@tree-of-knowledge` |
| Gemini CLI | `gemini extensions link ./plugins/gemini` |
| Antigravity | `agy plugin install ./plugins/antigravity`, or copy it to `<project>/.agents/plugins/tree` |

You can also run a hook without an agent. Each one reads the tool's payload on standard input:

```bash
echo '{"session_id":"s","cwd":".","prompt":"Error: listen EADDRINUSE: address already in use :::3000"}' \
  | node plugins/claude-code/cli/tree-of-knowledge.cjs hook prompt claude-code
```

Set `TREE_OF_KNOWLEDGE_HOME` to an empty folder to keep such a run away from your own cards and stats.

## How it works

Each tool sends its own hook payload. `client/src/hooks/payload.ts` turns them into one shape, and the tests in `evals/integration` cover all four. Two details are easy to miss:

- Codex sends the output of a Bash call as a plain string, without the exit code. Tree of Knowledge reads the exit code from the session transcript, which Codex writes before the hook runs.
- Gemini CLI reports the exit code in the tool's output text, and only when it is not zero.

Three hook events do the work:

- `hook prompt` checks a message (`message.ts`).
- `hook failure` checks every shell command, also when it reports success. `hooks/hidden.ts` finds failures that `| tail` or `; ls` hide, and `hooks/loop.ts` counts errors that come back.
- `hook edit` checks the code written to a file against the `gotcha` cards.

A saved card stays on the machine until the user shares it. `kb_share` builds a link to the `share-a-card.yml` issue form, with the form's fields filled in from the URL, and opens it in the browser. Nothing is sent until the user presses Submit. Set `TREE_OF_KNOWLEDGE_BROWSER` to a program to open links with something else, for example in tests. Links stay under 7,000 characters, so a long error example is shortened first.

## The install commands

The README has one block of commands for each way to install. To run every one of them for real, each in an empty home folder:

```bash
node scripts/check-install.mjs
```

`.github/workflows/install.yml` does the same every week on macOS, Linux and Windows, with the newest version of each agent.

## Where things are

| Path | Contents |
|---|---|
| `client` | The program: hooks, lookup, saving (`contribute.ts`, `derive.ts`) and sharing (`share.ts`) |
| `packages/pid` | Turns an error into an ID ([PID-SPEC](../specs/PID-SPEC.md)) |
| `packages/sanitizer` | Checks for secrets, personal data, injected instructions, patterns that could hang the search, and commands a card must not give an agent (`risky.ts`) |
| `packages/predicates` | `applies_if` conditions |
| `packages/schema`, `packages/mcp` | Card schema, MCP server |
| `plugins/claude-code`, `plugins/codex`, `plugins/gemini`, `plugins/antigravity` | The plugins, one per tool. The marketplace files are `.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json` |
| `plugins/skills` | Skills that the build copies into every plugin |
| `seeds` | The cards, in YAML ([format](../seeds/README.md)) |
| `evals` | Tests: ID vectors, cards, all four plugins from end to end, shared cards and the [error corpus](../evals/corpus/README.md) of real failed commands and requests. Also `proofs` (errors and fixes that are run for real) and `benchmark` (tasks with and without Tree of Knowledge) |
| `scripts` | `build-packs.mjs` (checks and packs the cards), `build-plugins.mjs`, `prove-cards.mjs` (runs the proofs), `check-shared-card.mjs` (run on each shared card by a workflow) and `check-install.mjs` (runs the install commands from the README) |
| `docs/art` | The pictures in the README |
| `specs` | The card schema, the ID format and a design for constraints that is not built yet |
