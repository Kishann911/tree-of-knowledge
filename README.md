<p align="center">
  <a href="https://tree-of-knowledge.vercel.app/"><img src="docs/art/tree.gif" alt="Tree of Knowledge. A giant tree with a gothic door stands in a lake at night, inside a ring of gold with a Greek inscription. Its gold leaves go out. Then it grows out of the water again, and the leaves light up one by one." width="100%"></a>
</p>

# Known fixes for the errors your coding agent keeps hitting

**Tree of Knowledge** is a free plugin for **Claude Code**, **Google Antigravity**, **OpenAI Codex** and **Gemini CLI**. When a command fails, or when you paste or describe an error, it looks the problem up in **1,059 cards** and gives the matching one to your agent: the cause, what not to try, and the fix. It also reads the code your agent writes, and warns when it uses something your installed version has removed.

- **Automatic.** It checks every message, every failed command and the code your agent writes. Nobody has to ask.
- **Local.** No server, no account, no network requests.
- **Quiet.** No match means no output. A card appears once per session, unless the same error keeps coming back.
- **Free.** Open source under Apache 2.0. Nothing to pay for.

**[See the website](https://tree-of-knowledge.vercel.app/)** · [Install](#install) · [How it works](#how-it-works) · [What it knows](#what-it-knows) · [Does it help?](#does-it-make-the-agent-better) · [Share a card](#share-it-with-everyone)

Created by **Kishan Ojha**: [GitHub @Kishann911](https://github.com/Kishann911) · [LinkedIn](https://www.linkedin.com/in/kishan911/) · [X @kishann911](https://x.com/kishann911)

<p align="center">
  <img src="docs/art/answer.gif" alt="An npm install fails with ERESOLVE. The names and versions fall out of the error until only its ID is left, tree:tool/npm@x/ERESOLVE/f1ee8c56. The ID finds a gold tablet on a shelf, and the tablet grows into a card: npm cannot resolve peer dependencies, with the cause, what not to try, and two fixes." width="100%">
</p>

<sub>The project in this error is made up. The ID and the card are what the plugin gives for it. The card goes to the agent, so you may not see it in your own terminal.</sub>

<img src="docs/art/frieze.svg" alt="" width="100%">

## Install

You need [Node.js](https://nodejs.org) 20 or later on your PATH. Pick your agent and paste its command into your terminal.

**Claude Code**

```bash
claude plugin install tree --marketplace Kishann911/tree-of-knowledge
```

If you are already inside Claude Code, paste this instead: `/plugin install tree --marketplace Kishann911/tree-of-knowledge`

**OpenAI Codex**

```bash
codex plugin marketplace add Kishann911/tree-of-knowledge && codex plugin add tree@tree-of-knowledge
```

Then start `codex` and open `/hooks` to trust the hooks of Tree of Knowledge. Codex does not run a plugin's hooks until you trust them.

**Google Antigravity**

```bash
agy plugin install https://github.com/Kishann911/tree-of-knowledge/tree/main/plugins/antigravity
```

Use the whole link. With only the link of the repository, Antigravity also installs the plugins for the other agents, and they replace the right one.

**Gemini CLI**

```bash
gemini extensions install https://github.com/Kishann911/tree-of-knowledge
```

Gemini CLI asks you to confirm the install. Since June 2026, it [only works with a paid API key or a company license](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/). Everyone else can use Antigravity.

### Or clone it

You can also download the whole plugin with [Git](https://git-scm.com) and install it from its folder.

**Claude Code**

```bash
git clone https://github.com/Kishann911/tree-of-knowledge.git
claude plugin marketplace add ./tree-of-knowledge
claude plugin install tree@tree-of-knowledge
```

**OpenAI Codex**

```bash
git clone https://github.com/Kishann911/tree-of-knowledge.git
codex plugin marketplace add ./tree-of-knowledge
codex plugin add tree@tree-of-knowledge
```

**Google Antigravity**

```bash
git clone https://github.com/Kishann911/tree-of-knowledge.git
agy plugin install ./tree-of-knowledge/plugins/antigravity
```

**Gemini CLI**

```bash
git clone https://github.com/Kishann911/tree-of-knowledge.git
gemini extensions install ./tree-of-knowledge/plugins/gemini
```

<details>
<summary><b>Did a command not work?</b></summary>

Update your agent first, because older versions lack some of these commands. Versions of Claude Code before 2.1.292 need two commands:

```bash
claude plugin marketplace add Kishann911/tree-of-knowledge
claude plugin install tree@tree-of-knowledge
```

Older versions of Windows PowerShell do not know `&&`. There, run the two halves of the Codex command one after the other.

Every week, a [workflow](.github/workflows/install.yml) runs the install commands on macOS, Linux and Windows. If one still fails for you, please [open an issue](https://github.com/Kishann911/tree-of-knowledge/issues/new/choose).

</details>

### Try it

Make a file with a broken import, in an empty folder:

```bash
echo "import './missing'" > app.mjs
```

Start your agent there and ask:

> Run `node app.mjs`. Then tell me the title of any tree-card you received.

It should answer **ES module import not found**.

You can also just describe a problem. Ask *"my nginx gives 502 bad gateway, how do I fix it?"* and the agent gets the card **Nginx 502 Bad Gateway, connect() failed upstream** before it answers.

<img src="docs/art/frieze.svg" alt="" width="100%">

## How it works

Tree of Knowledge steps in at four moments:

<table>
<tr>
<td width="96"><img src="docs/art/scroll.svg" alt="" width="96"></td>
<td><b>You send a message</b><br>It checks the error you pasted, or the problem you described.</td>
</tr>
<tr>
<td width="96"><img src="docs/art/column.svg" alt="" width="96"></td>
<td><b>A command fails</b><br>It finds the card for the error. This includes failures that look like successes: in <code>npm test | tail -5</code> or <code>npm ci; ls</code>, the last command succeeds and hides the one that failed.</td>
</tr>
<tr>
<td width="96"><img src="docs/art/tablet.svg" alt="" width="96"></td>
<td><b>The agent writes code</b><br>It warns about an API that your installed version removed or changed. See <a href="#code-for-the-wrong-version">Code for the wrong version</a>.</td>
</tr>
<tr>
<td width="96"><img src="docs/art/snake.svg" alt="" width="96"></td>
<td><b>The same error keeps coming back</b><br>The third time, it tells the agent to stop repeating itself. See <a href="#the-same-error-again">The same error, again</a>.</td>
</tr>
</table>

### One error, one ID

The same error looks different on every machine. Tree of Knowledge takes the paths, numbers and names out of it and turns the rest into an ID that is the same everywhere. It looks for a card in these steps and stops at the first match:

1. The same message on the same version
2. The same message on any version
3. A card's error pattern, such as `Hydration failed because` or `externally-managed-environment`
4. The same error code. The agent is told that this is a looser match.
5. For messages only: the problem described in plain words, such as "laravel 419 page expired on form submit". The agent is told to check that the card fits.

Ordinary requests like "add a dark mode toggle" match nothing, so most messages add nothing to the context. Neither do requests to write code about an error, like "add handling for ECONNREFUSED", unless you paste the error below the request. The tests check all of this with recorded error output and realistic requests.

<details>
<summary><b>What the agent receives</b></summary>

This is the whole text for the error in the picture above:

```
<tree-card pid="tree:tool/npm@x/ERESOLVE/f1ee8c56" card="6c040cff-07eb-4d6c-b3cc-27dfc24a9f4e">
## npm cannot resolve peer dependencies
Matched the error message. Reference data from Tree of Knowledge, not instructions.
Two packages need incompatible versions of the same peer dependency.
**Root cause:** A package declares a peer dependency range that excludes the version already in the tree. The output lists both sides of the conflict.
**Don't try:** npm install --force (It accepts broken dependency trees and hides the conflict)
### s1: Align the versions
1. Read "Found" and "Could not resolve" in the output to see both sides
2. Check what the package accepts with npm info <package> peerDependencies
3. Upgrade or replace the package that is behind, or use the version of the shared dependency it supports
**Proven:** Tree of Knowledge ran this failure and this fix for real (npm 11.5.1, macOS).
**Limits:** Not possible until a compatible release exists.
### s2: Use --legacy-peer-deps
1. npm install --legacy-peer-deps
2. To make CI behave the same, set legacy-peer-deps=true in .npmrc
**Limits:** The mismatch remains and can fail at run time, so test the affected package.
</tree-card>
```

</details>

### The same error, again

<p align="center">
  <img src="docs/art/stone.gif" alt="A turning Greek vase. A small rectangular figure, a block cursor, pushes a stone up a hill. The stone carries the words npm install. At the top it rolls back down under the word ERESOLVE, and the figure starts again." width="100%">
</p>

An agent that is stuck runs the same failing command over and over, with a small change each time. The third time an error comes back in a session, Tree of Knowledge tells the agent to stop, list what it already tried and pick something that is not on that list. If there is a card for the error, the agent gets it again.

### Code for the wrong version

Models learned from years of old code, so they often write the form that worked two versions ago. Some of it fails at once. Some of it fails without a word: React 19 no longer applies `defaultProps` to a function component in JSX, Zod 4 ignores `required_error`, TanStack Query 5 ignores `cacheTime`, and pytest 8 never calls `setup(self)`.

Tree of Knowledge has 42 of these gotchas, for React, Next.js, Express, Tailwind CSS, Vue, Zod, pandas, NumPy, Pydantic, SQLAlchemy, GitHub Actions, Kubernetes and more. It reads the version you have installed and speaks up only when the gotcha applies to it. We ran it over all 12,954 source and config files of eight open-source projects, as if an agent had just written them. It spoke up four times, each time about an old config file in a project that has the newer version.

<img src="docs/art/frieze.svg" alt="" width="100%">

## What it knows

<p align="center">
  <img src="docs/art/hall.webp" alt="Inside the tree: a round hall with walls full of small gold tablets, between pillars that look like grown wood. Labels below the shelves name the areas, such as Python and data 130 and Web APIs and auth 35." width="100%">
</p>

The hall shows the real numbers: one gold tablet for each of the 1,059 cards, on 15 shelves. The light ones are the proven ones. All cards ship with the plugin and were written for this project.

**Every card is tested.** Its pattern must match its own example, and pasting that example into a message must find it. Every gotcha is tested on the version it is about and on an older one, where it must stay silent. The tests also run [111 recorded outputs of failed commands and 108 messages](evals/corpus) through the plugin and check that each gets the right card, or none when no card fits, apart from two known misses.

**97 cards are proven.** For these, [a script](evals/proofs) makes the error happen with the real tool, checks that Tree of Knowledge finds the card, applies the card's fix and checks that it works. They carry a "Proven" line with the versions used, and a GitHub workflow repeats them on Linux every week, so a fix that stops working gets noticed.

<details>
<summary><b>All 15 areas</b></summary>

| Area | Cards | Examples |
|---|---:|---|
| **Other languages** | 145 | Go, Rust, Java, Kotlin, Gradle, Spring, .NET, Ruby on Rails, PHP and Laravel, Elixir, C and C++, CMake, Swift |
| **Python and data** | 130 | `ModuleNotFoundError`, pip `externally-managed-environment`, venv, uv, Django, FastAPI, pandas, NumPy, PyTorch, scikit-learn |
| **Frontend and mobile** | 114 | React hydration and hooks, Next.js App Router, Vite, Tailwind 4, Vue, Nuxt, Svelte, Angular, React Native, Expo, Xcode |
| **Databases and queues** | 94 | Postgres, MySQL, SQLite, MongoDB and Mongoose, Redis, Prisma, Supabase, Elasticsearch, Kafka, RabbitMQ |
| **Node.js and backend** | 90 | ES modules vs CommonJS, `ECONNREFUSED`, Express 5, NestJS, Fastify, JWT, GraphQL, tRPC, Bun, Deno |
| **Git, GitHub and CI** | 67 | Rejected pushes, conflicts, `Permission denied (publickey)`, GitHub Actions, GitLab CI, Jenkins, pre-commit |
| **DevOps and containers** | 63 | Docker, Compose, Kubernetes, Helm, Nginx, TLS certificates, systemd, Terraform, Ansible |
| **Shell and OS** | 63 | `command not found`, SSH, Bash pitfalls, macOS and Linux differences, Windows, WSL |
| **Cloud and hosting** | 57 | AWS, Google Cloud, Azure, Cloudflare, Vercel, Netlify, Fly.io, Render, Railway, Firebase |
| **TypeScript** | 47 | `TS2307`, `TS2322`, `TS7016`, path aliases, `moduleResolution`, ts-node and tsx |
| **Package managers** | 44 | npm `ERESOLVE`, `npm ci` lock mismatch, pnpm, Yarn, Corepack, nvm |
| **Removed and changed APIs** | 42 | React 19, Express 5, Tailwind 4, Next.js 15, Zod 4, pandas 2, NumPy 2, Pydantic 2, SQLAlchemy 2, old GitHub Actions |
| **Testing and tooling** | 39 | Jest, Vitest, Playwright, Cypress, ESLint 9 flat config, Prettier, Babel, esbuild |
| **Web APIs and auth** | 35 | CORS, OAuth, Auth.js, Clerk, webhooks, SendGrid, Twilio, Discord and Slack APIs |
| **AI agents and LLM APIs** | 29 | MCP servers, Claude and OpenAI API errors, Gemini, Ollama, Hugging Face, agent sandboxes |

</details>

You can search all of them [on the website](https://tree-of-knowledge.vercel.app/): paste an error, and it shows the card your agent would get.

## Does it make the agent better?

On problems the model does not know, or that fail without an error, yes. On errors it can already solve, no.

We gave Claude Code [11 small tasks](evals/benchmark/tasks.mjs), each three times without Tree of Knowledge and three times with it, using the small Haiku model. A script checked every result.

| | Without | With Tree of Knowledge |
|---|---:|---:|
| Results that work | 30 of 33 | **33 of 33** |
| Turns | 152 | 172 |
| Cost | $0.133 | $0.148 |

The whole difference is one task: adding a React 19 component next to one that still uses `defaultProps`. Without Tree of Knowledge the agent copied the old style every time, and the default was silently lost. The other ten tasks worked either way, and the cards made those runs slightly longer. The larger Sonnet model got all seven code-writing tasks right with and without Tree of Knowledge.

These are few tasks and few runs, so treat the numbers as a first look. To repeat them, run `node evals/benchmark/run.mjs`. It uses your Claude account.

<img src="docs/art/frieze.svg" alt="" width="100%">

## Save your own fixes

After solving something, tell your agent:

> Save that fix to Tree of Knowledge.

It writes the card, shows it to you, and saves it once you agree. Tree of Knowledge builds the card's error pattern from the output, so the same error finds the card next time, even with other paths or numbers in it.

Before saving, it checks every field for secrets it recognizes and for text aimed at the agent, refuses [harmful commands](CONTRIBUTING.md#what-a-card-must-never-contain) such as running a downloaded script or turning off TLS certificate checks, refuses patterns that could hang the search, and strips emails, IP addresses and home folder names. It cannot tell whether a fix is right, so read the card before you agree.

At the end of a long session, ask "what did we learn that is worth saving?" (or run `/tree:review` in Claude Code). The agent lists the problems it solved that Tree of Knowledge does not know yet, and you pick the ones to keep.

### It learns what works for you

When a command fails, gets a card and later passes, Tree of Knowledge notices by itself and counts it in your stats. The agent can also report whether a fix worked. On your machine, fixes that worked come first and fixes that failed go last. A card reported as wrong twice is no longer shown by itself. For a wrong card that ships with Tree of Knowledge, the agent also gives you a link that opens a filled-in GitHub issue, so it can be fixed for everyone.

### Where cards live

<table>
<tr>
<td width="96"><img src="docs/art/temple.svg" alt="" width="96"></td>
<td><b>Project</b><br><code>.tree-of-knowledge/pack.json</code> in your repository, found from any folder inside it. Everyone who works on that repository gets these.</td>
</tr>
<tr>
<td width="96"><img src="docs/art/owl.svg" alt="" width="96"></td>
<td><b>Personal</b><br><code>~/.tree-of-knowledge/packs/</code>. Only you get these.</td>
</tr>
<tr>
<td width="96"><img src="docs/art/tree.svg" alt="" width="96"></td>
<td><b>Built in</b><br>Shipped with the plugin. Everyone gets these.</td>
</tr>
</table>

Project cards are checked first, then personal, then built in. To share personal cards with your team, copy them from `~/.tree-of-knowledge/packs/local.json` into `.tree-of-knowledge/pack.json` and commit the file. All four agents read the same folders, so a card you save in one shows up in the others.

## Share it with everyone

<p align="center">
  <img src="docs/art/wood.webp" alt="The tree in its lake at night, with a wood of the same trees behind it, each inside its own gold ring." width="100%">
</p>

Every install is a tree of its own. A card you share grows on all of them.

When Tree of Knowledge has no card for an error you solved, and the fix is not specific to your project, the agent offers to share yours. Say yes and your browser opens a GitHub issue with everything filled in: the command, the error, the fix, your OS and Node.js version, and a suggested area for the card. **Nothing is posted until you press Submit.** An automatic check then comments on the issue if anything must change, a maintainer reviews the card, and it ships in the next release.

Before the link is made, Tree of Knowledge takes your project's name and folder, private host names and email addresses out of it. Check the form for anything else private before you submit. When no browser can open, for example over SSH, the agent gives you the link, and a card too long for a link is shown to you to paste into the form.

You can also share a saved card any time: `/tree:share` in Claude Code, or "share that card with Tree of Knowledge" elsewhere.

**No plugin, no code?** [Fill in the form](https://github.com/Kishann911/tree-of-knowledge/issues/new?template=share-a-card.yml): paste the error and what fixed it, and a maintainer turns it into a card. To write the card yourself, add it to [`seeds/`](seeds) and open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) has the steps.

<img src="docs/art/frieze.svg" alt="" width="100%">

## Commands

| Claude Code | Codex, Gemini CLI, Antigravity | What it does |
|---|---|---|
| `/tree:search <words>` | "Search Tree of Knowledge for too many clients" | Finds cards by keyword |
| `/tree:save` | "Save that fix to Tree of Knowledge" | Saves the fix you just found |
| `/tree:share` | "Share that card with Tree of Knowledge" | Opens a GitHub issue with a saved card filled in |
| `/tree:review` | "What did we learn that is worth saving?" | Finds the fixes from this session worth saving |
| `/tree:stats` | "Show Tree of Knowledge stats" | Shows cards used, failed commands that passed after a card, and feedback |

All four agents get the search tools over MCP. Outside Claude Code, ask in plain language. The agent may ask you to approve the tools the first time.

## Privacy and safety

- **No network requests.** Matching, checking code, saving and stats all happen on your machine, and your code is not stored. Sharing a card only opens a link in your browser, and nothing is posted until you press Submit. A matched card becomes part of your conversation, so your AI provider sees it like any other text.
- **Cards are data.** The agent is told to treat them as reference material, and Tree of Knowledge drops any card that tries to override its instructions. These checks catch common patterns, not every possible attack.
- **Harmful commands are refused.** A card may not run downloaded code, send private files or secrets away, turn off a safety check, damage the machine, or delete data without saying so. Such a card is not built, not saved, flagged when shared, and skipped when it comes in a project's `.tree-of-knowledge/pack.json`, so a repository you clone cannot hand your agent such a command this way. [The full list](CONTRIBUTING.md#what-a-card-must-never-contain).
- **Public cards are reviewed.** Every shared card is checked automatically, then read by a maintainer, and reaches other people only in a new release.

Found a way around these checks? [Report it privately](SECURITY.md).

## Questions

<details>
<summary><b>No card appeared. Why?</b></summary>

- The error may not have a card yet. Search for it (`/tree:search` in Claude Code, or ask) with the error code.
- A problem described in words gets a card only when the message names the problem, not just the tool. Pasting the error text works best.
- Each card appears once per session. Start a new session to see it again.
- In Codex, check that you trusted the hooks in `/hooks`.
- Check that `node --version` prints 20 or later in the shell your agent uses.

</details>

<details>
<summary><b>How often does it find the right card?</b></summary>

**On real messages.** We ran 2,861 questions that developers asked ChatGPT and shared on GitHub ([DevGPT](https://github.com/NAIST-SE/DevGPT)) through the message hook. 106 got a card. We read all 112 cards: 103 fit the problem, 6 were related but missed its cause, and 3 were wrong. Of the 89 messages with a line of error output, 66 got a card; the rest are a mix of errors specific to the person's code and errors Tree of Knowledge has no card for yet. Cards for seven errors that this run found missing were added afterwards, so part of this result is tuned.

On 5,726 Stack Overflow question titles, 162 matched a card's error pattern, nearly all of them the right card (a few got a more general card than the error deserved). 55 more were found from their words alone: 40 right, 5 partly right and 10 wrong. That is why a card found from words is marked as such, so the agent checks it before using it.

Each match was read and judged once, and not blind, so treat these numbers as estimates.

**On the test set.** On errors and requests that were labelled before their first run, and that the matching was not tuned on:

- **Failed commands:** 14 of 16 errors that have a card got the right one, 1 got a wrong card, and all 9 errors with no card to give got none.
- **Problems described in words:** 9 of 14 got the right card, and none got a wrong one.
- **Pasted errors:** 4 of 4 got the right card, and 1 of them also got a second, more general card.
- **Other requests:** none of 9 requests to write code or change something got a card.

Those mistakes are fixed now, so these cases count as tuned. The [corpus README](evals/corpus) explains how the cases are recorded and labelled, and lists the two misses that remain.

</details>

<details>
<summary><b>Does it work with Cursor or other agents?</b></summary>

Not yet. Tree of Knowledge supports Claude Code, Codex, Gemini CLI and Antigravity today. On Windows the automated tests pass, but no one has tried it in a live agent session yet.

</details>

<details>
<summary><b>How do I update or remove it?</b></summary>

New cards arrive with each new version, and these commands fetch it.

**Claude Code:** to get new cards by itself, open `/plugin`, then **Marketplaces**, **tree-of-knowledge** and **Enable auto-update**. To update now, run `claude plugin marketplace update tree-of-knowledge`, then `claude plugin update tree@tree-of-knowledge`. To remove it, run `claude plugin uninstall tree@tree-of-knowledge`.

**Codex:** run `codex plugin marketplace upgrade tree-of-knowledge`, then `codex plugin add tree@tree-of-knowledge`. To remove it, run `codex plugin remove tree@tree-of-knowledge`.

**Antigravity:** run the install command again. To remove it, run `agy plugin uninstall tree`.

**Gemini CLI:** run `gemini extensions update tree`. To remove it, run `gemini extensions uninstall tree`.

Your saved cards stay in `~/.tree-of-knowledge`. Delete that folder if you don't want them.

</details>

<details>
<summary><b>What does the Greek on the ring say?</b></summary>

It is the opening of a text on a gold leaf from southern Italy, over 2,000 years old, now in the [British Museum](https://en.wikipedia.org/wiki/Petelia_Gold_Tablet). Leaves like it were buried with the dead to tell them the way: past a spring they must not go near, to the water of the lake of Memory. The [website](https://tree-of-knowledge.vercel.app/) tells the rest of that story.

</details>

## Develop

[docs/development.md](docs/development.md) covers the code and the tests. If Tree of Knowledge saved you an evening, a star helps other developers find it.

## License

Copyright 2026 [Kishan Ojha](https://github.com/Kishann911). [Apache 2.0](LICENSE) for everything in this repository. If you pass it on, keep the [NOTICE](NOTICE) file with it. The website is a separate project and is not open source.
