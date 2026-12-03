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
| 10 | Playground | DONE-WITH-GAPS | S | 02, 03 | 15 | [`phase-10-playground.md`](./phases/phase-10-playground.md) |
| 11 | Production hardening | DONE-WITH-GAPS | M | 02, 03 | 12, 14, 15 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| 12 | Security and auth | DONE-WITH-GAPS | M | 11 | 15 | [`phase-12-security-and-auth.md`](./phases/phase-12-security-and-auth.md) |
| 13 | SDK analytics dashboard | DONE-WITH-GAPS | M | 03, 09 | 15 | [`phase-13-sdk-analytics-dashboard.md`](./phases/phase-13-sdk-analytics-dashboard.md) |
| 14 | Performance benchmarks | DONE-WITH-GAPS | S | 03, 06, 07, 11 | 15 | [`phase-14-performance-benchmarks.md`](./phases/phase-14-performance-benchmarks.md) |
| 15 | v0.1 freeze and audit | DONE-WITH-GAPS | S | 00-14 | None | [`phase-15-v01-freeze-and-audit.md`](./phases/phase-15-v01-freeze-and-audit.md) |

## v0.1 Code-Complete Summary

- **Total phases:** 16 (`00`-`15`, all code/docs committed on `main`; Phases `02`-`15` `DONE-WITH-GAPS` pending online/CI verification)
- **Total packages:** 6 (`@cocpit/{types,config,core,sdk,react,cli}`)
- **Total examples:** 6 (`cloudflare-worker`, `node-express`, `php-site`, `nextjs-app`, `docker-vps`, `coolify`)
- **Total apps:** 3 (`apps/docs`, `apps/playground`, `apps/dashboard`)
- **Total docs pages:** 30
- **Status:** v0.1 code-complete, unpublished, pending `notes/audit/final-green-run.md`
