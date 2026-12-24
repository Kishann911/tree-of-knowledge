# Problem ID (PID) spec, v0.1 draft (normalizer `norm1`)

> **Goal:** every client, in any harness or language, computes the **same ID for the same problem** with no server and no LLM. The ID makes lookup an exact key match in a local card pack.
> **Status:** v0.1, implemented in `packages/pid`. Licensed Apache-2.0 so other tools can adopt it.

## 1. Grammar
```
error PID  = "tree:" ns "/" name "@" ver "/" code "/" sig
family     = "tree:" ns "/" name "/" code "/" sig            ; same problem, any version
curated ID = "tree:" kind "/" path                            ; non-error cards

ns    = db | rt | tool | infra | npm | pypi | cargo | go | maven | gem | nuget
name  = canonical lowercase name (registry name for packages)
ver   = version at the granularity in §3
code  = native error code | exception class short name | "_" (none)
sig   = first 8 lowercase hex of sha256(sig-input)            ; §5
kind  = recipe | algo | migrate | pkg | constraint
```

**Examples:**

| ID | What it identifies |
|---|---|
| `tree:db/postgres@16/42P10/52a38050` | Error from Postgres 16 |
| `tree:rt/node@20/ERR_REQUIRE_ESM/fd8888bf` | Error from the Node 20 runtime |
| `tree:pypi/django@5/ImproperlyConfigured/5515d198` | Error from Django 5 |
| `tree:tool/npm@10/ERESOLVE/f1ee8c56` | Error from the npm CLI |
| `tree:migrate/pypi/pydantic@1-2/validator` | Curated migration card |
| `tree:recipe/payments/stripe-webhook` | Curated recipe card |
| `tree:algo/intervals/merge-overlapping` | Curated algorithm card |
| `tree:pkg/npm/<name>` | Package truth entry |

**Problem-domain facets** (build, runtime, types, auth, perf, and so on) are **tags on the card, not part of the ID.** They are judgment calls, and anything that requires judgment would make the ID non-deterministic.

## 2. Emitter rule (choosing `ns/name`)
The **component that raised the error** becomes the subject. The framework you happened to be using does not.

| Case | Emitter |
|---|---|
| A DB server error (SQLSTATE present) | `db/<engine>`. ORM and driver go into `applies_if` and tags. |
| A runtime error code (`ERR_*`, `errno`) | `rt/<runtime>` |
| An exception raised inside a dependency | The package that owns the **innermost dependency frame** (`npm/next`, `pypi/django`) |
| A CLI tool error (npm, pip, docker, git, tsc) | `tool/<cli>`. tsc counts as `npm/typescript`. |
| Infra (Kubernetes, Docker daemon, cloud API) | `infra/<system>`, or `infra/aws-<service>` for cloud services |

## 3. Version granularity
| Subject | `ver` | Example |
|---|---|---|
| Postgres ≥10, Node, most npm/PyPI packages (semver major) | major | `postgres@16`, `next@15` |
| Packages at 0.x | `0.minor` | `langchain@0.3` |
| Python runtime, Kubernetes | major.minor | `python@3.12`, `kubernetes@1.31` |
| Rust, Go (major never changes) | minor | `rust@1.82`, `go@1.23` |
| Unknown | `x` | `postgres@x` |

The client takes versions from lockfiles first, then runtime probes (`node -v`), then docker-compose image tags. It falls back to `x`.

## 4. Extraction (per ecosystem, deterministic parsers)
| Ecosystem | `code` source | Message source |
|---|---|---|
| Postgres | SQLSTATE from the driver field (`err.code`, `pgcode`) or `SQLSTATE` in the log. When neither is printed (plain `psql`), use the bundled message→SQLSTATE map built from the Postgres source. | `ERROR:  <msg>` line without the `ERROR:` prefix. `DETAIL:` and `HINT:` lines are excluded in v0.1. |
| Node | `code: 'ERR_*'` / `Error [ERR_*]` / errno (`ECONNREFUSED`) | First line after `Error [..]:` |
| TypeScript | `error TS\d+` → `TS2345` | Text after the code |
| Python | Exception class short name from the last traceback line | Text after `Class: ` |
| Rust | `error[E\d+]` | Text after the code |
| npm / pip | `npm ERR! code X` / pip's `ERROR:` class | First summary line |
| Other | Exception class, or `_` | First line |

## 5. Normalization (`norm1`) and hash
Apply these replacements to the message, in this order:
1. Paths inside `node_modules/` or `site-packages/` → `<pkg:NAME>`. Any other absolute or relative path → `<P>`.
2. URLs → `<URL>` · emails → `<E>` · UUIDs → `<U>` · ISO dates and timestamps → `<T>` · IPv4/6 → `<IP>`.
3. Hex runs of 6 or more characters **that contain at least one digit** → `<H>`. Without the digit condition, words like "decade" would be replaced. Standalone numbers (`\b\d+(\.\d+)*\b`) → `<N>`. Digits inside identifiers such as `utf8` or `TS2345` are left alone.
4. Quoted literals (`'…'`, `"…"`, `` `…` ``) → `<S>`, **unless** the literal is an installed package name (→ `<pkg:NAME>`) or is on the ecosystem's allowlist: SQL keywords, built-in types (`string`, `number`, `int`), and well-known globals.
5. Postgres object identifiers (`relation "users"`, `column "email"`) → `<ID>`, because table and column names are proprietary.
6. Collapse whitespace, trim, and cut to 300 characters.

**Frames:** take the top 3 frames that are **inside dependencies or the runtime, innermost first**, formatted as `pkg:module.function`, with no line numbers and no version. **Project frames are never used:** they are proprietary and differ from project to project.

```
sig-input = "norm1|" + code + "|" + template + "|" + join(frames, ",")
sig       = hex(sha256(utf8(sig-input)))[0:8]
```
The version is **excluded** from the sig, so one problem keeps the same sig across versions (its family). Collisions: the bucket stores the full template, and the client compares it exactly.

## 6. Lookup protocol (client)
Everything happens on the machine. No error text is sent anywhere.
1. Load cards from the project pack (`.tree-of-knowledge/pack.json`), then the user's packs (`~/.tree-of-knowledge/packs/*.json`), then the packs bundled with the plugin.
2. Match the exact `PID` first, then the `family` (same problem, any version), then the code alone (`tree:ns/name/code`).
3. Evaluate `applies_if` and drop cards that are known not to fit.

## 7. Test vectors (each PID library must reproduce these exactly)
| Raw input (abridged) | code | template | frames | PID |
|---|---|---|---|---|
| `ERROR:  there is no unique or exclusion constraint matching the ON CONFLICT specification` (pg 16) | `42P10` | same as the message | none | `tree:db/postgres@16/42P10/52a38050` |
| `Error [ERR_REQUIRE_ESM]: require() of ES Module /Users/me/app/node_modules/chalk/source/index.js from /Users/me/app/src/cli.js not supported.` (node 20) | `ERR_REQUIRE_ESM` | `require() of ES Module <pkg:chalk> from <P> not supported.` | none | `tree:rt/node@20/ERR_REQUIRE_ESM/fd8888bf` |
| `django.core.exceptions.ImproperlyConfigured: Requested setting INSTALLED_APPS, but settings are not configured. You must either define the environment variable DJANGO_SETTINGS_MODULE or call settings.configure() before accessing settings.` (django 5) | `ImproperlyConfigured` | same as the message | `django:conf._setup,django:conf.__getattr__` | `tree:pypi/django@5/ImproperlyConfigured/5515d198` |
| `npm ERR! code ERESOLVE` / `npm ERR! ERESOLVE unable to resolve dependency tree` (npm 10) | `ERESOLVE` | `ERESOLVE unable to resolve dependency tree` | none | `tree:tool/npm@10/ERESOLVE/f1ee8c56` |

These were computed with `printf '%s' "<sig-input>" | shasum -a 256 | cut -c1-8`. More vectors live in `evals/pid-vectors/`.

## 8. Versioning
- The normalizer ID (`norm1`) is part of the hash input.
- Any rule change ships as `norm2`. During migration, packs carry IDs for both.
- The test vectors are the conformance suite. A library is compliant when 100% of vectors pass.

## 9. Open questions (resolve before freezing v0.1)
1. Should Postgres `DETAIL`/`HINT` be folded into the template for some SQLSTATEs (for example 23505 duplicate key)? Current proposal: no in v0.1; L3 search uses them.
2. How are errors with very generic templates (TS2345, `TypeError: x is not a function`) routed? Proposal: allow code-level generic cards only, and leave the rest to L3.
3. Does each ecosystem's quoted-literal allowlist live in the spec or in a versioned data file? Proposal: a data file with its own hash, included in the normalizer ID (`norm1+allow3`).
