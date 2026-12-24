# Error corpus

Real error output and real requests, used to check that Tree of Knowledge shows the right card, or none.

- `scenarios.mjs`: commands that fail for real, each run in an empty temporary folder.
- `cases/<id>.json`: what each command printed, recorded by `capture.mjs`, and the card it should get.
- `prompts.json`: requests a developer might type, and the card each one should get.
- `corpus.test.ts`: runs every case and request through the shipped plugin's hooks, as part of `pnpm test`, and prints a report.

## What the numbers mean

The matching was tuned on most of these cases, so passing them guards against regressions. It does not measure accuracy on errors Tree of Knowledge has not seen.

To measure that, the cases and requests marked `held_out` were labelled before their first run and then run once. Before any change, the results were:

| Held-out set | Result |
| --- | --- |
| Failed commands that have a card | 14 of 16 got the right card, 1 got a wrong one, 1 got none |
| Failed commands with no card to give | 9 of 9 got none |
| Problems described in words | 9 of 14 got the right card, none got a wrong one |
| Pasted errors | 4 of 4 got the right card, 1 also got a second, more general card |
| Requests to write code, and other requests | 0 of 9 got a card |

The mistakes were fixed afterwards, so these cases now pass as well. The next held-out set will give the next honest number.

## Known misses

Two requests still get no card. The test allows them, and fails if one starts to find its card, so the note is removed.

- "I'm in detached HEAD state after checking out a commit, how do I get back to my branch" should get `git/git-detached-head`. No word in it says something is wrong, and a match on keywords needs one, so that ordinary requests stay quiet.
- "redis is running out of memory and rejects writes" should get `data-stores/redis-oom-maxmemory`. Only "redis" and "memory" match the card's tags, and other cards share the memory tag, which is too weak to show a card on.

## Adding a case

1. Add a scenario to `scenarios.mjs`. `needs` is the program it runs. `setup` must succeed and `run` must fail.
2. Run `node evals/corpus/capture.mjs <id>`. It runs the command with its own home folder and no git identity, replaces paths, the user name, the host name and git identities in the output, and refuses to save output that still contains any of them. Read the saved file before you commit it.
3. Set `card` in the case file to the seed file and slug of the card it should get, such as `git/git-index-lock`, or to `null` when no card should be shown. Add `why` when the choice is not obvious.
4. Run `pnpm test`.

Requests go in `prompts.json` with a `kind`: `problem` (described in words), `pasted` (contains the error), `writing` (asks for code that deals with an error) or `ordinary`. A request that Tree of Knowledge misses for a known reason has a `known_miss` that says why.

The scenarios cover the tools installed on the machine that captured them: Node.js, npm, pnpm, Python, pip, uv, git, bash, zsh, make, clang, Java, Ruby, SQLite, the MySQL client and curl. Errors from Go, Rust, Docker, PHP, .NET and kubectl are not in the corpus yet.
