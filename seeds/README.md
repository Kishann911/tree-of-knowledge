# Seed cards

Every file here becomes part of the card packs shipped with the plugins. `pnpm build:plugins` checks every card, and `pnpm test` checks that each card's `example` is matched by that same card.

## Short form (YAML)

```yaml
namespace: rt/node            # pack the cards go into
area: Node.js and backend     # where the README chart, and cards people share, file this pack
cards:
  - slug: node-eaddrinuse     # unique and permanent: the card ID is derived from it
    title: Port already in use
    summary: One sentence on what happened.
    match:                    # regexes, case-insensitive, tested against error output and prompts
      - 'EADDRINUSE'
    example: |                # real error output this card must match
      Error: listen EADDRINUSE: address already in use :::3000
    cause: Why it happens.
    avoid:                    # optional: things that look like fixes but are not
      - tried: Killing every node process
        why: It also stops unrelated work
    fixes:
      - title: Free the port
        steps:
          - Find the process with lsof -i :3000
          - Stop it, or start the app on another port
        limits: When this fix does not apply.
    tags: [port, eaddrinuse, listen]
    refs: [https://nodejs.org/api/errors.html]
```

Optional fields: `examples` (a list, instead of one `example`, when the error appears in several forms), `fallback: true` (a broad card that loses to any more specific card), `family` (match by error fingerprint, for example `tree:rt/node/EADDRINUSE`), `kind` (`fix` by default, or [`gotcha`](#gotchas-code-that-is-wrong-for-a-version)), `id` (only for cards that predate slugs), and `match.commands` (limit command-failure matches to commands matching these regexes).

## Gotchas: code that is wrong for a version

A card with `kind: gotcha` is checked against the code an agent writes, not against errors. It warns about an API that was removed or changed, which often fails late or without any error.

```yaml
namespace: gotcha/js            # gotcha/js, gotcha/python or gotcha/infra
area: Removed and changed APIs
cards:
  - slug: gotcha-react19-dom-render
    kind: gotcha
    title: ReactDOM.render was removed in React 19
    summary: ReactDOM.render, hydrate and unmountComponentAtNode no longer exist in react-dom 19.
    files: ['\.[cm]?[jt]sx?$']   # regexes for the file path
    code:                        # regexes for the code, case-sensitive; ^ and $ match each line
      - '\bReactDOM\.(?:render|hydrate|unmountComponentAtNode)\s*\('
    example: ReactDOM.render(<App />, document.getElementById("root"));   # must match
    ok: createRoot(document.getElementById("root")).render(<App />);      # must not match
    applies_if: { all: [{ dep: { name: react-dom, range: '>=19' } }] }
```

`cause`, `fixes`, `tags` and `refs` are the same as for other cards. Link the official migration guide in `refs`. The card is shown only when `applies_if` certainly holds: Tree of Knowledge reads the installed version, or the range in the nearest manifest. Leave `applies_if` out only when the code is wrong everywhere, such as a CI action that no longer runs.

## Proofs

[`evals/proofs/proofs.mjs`](../evals/proofs/proofs.mjs) runs cards for real: the error must happen, Tree of Knowledge must show this card for it, and the fix must work. Add an entry with the card's slug, then run `node scripts/prove-cards.mjs <slug>`. What passed is recorded in `evals/proofs/results.json`, and the next build adds a "Proven" line to the card. A workflow repeats all proofs every week.

## Patterns

Patterns run on every failed command's output and every message, so the build rejects any pattern that could make that slow or wrong:

- a repeat inside a repeat, such as `(a+)+` or `(\w+\s?)*`, unless the inner part starts with a fixed character the rest cannot match
- a repeated group whose choices overlap, such as `(a|aa)+`
- backreferences such as `\1`
- more than two wildcards that can match long stretches of text (`.*`, `[\s\S]{0,200}`)
- patterns over 500 characters, or that do not compile

When several cards match, the project's and the user's own cards come first, then cards that are not `fallback`, then the card whose pattern matched the longest text. A specific card should therefore match more of the error than the general one, for example by including the `Error: ` prefix the tool always prints.

## Writing good cards

- Write in your own words. Link sources in `refs` instead of copying them.
- Make patterns specific to this error. A pattern that matches many errors shows the wrong card.
- Copy `example` from real output. If you can reproduce the error with a command, add it to the [error corpus](../evals/corpus/README.md) too.
- Steps are reference for the agent, not orders. Never include secrets, personal data or private project names.
- A step that deletes data (dropping a database, `git reset --hard`, removing volumes) must say so, in the step or the fix's `limits`.
- In YAML, quote text that contains `: ` or ` #`. Use single quotes for regexes so backslashes stay as they are.

## Safety

The build refuses a card that runs downloaded code, sends private files away, turns off a safety check, makes files writable by everyone, damages the machine or deletes data without saying so. The full list is in [CONTRIBUTING.md](../../CONTRIBUTING.md#what-a-card-must-never-contain).
