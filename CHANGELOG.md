# Changelog

All notable changes are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## Unreleased

- The README, the plugins and a new `NOTICE` file say who made Tree of Knowledge.
- One line now installs the plugin in Codex too.
- Gemini CLI can now install the plugin when GitHub does not give it the release.
- The six tools now say whether they only read or also save something, so your agent can ask you at the right time.
- Saving a card no longer replaces your earlier cards when their file cannot be read for a moment.

## 0.2.0

The first public release.

- **Plugins for four agents:** Claude Code, Google Antigravity, OpenAI Codex and Gemini CLI. All four share the same cards, saved fixes and search tools (over MCP).
- **1,059 cards** in 15 areas, each with the cause, what not to try, the fixes and their limits. Every card is tested against its own example.
- **Cards for failed commands.** Tree of Knowledge turns the error into an ID that is the same on every machine and looks up its card. It also finds failures that a command hides, as in `npm test | tail -5` or `npm ci; ls`.
- **Cards for messages.** Paste an error or describe a problem, and the matching card is added before the agent starts.
- **42 gotchas.** Tree of Knowledge checks the code an agent writes and warns when it uses something that the installed version removed or changed, such as `ReactDOM.render` with React 19 or `df.append` with pandas 2. It says nothing when the version is unknown.
- **Loop warnings.** When the same error comes back a third time in a session, the agent is told to stop repeating itself and try another cause.
- **97 proven cards.** `scripts/prove-cards.mjs` makes the error happen with the real tool and checks that the card is found and its fix works. A workflow repeats the proofs every week.
- **Your own cards.** Ask your agent to save a fix, for yourself or for everyone on a project. `/tree:review` looks back over a session for fixes worth saving.
- **Sharing.** The agent can open a filled-in GitHub issue with a saved card. Nothing is posted until you press Submit, and an automatic check comments on what needs to change.
- **Feedback.** On your machine, fixes that worked come first, fixes that failed go last, and a card reported as wrong twice is no longer shown by itself.
- **Safety checks.** A card is refused if it runs downloaded code, sends private files or secrets away, turns off a safety check, damages the machine or deletes data without saying so. The same goes for secrets, instructions aimed at the agent and patterns that could hang the search. The checks run when cards are built, saved, shared and loaded. [CONTRIBUTING.md](https://github.com/Kishann911/tree-of-knowledge/blob/main/CONTRIBUTING.md#what-a-card-must-never-contain) lists the rules.
- **A website** that tells the story of the tree, searches all cards in your browser and has the install command for your agent.
- **A benchmark** (`evals/benchmark`) that gives Claude Code the same tasks with and without Tree of Knowledge and checks the results with scripts.
