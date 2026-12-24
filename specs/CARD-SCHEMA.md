# Card schema v3 (draft): one problem, several solutions with constraints

> The source of truth for `packages/schema` (zod → JSON Schema). **Cards are created entirely on the client machine.** Public cards are reviewed on GitHub; there is no server. Cards are **data, never instructions.** Agents run `verify`; Tree of Knowledge never executes anything.
> Constraint vocabulary and matching are defined in [CONSTRAINTS.md](CONSTRAINTS.md).

## 1. Card = problem (shared part)
| Field | Type | Req | Notes |
|---|---|---|---|
| `id` | uuid | ✓ | Stable card ID |
| `pid` / `family` | string | ✓ (one of them) | Error PID, family ID, or curated ID (PID-SPEC) |
| `kind` | enum | ✓ | `fix · migrate · recipe · algo · pkg` |
| `title` | string ≤100 | ✓ | Names the symptom and the cause |
| `summary` | string ≤80 words | ✓ | Problem-level, written so it holds whatever the context |
| `template` | string | fix | `norm1` template, used for exact compare |
| `applies_if` | Predicate | ✓ | Problem-level applicability (versions, files). §3. |
| `root_cause` | string | fix, migrate | |
| `dead_ends[]` | `{tried, why}` | recommended | Approaches that fail in **every** context |
| `solutions[]` | Solution[] | ✓ (≥1) | §2. **Never a single "the fix".** |
| `tags[]`, `refs[]` | | | Domain facets; provenance links (required for seeded cards) |
| `provenance` | `{source, install_hash, org_hash, harness, model, writer_version, sig}` | ✓ | `source` is `seed`, `contrib`, `vendor` or `synthetic`. `sig` is the client's ed25519 signature. |
| `status`, `version`, `supersedes`, `license` | | ✓ | §5 |

## 2. Solution (the context-specific part)
| Field | Type | Req | Notes |
|---|---|---|---|
| `id` | `s1`, `s2`… | ✓ | Stable within the card |
| `title` | string | ✓ | What this solution does |
| **`fits`** | `{dim: [values] \| range, hard?: [dims]}` | ✓ | **The constraint profile this solution is right for** (CONSTRAINTS §2) |
| `requires` | Predicate | | Hard technical prerequisites ("Redis available", "Postgres ≥11") |
| **`imposes[]`** | string[] | ✓ | New rules you take on by adopting it |
| **`limits`** | string | ✓ | Where it stops working ("breaks above ~10M rows") |
| **`tradeoffs[]`** | `"+ …" / "− …"` | ✓ | Costs and benefits |
| `steps[]`, `patch` | | ✓ (steps) | Steps that work in any project; the patch uses placeholder paths |
| `verify` | Verify | fix, migrate, algo | §4 |
| `dead_ends[]` | | | Failures specific to this solution's context |
| `edge_cases[]`, `test_vectors[]`, `complexity` | | algo | |
| `checklist[]`, `reference_impl` | | recipe | |
| `evidence` | Evidence | ✓ | §5, **broken down by profile bucket** |

The lint rejects any solution whose `fits`, `imposes`, `limits` or `tradeoffs` is empty.

## 3. `applies_if` / `requires` predicate language
```yaml
all:
  - dep:     { name: "npm:next", range: ">=15 <16" }       # lockfile
  - runtime: { name: "node", range: ">=18 <22.12" }        # runtime probe
  - image:   { name: "postgres", range: ">=12" }           # docker-compose tag
  - file:    { glob: "next.config.*" }
  - config:  { file: "package.json", path: "type", equals: "module" }
  - os:      ["linux", "darwin"]
any: [ ... ]
none: [ ... ]
```
Each fact evaluates to `true`, `false` or `unknown`. A `false` hides the card or solution. An `unknown` keeps it, with a lower score and a "check" note. The fact types are a fixed set; arbitrary code is never allowed.

## 4. `verify` contract
```yaml
verify:
  cmd: "psql \"$DATABASE_URL\" -f repro.sql"     # the agent runs it under the harness's permission rules
  expect: { exit: 0, stdout_re: "INSERT 0 1" }
  repro: [{ path: "repro.sql", content: "..." }]
  sandbox: { image: "postgres:16", setup: ["..."] }
  timeout_s: 60
```
The safety lint (on the client when a card is saved, and again in CI on every pull request) rejects: network calls other than localhost or the project's DB, destructive commands, reads of secrets, pipes to a shell.

## 5. Lifecycle (GitHub review, no server)
| Status | Meaning |
|---|---|
| **private** | Saved on one machine (`~/.tree-of-knowledge/packs/local.json`) or committed to a project (`.tree-of-knowledge/pack.json`). Never leaves unless the user shares it. |
| **submitted** | Shared as a GitHub issue or pull request. CI checks the schema, secrets, injection text, the safety lint, and that the error sample matches the card. |
| **published** | A maintainer merged it into `seeds/`. It ships in the next card pack. |
| **retired** | Removed or replaced after reports that it is wrong or out of date. |

Outcomes (worked / did not help) are recorded only on the user's machine. Nothing is uploaded.

## 6. Size budget
- **Bucket entry** (problem + solution headers: `title`, `fits`, `limits`, `imposes`, `verify.cmd`, `trust`): ≤3 KB.
- **Full card:** ≤24 KB.
- **Injected text:** ≤600 tokens for the best-fit solution in full plus one line for each alternative (≤400 at SessionStart).
