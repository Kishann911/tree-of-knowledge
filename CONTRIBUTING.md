# Contributing to Tree of Knowledge

Every card you add helps every Tree of Knowledge user's agent fix that error the first time. Thank you.

## Share a card (no code needed)

If you saved the fix with Tree of Knowledge, ask your agent to share it (`/tree:share` in Claude Code). The form below opens with everything filled in, including the card itself. Otherwise:

1. Open **[Share a card](https://github.com/Kishann911/tree-of-knowledge/issues/new?template=share-a-card.yml)**.
2. Paste the command, the real error output, and what fixed it.
3. Within a minute, an automatic check comments on the issue: it looks for secrets, instructions aimed at the agent, harmful commands, and a pattern that does not match its example. Edit the issue if it asks you to, and it checks again.
4. A maintainer turns it into a card, checks it, and merges it. It ships in the next release.

A card gave you a wrong fix? Use **[Report a card](https://github.com/Kishann911/tree-of-knowledge/issues/new?template=card-problem.yml)**.

Don't know the fix yet? Use **[Request a card](https://github.com/Kishann911/tree-of-knowledge/issues/new?template=request-a-card.yml)** instead.

## Add a card yourself

1. Add the card to the matching file in [`seeds/`](seeds), or create a new `<name>.yaml` there. [`seeds/README.md`](seeds/README.md) explains every field, with an example.
2. Give it a unique `slug` (the card's ID is made from it), a real `example` of the error output, and `match` patterns that fit this error and not others.
3. Run `pnpm install && pnpm build:plugins && pnpm test`. The build checks every card against the [schema](packages/schema/src/card.ts), and the tests check that each card's example finds that card and nothing else.
4. If you can reproduce the error with a command, [add a proof](seeds/README.md#proofs), so the card says its fix was run for real.
5. Open a pull request with the seed file and the regenerated `plugins/` files.

Write cards in your own words. Do not copy text from Stack Overflow, blogs or docs; link to them in `refs` instead. Never include secrets, personal data or private project names. Cards are shown to other people's AI agents, so a maintainer reviews every one, and the build refuses any card that breaks the rules below.

## What a card must never contain

Agents may follow a card's steps on someone else's computer, so these are refused. The same checks run when Tree of Knowledge builds its cards, when a card is shared as an issue, when you save one, and when Tree of Knowledge reads cards from a project's `.tree-of-knowledge/pack.json` or your `~/.tree-of-knowledge/packs`.

Anywhere in a card:

- **Running downloaded code**: `curl … | sh`, `bash <(curl …)`, `eval "$(curl …)"`, `iex (iwr …)`, or decoded data piped into a shell.
- **Sending private files or secrets away**: SSH keys, cloud credentials, `.env` files or the environment uploaded with `curl`, `wget` or `nc`.
- **Opening a shell for another machine** (`/dev/tcp/…`, `nc -e`), or a fork bomb.

In a fix's steps:

- **Turning off a safety check**: TLS certificate checks, the firewall, SELinux, Gatekeeper, System Integrity Protection, antivirus, PowerShell's execution policy outside the current window, or browser web security.
- **Making files writable by everyone** (`chmod 777`, a world-writable Docker socket) or giving passwordless root to every command.
- **Damaging the machine**: deleting the home, root or a system folder, or erasing a disk.
- **Deleting data without saying so**: dropping a database, resetting migrations, `git reset --hard`, `git clean`, a force push, removing Docker volumes, `terraform destroy` and the like are allowed only when the step, the fix's title or its `limits` says what is lost.

A "don't try" entry may name a risky setting to warn against it. The rules live in [`packages/sanitizer/src/risky.ts`](packages/sanitizer/src/risky.ts), with tests for each.

## Add a shared card (maintainers)

A card shared from Tree of Knowledge arrives as an issue with the error, the fix, an **Area** such as `Git, GitHub and CI (seeds/git.yaml)` and the card in seed format.

1. Read the automatic check's comment, then check the card yourself: no secrets, personal data or private names; nothing from [the list above](#what-a-card-must-never-contain); the fix is general and correct; the `match` pattern fits this error and not others; nothing is copied from elsewhere. Shared examples have private hosts and paths replaced with placeholders such as `<host>` and `…`, so give the card a realistic `example` again.
2. Paste the card under `cards:` in the seed file the Area names, or a better one. If the slug is taken, change it.
3. Add the error output to the corpus if it is new: a scenario in `evals/corpus/scenarios.mjs` when the command can be reproduced, then `node evals/corpus/capture.mjs <id>` and set its `card`.
4. Run `pnpm build:plugins && pnpm test`, and commit the seed file with the regenerated `plugins/` files. Close the issue with a link to the commit.

The card reaches users with the next release.

## Release a new version (maintainers)

Users get new cards only when the version number changes. Claude Code and Codex keep each installed plugin in a cache folder named after its version, and Gemini CLI updates from release tags, so cards pushed without a new version stay on GitHub.

1. Raise `version` in `package.json`: the patch number for new or corrected cards, the minor number for new features.
2. Run `pnpm build:plugins && pnpm test`. The build copies the version into all four plugin manifests.
   Then update the numbers in `README.md` to match. The pictures in `docs/art` show some of them too. They are drawn with the website's code, which is not in this repository.
3. In `CHANGELOG.md`, rename `## Unreleased` to `## <version>` (the number only: the release notes are read from that heading) and start a new `## Unreleased` above it.
4. Commit, then tag and push: `git tag v<version>` and `git push origin main v<version>`. The release workflow checks that the tag matches the version, runs the tests and publishes the release with the Gemini CLI extension.

## Change the code

1. Fork the repository and create a branch.
2. Run `pnpm install`, make your change, then `pnpm lint && pnpm typecheck && pnpm build:plugins && pnpm test`.
3. Open a pull request. Include the regenerated `plugins/` files; CI fails if they are out of date.

The [developer guide](docs/development.md) explains the layout and how the parts work together.

### Teach Tree of Knowledge a new kind of error

Error fingerprinting lives in [`packages/pid/src/extractors/`](packages/pid/src/extractors). To add a tool:

1. Write an extractor that returns an `ExtractorResult` (`ns`, `name`, `code`, `message`, `frames`).
2. Export it from `extractors/index.ts` and register it in `extract.ts`.
3. Add real error output as test vectors in `evals/pid-vectors/vectors.json`.

The fingerprint format is defined in [specs/PID-SPEC.md](specs/PID-SPEC.md).

## Code of conduct

Be kind and assume good intent. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
