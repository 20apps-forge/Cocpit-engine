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


The master table above is historical planning data. All 16 phase records now have individual dated evidence reconciliation; the controlling current status is the recovery acceptance record, not unchecked historical criteria.


## Phase 02 / PATCH-02 execution checkpoint — 2026-12-04

Entry 294a7badec5488a8349bd1d048fa0e8b9e46eaa0 / bc98f98ceb639b38c41c3ec04c76291abb9c44ee; approved prior CI 47222965398. Current exact qualification candidate e1339703fdf0fb6cae000d7afddd3d125565f5a3 / 6413f07b2a7d9ffbbfa00613766deee65062a88c; [CI 47229103832](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229103832) in progress at checkpoint. Candidate qualification remains OPEN until terminal evidence; do not merge, publish, deploy or freeze as accepted prematurely.

- R17 implementation: six public manifests and SDK export prepared at 0.1.0; package metadata comparison proves only version changes, dependency lock identical. 15 historical changesets consumed into changelogs; manual exact preparation, no tag and no version command, private workspace versions unchanged. Packed version and Changesets plan passed CI 47228301668.
- R15 evidence: baseline reference from verified Phase 01 archive, existing tolerance unchanged; real benchmark and report gates. First versioned sample cold p50 40.257 ms passes; second 42.065 ms fails threshold 41.0904 ms. All other measured latency and size thresholds pass second run; no claim that cold failure is conclusively harmless. Eight exact Chromium Toast visual pairs, dashboard seed 100, local runtime gates pass on both versioned runs. Latest CI must qualify again.
- R16: all 16 original phase records reconciled with evidence and remaining scope conflicts. 114 direct directory/root README/MANIFEST pairs plus one Astro content-root inventory embedded in parent README (Astro rejects root Markdown files). Verified 30 generated documentation pages. Unpublished-version guide correction, actual local fixture, no registry/live claim. Existing test files unchanged. Original conflicting requirements (automatic SDK/custom injection, general auth/CORS, deploy vs prepare-only, SSRF vs operator-owned targets) remain recorded; no unapproved implementation.
- CI 47226537276 and 47226718283 invalid workflow before job scheduling (oversized shell block/duplicate YAML tail); both corrected without removing gates. CI 47226923519: 29/35 gates, 278/279 regression, Docker 3/3, verified check ZIP 15784920737 SHA256 8e71a2d15cc8fdd486ec0b1de9bccad98a99a14d7e78dc56ac336cd08c20ea86 and Docker ZIP 15784142933 SHA256 5ec16b86fe16f86c10637ef6d2bc3c45c176ab76f60da83167e8bdf4aaa452eb. CI 47228301668: 32/35, 277/279, Docker 3/3, check ZIP 15785401391 SHA256 7af9ef1dbf68625cd9684d86aadb536b28ee5f72f573faddeae95d9c84009e62 and Docker ZIP 15785466481 SHA256 acffa7a9e1ece560d50dac1a10fc8d5711c163fc2254f9acb0475426378a7808. All four ZIPs downloaded and checkout identities verified. Docs content/links corrected without altering tests; full exact rerun required.
- Scope audit: 265 changed paths vs entry, zero outside 289-path allowlist, 43 original test paths/blob identities unchanged, dependency lock unchanged, 15 intentional historical changeset removals only. 644 tracked blobs/758 entries. Main remains 529d3c6e15d2e089429655be146a248603b7990a; no external changes.

Final local qualification and R18 accepted freeze pending. External live qualification, independent human review and unresolved product scope decisions remain separate gates; production NO-GO. Main synchronization requires separate approval.
