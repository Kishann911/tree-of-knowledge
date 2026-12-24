# Constraints spec v0.1: the right solution for **your** context

> **Status: design only.** Tree of Knowledge does not read a constraint profile yet. Cards are filtered by `applies_if` alone, and the `kb_profile` tool and `tree-of-knowledge init` were removed until matching uses profiles.

> **Core idea:** one problem can have several correct solutions. Which one is right depends on the constraints: a prototype with 100 users and a company at Google's scale should not apply the same fix.
> So a card is **one problem + several solutions**, and every solution says **which constraints it fits, what it needs, where it breaks, and what it costs.** The client matches these against the project's **constraint profile** on the developer's machine.

## 1. Two kinds of constraints
| Kind | Question it answers | Example | Checked by |
|---|---|---|---|
| **Applicability** (`requires`) | *Can* this solution work here at all? | Postgres ≥11, Redis available, Node <22.12 | `applies_if` engine against the lockfile and environment (hard filter) |
| **Context** (`fits`) | *Should* we use it here? | single instance vs multi-region, prototype vs regulated production, 99.9% vs 99.99% uptime | Profile matcher (§4) |

Each solution also declares what it **imposes** (new rules you must follow after adopting it), its **limits** (where it stops working), and its **tradeoffs**.

## 2. Constraint profile vocabulary (standard, so it can be matched)
| Dimension | Values (tiers) | Auto-detected? |
|---|---|---|
| `stage` | `prototype · production · regulated` | Partly (CI/deploy config). Otherwise declared. |
| `scale.users` | `xs <1k · s <100k · m <10M · l ≥10M` | Declared |
| `scale.rps` | `xs <10 · s <1k · m <50k · l ≥50k` | Declared |
| `data.largest_table_rows` | `xs <1M · s <100M · m <10B · l ≥10B` | Declared, or an opt-in local DB stats probe |
| `deploy.model` | `serverless · container · vm · edge · client-app` | **Yes** (vercel.json, serverless.yml, Dockerfile, k8s manifests, terraform) |
| `deploy.instances` | `single · multi · multi-region` | Partly (k8s replicas, autoscaling config) |
| `availability` | `best-effort · 99.9 · 99.99+`, plus `zero_downtime: bool` | Declared |
| `consistency` | `eventual-ok · strong` | Declared |
| `latency.p99` | `none · <1s · <200ms · <50ms` | Declared |
| `compliance[]` | `gdpr · hipaa · pci · soc2 · fedramp` | Declared |
| `cost` | `min-cost · balanced · perf-first` | Declared |
| `ops` | `managed-only · small-team · platform-team` | Declared |

Any dimension can be `unknown`. The vocabulary is versioned (`cp1`) the same way PID uses `norm1`.

## 3. Where the project's profile lives
- **`.tree-of-knowledge/profile.yaml`**, committed to the repo, so every teammate and every agent shares one profile:
```yaml
cp: 1
stage: production
scale: { users: m, rps: s }
data: { largest_table_rows: s }
deploy: { model: container, instances: multi }      # auto-detected, can be overridden
availability: { tier: "99.9", zero_downtime: true }
consistency: strong
compliance: [gdpr]
cost: balanced
ops: small-team
```
- **How it gets filled:** `tree-of-knowledge profile detect` fills in the auto-detectable dimensions. On first use, `/kb profile` has the agent infer what it can from the codebase and **ask the developer** for the rest. It takes about a minute, once per repo.
- **Constraints stated during a session** ("this is just a prototype", "must be zero downtime") override the file for that session, and the card writer records them.
- **The profile never leaves the machine.** Matching runs locally. Only coarse tiers are attached to opt-in outcome reports (§5).

## 4. Matching (local, deterministic, no LLM)
```
for each solution in card.solutions:
    if requires/applies_if = false                  → drop
    for each dim in solution.fits:
        project value matches                       → +1
        project value unknown                       →  0  (note it)
        mismatch and dim marked hard                → drop
        mismatch and dim marked soft                → −1
    score = fit_score × trust(solution, project_profile_bucket)
inject: best solution in full + one line for each other surviving solution
        ("At multi-region scale use S3 instead: …")
```
If the profile is mostly unknown, the agent gets **all solutions with their `fits`** and picks with the developer. The tool never pretends to know the context.

## 5. Evidence per context (trust depends on the context)
Outcomes are aggregated **per solution × profile bucket** (`stage`, `deploy.instances`, `scale.rps`). For example, "S1 worked 1,800 times for single-instance apps but failed 31 of 40 times on multi-instance setups." Repeated failures in one bucket **create a `limits` entry automatically**, so constraints are also learned from real outcomes, not only written by hand.

## 6. Example: one problem, three solutions (`tree:db/postgres@16/53300/6654dbb0`, "sorry, too many clients already")
```yaml
root_cause: "Open connections exceed max_connections; every app instance/function opens its own pool"
solutions:
  - id: s1
    title: "Right-size the app connection pool"
    fits: { deploy.instances: [single], scale.rps: [xs, s] }
    steps: ["Set pool max so instances × pool_max < max_connections − reserved"]
    limits: "Breaks once you add instances or autoscale"
    tradeoffs: ["+ no new infra", "− caps throughput"]
  - id: s2
    title: "Put a transaction-mode pooler in front (PgBouncer or the provider's pooler)"
    fits: { deploy.model: [serverless, container], deploy.instances: [multi] }
    imposes: ["Session state (SET, session advisory locks, LISTEN) is not kept between transactions",
              "Check prepared-statement support in your pooler/driver"]
    tradeoffs: ["+ many clients share few server connections", "− one more component to run"]
  - id: s3
    title: "Pooler fleet + per-service connection budgets + read replicas"
    fits: { deploy.instances: [multi-region], scale.rps: [m, l], ops: [platform-team] }
    tradeoffs: ["+ scales horizontally", "− ops-heavy, only worth it at scale"]
```
A solo developer gets **s1**. A serverless startup gets **s2** together with its `imposes` warnings. A team at Google's scale gets **s3**. All three have the same Problem ID.

## 7. Card-writer rules for constraints (client-side)
When a client writes a card, it must:
1. Copy the session's **effective profile** into the solution's `fits`, but only for dimensions that actually affected the choice.
2. Record any constraints stated during the session.
3. Write `limits`, `imposes` and `tradeoffs` (the lint rejects cards that leave them empty).
4. If the problem's family already exists, add a **new solution** only when its `fits` differ from the existing ones. Otherwise submit a confirmation.
