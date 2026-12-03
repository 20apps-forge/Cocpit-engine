> Purpose: Master table of all implementation phases (00-15), critical path, parallelizable pairs, and recommended execution order.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Phase Overview

## Master phase table

| Phase | Name | Status | Size | Depends on | Blocks | Phase file |
| --- | --- | --- | --- | --- | --- | --- |
| 00 | Project brief | DONE | S | None | 01 | [`phase-00-project-brief.md`](./phases/phase-00-project-brief.md) |
| 01 | Workspace foundation | DONE | M | 00 | 02, 03, 04 | [`phase-01-workspace-foundation.md`](./phases/phase-01-workspace-foundation.md) |
| 02 | Core engine | DONE-WITH-GAPS | L | 01 | 03, 05, 06, 08, 10, 11 | [`phase-02-core-engine.md`](./phases/phase-02-core-engine.md) |
| 03 | Browser SDK | DONE-WITH-GAPS | L | 01, 02 | 04, 05, 08, 13, 14 | [`phase-03-browser-sdk.md`](./phases/phase-03-browser-sdk.md) |
| 04 | React bindings | DONE-WITH-GAPS | S | 01, 03 | 08, 15 | [`phase-04-react-bindings.md`](./phases/phase-04-react-bindings.md) |
| 05 | CLI | DONE-WITH-GAPS | M | 01, 02, 03 | 08, 15 | [`phase-05-cli.md`](./phases/phase-05-cli.md) |
| 06 | Full CSS/JS rewriting | DONE-WITH-GAPS | M | 02 | 07, 14, 15 | [`phase-06-full-css-js-rewriting.md`](./phases/phase-06-full-css-js-rewriting.md) |
| 07 | CF-native rewriter tests | DONE-WITH-GAPS | S | 02, 06 | 14, 15 | [`phase-07-cf-native-rewriter-tests.md`](./phases/phase-07-cf-native-rewriter-tests.md) |
| 08 | Example expansion | DONE-WITH-GAPS | M | 02, 03, 04, 05 | 15 | [`phase-08-example-expansion.md`](./phases/phase-08-example-expansion.md) |
| 09 | Docs site | DONE-WITH-GAPS | M | 02, 03, 04, 05 | 13, 15 | [`phase-09-docs-site.md`](./phases/phase-09-docs-site.md) |
| 10 | Playground | PLANNED | S | 02, 03 | 15 | [`phase-10-playground.md`](./phases/phase-10-playground.md) |
| 11 | Production hardening | PLANNED | M | 02, 03 | 12, 14, 15 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| 12 | Security and auth | PLANNED | M | 11 | 15 | [`phase-12-security-and-auth.md`](./phases/phase-12-security-and-auth.md) |
| 13 | SDK analytics dashboard | PLANNED | M | 03, 09 | 15 | [`phase-13-sdk-analytics-dashboard.md`](./phases/phase-13-sdk-analytics-dashboard.md) |
| 14 | Performance benchmarks | PLANNED | S | 03, 06, 07, 11 | 15 | [`phase-14-performance-benchmarks.md`](./phases/phase-14-performance-benchmarks.md) |
| 15 | v0.1 freeze and audit | PLANNED | S | 00-14 | None | [`phase-15-v01-freeze-and-audit.md`](./phases/phase-15-v01-freeze-and-audit.md) |

## Critical path

Linear sequence required to reach v0.1 freeze (`S = 1`, `M = 2`, `L = 3` units):

`00 (S)` -> `01 (M)` -> `02 (L)` -> `03 (L)` -> `11 (M)` -> `12 (M)` -> `14 (S)` -> `15 (S)`

- **Total critical path:** 15 `S` units (9 `S` units already implemented across 00-03; 6 `S` units remaining on the critical path).

## Parallelizable phases

Phases that touch disjoint packages/apps and can run concurrently once their prerequisites are complete:

- **Phase 04 (`packages/react`)** and **Phase 05 (`packages/cli`)** — disjoint packages once Phase 03 is verified.
- **Phase 06 (`packages/core/src/rewrite/`)** and **Phase 04 / Phase 05** — disjoint packages (`core` vs `react`/`cli`).
- **Phase 09 (`apps/docs`)** and **Phase 10 (`apps/playground`)** — disjoint apps.
- **Phase 07 (`packages/core` miniflare tests)** and **Phase 08 (`examples/*`)** — disjoint folders once Phase 06 lands.

## Recommended execution order

1. **Phase 04 — React bindings** — Implemented on `main` (`DONE-WITH-GAPS`, verification deferred).
2. **Phase 05 — CLI** — Implemented on `main` (`DONE-WITH-GAPS`, verification deferred).
3. **Phase 06 — Full CSS/JS rewriting** — Implemented on `main` (`DONE-WITH-GAPS`, verification deferred).
4. **Phase 07 — CF-native rewriter tests** — Implemented on `main` (`DONE-WITH-GAPS`, verification deferred).
5. **Phase 08 — Example expansion** — Implemented on `main` (`DONE-WITH-GAPS`, verification deferred).
6. **Phase 09 — Docs site** — Implemented on `main` (`DONE-WITH-GAPS`, verification deferred).
7. **Phase 10 — Playground** — Builds `apps/playground` for local route testing without live upstream tools.
8. **Phase 11 — Production hardening** — Adds per-runtime timeouts, SDK retries, error boundaries, and request-id tracing.
9. **Phase 12 — Security and auth** — Adds cookie scoping, CSP-safe headers, and collector HMAC verification.
10. **Phase 13 — SDK analytics dashboard** — Adds read-only event viewer inside `apps/docs` or `apps/dashboard`.
11. **Phase 14 — Performance benchmarks** — Validates cold-start, proxy latency (< 20 ms p50), and bundle size budgets.
12. **Phase 15 — v0.1 freeze and audit** — Final scope, test-coverage, doc-completeness, and v0.1 changelog gate.
