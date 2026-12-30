# Tree of Knowledge

Known fixes for the errors your coding agent keeps hitting.

When a command fails, or when you paste or describe an error, this plugin looks the problem up in more than 1,000 cards on your machine. Your agent gets the matching card before it tries again: the cause, what not to try, and the fix. The plugin also warns when the agent writes code that your installed version of a library no longer supports, and when the same error keeps coming back.

## Install

You need [Node.js](https://nodejs.org) 20 or later on your PATH. In Claude Code, type:

```
/plugin install tree --marketplace Kishann911/tree-of-knowledge
```

For Codex, Antigravity and Gemini CLI, the [website](https://tree-of-knowledge.vercel.app/#install) and the [main README](https://github.com/Kishann911/tree-of-knowledge#install) have the command.

## Try it

- **Paste an error.** Ask your agent: "Error: listen EADDRINUSE: address already in use :::3000. What is the title of the tree-card you received?" It should answer **Port already in use**.
- **Describe a problem.** Ask: "My nginx gives 502 bad gateway, how do I fix it?" The agent gets the card **Nginx 502 Bad Gateway, connect() failed upstream** before it answers.
- **Save a fix.** When your agent has solved something tricky, say: "Save the fix you just found to Tree of Knowledge." It shows you the card first and saves it when you agree.

## What it runs

- **Hooks.** They start `cli/tree-of-knowledge.cjs` with Node.js after you send a message, after a shell command, after a file edit, and when the agent stops. No match means no output.
- **A local MCP server.** The same file lets the agent search the cards, save new ones and report which fix worked.
- **Skills.** They tell the agent how to use a card, how to write a new one and how to look back over a session.

## What it stores and sends

It sends nothing. There is no server, no account and no telemetry, and the plugin makes no network requests. A matched card becomes part of your conversation, so your AI provider sees it like any other text.

Cards you save, and notes such as which errors came up and which fixes worked, stay in `~/.tree-of-knowledge` on your machine. If you agree to share a card, the plugin opens a filled-in GitHub issue in your browser, and nothing is posted until you press Submit there.

## If something goes wrong

Run `node cli/tree-of-knowledge.cjs --version` in this folder. If it prints a version but no card ever shows up, check that your agent trusts the plugin's hooks. If you are still stuck, please [open an issue](https://github.com/Kishann911/tree-of-knowledge/issues/new/choose).

## Who made it

Created by **Kishan Ojha**: [GitHub @Kishann911](https://github.com/Kishann911) · [LinkedIn](https://www.linkedin.com/in/kishan911/) · [X @kishann911](https://x.com/kishann911)
