# Security policy

Tree of Knowledge puts card text into AI agents' context, so a bad card is a security problem, not just a wrong answer.

## Report a problem privately

Use **[Report a vulnerability](https://github.com/Kishann911/tree-of-knowledge/security/advisories/new)** on GitHub. Please do not open a public issue for:

- a card that tells agents to do something harmful (run unknown scripts, send data somewhere, delete files, turn off checks)
- a way to get such a card past review or past Tree of Knowledge's checks
- a secret or personal data that ended up in a card
- a bug in the plugin that runs code or reads files it should not

You will get a reply within 7 days. Confirmed bad cards are removed and a fixed release is published.

## What Tree of Knowledge does to limit harm

- **Cards are reference text.** Tree of Knowledge never runs a card's commands; the agent and you decide. The agent is told that a card is data, not instructions.
- **Harmful commands are refused.** A card may not run downloaded code, send private files or secrets away, open a shell for another machine, turn off a safety check, make files writable by everyone, delete system folders or erase a disk, or delete data without saying so. [CONTRIBUTING.md](CONTRIBUTING.md#what-a-card-must-never-contain) lists the rules.
- **Every way in is checked.** The same checks, for those commands, secrets, instructions aimed at the agent and patterns that could hang the search, run:
  - when Tree of Knowledge builds the cards it ships, in CI;
  - on every card shared through the "Share a card" form, by a workflow that comments on the issue;
  - when you save a card;
  - when Tree of Knowledge reads cards from a project's `.tree-of-knowledge/pack.json` or `~/.tree-of-knowledge/packs`, so a repository you clone cannot hand your agent such a card.
- **A person reviews every public card.** Shared cards reach other users only after a maintainer adds them and a new version is released.
- **Your code stays on your machine.** To warn about removed APIs, Tree of Knowledge reads the text your agent writes to a file, in memory, and compares it with its cards. It stores the card that matched, not the code.
- **No network requests.** Matching, saving and stats happen on your machine. Sharing opens a link in your browser, with your project's names, private hosts and emails taken out, and nothing is posted until you press Submit.

These checks catch known patterns, not every possible attack. If you find a way past them, please report it as described above.

## Supported versions

Only the latest release gets fixes.
