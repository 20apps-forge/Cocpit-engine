# FINAL-RECOVERY-01 — permanent technical record

Approved 2026-12-04. Existing Phase 15 consolidated recovery; no new phase. Source 529d3c6e15d2e089429655be146a248603b7990a, tree 552e95237c45dbb9b511c8ce1852176de7797cc6; branch final-recovery-01. See [scope register](../notes/FINAL-RECOVERY-01.md) for F01–F18, evidence and exact path-level gates.

Current state: initial scope registered, main unchanged. CI 47178198580 and Release 47178198559 failed frozen install. Importer comparison found 13/15 manifest discrepancies (including missing dashboard and coolify importers); complete workspace regeneration is required. No application implementation change or runtime qualification yet. Preserve all APIs and tests. No publishing, deployment, paid resources or force push. Update this record with actual changes and evidence in each application change commit. Final acceptance is OPEN.

2026-12-04: Prepared S02 diagnostic workflow in .github/workflows/ci.yml on the recovery branch only; logs and generated lockfile artifact required. No release/deploy workflow changes yet; main unchanged. Actual CI status must be verified after push.

2026-12-04: S02 diagnostic run 47209896772 failed (4/15 gates passed, 11 nonzero); artifact 15775078815 downloaded and verified. See scope register F19–F26. Exact lockfile promotion via a bounded hosted job permitted as an evidence transport only. No application code changes at this scope amendment. Main still frozen.

2026-12-04: Candidate remediation changes listed in the notes register. SDK tsup minify true; HMAC uses owned Uint8Array; SDK rootDir restriction removed to include cross-package verification; root/package Vitest patterns and JSX adjusted; CLI route test assertion corrected; native and Node shared srcset parser fixed; config schema descriptions added; createEngine optional collector policy wiring and redirect Location handling added with regression cases; playground 404 test verifies actual complete contract. Release and deploy workflows require explicit manual confirmation. Lock artifact promotion on candidate branch only. All behavior unqualified until CI evidence; F04/F09 and remaining defects open.

## 2026-12-04 Phase 01 candidate preparation — unqualified
R01/R02/R03/R07: CSS RewriteOptions compatibility alias; async Worker adapter; owned decompression test bytes; header iteration; partial SDK input flags; await Node and dashboard listen. Partial config regression added. Hosted acceptance required.

Phase 01 candidate preparation continued R05/R11/R12: React generation-based teardown, readiness and stable hook callbacks; native HTML streaming with bounded inline-style accumulation and transparent oversize passthrough; generic collector callback error with regression assertion. Unmount test awaits deferred teardown; original assertion remains. All unqualified.

Phase 01 R04/R06/R08/R09 candidate: direct docs zod 3.25.76 from existing config resolution; direct esbuild 0.25.12 and root Miniflare 3.20250718.3 already in lock, no package snapshot changes. Real Worker fixture and benchmark bundle built from dist via esbuild; Node-only optional fallbacks remain external. Benchmark import correction and warmup consumption; canonical docs source link and actual decompression description. Remaining Starlight types and runtime parity unverified.

Phase 01 R10 candidate: Docker root and Docker/VPS/Coolify use frozen full workspace install, build dependency graph and preserve workspace targets in runtime; root uses mounted TS config via tsx, example/Coolify actual tsc dist/src/server.js; Node example gains explicit build and aligned ESM config import. Docker template no non-frozen fallback. Structure assertion follows actual entrypoint, adds reproducibility assertions. Image acceptance not yet run.

## Phase 01 / PATCH-01 — candidate submitted for qualification, 2026-12-04
Candidate implements proposed R01/R02/R03/R04/R05/R06/R07/R08/R09/R10/R11 and initial R12/R13/R14/R15/R16 changes. No final PASS claim. Read-only CI restored; promotion job removed; Docker image smoke, package tarball/import smoke, full and package suites, benchmark evidence; format proposal generated only after actual candidate qualification. Original 43 test files retained, tests not skipped. Existing 0.0.0 versions preserved; main/freeze remain unchanged. Remaining: actual CI results, lint proposal review/transfer, Starlight dependency types, complete runtime/browser/security and feature ledger acceptance; do not advance Phase 02. No release/deploy/publish.

### Phase 01 residual formatting
Applied the 51 reviewed safe Biome proposals from exact run 47216212501, preserving original test assertions and behavior. Actual lint acceptance requires a new hosted run.

### Phase 01 residual candidate — 2026-12-04
Following run 47216212501, exact-path scope amendment, verified 51 formatter proposals (all Git blob prefixes match), config optional-property compatibility, separate native Worker build/conditional exports, real Worker fixture and benchmark wiring, and decompression cancellation with regression case implemented. New qualification required; no claim of PASS. Starlight vendor typing, actual Worker parity, Docker, benchmark, security/UI and ledger acceptance remain open. No Phase 02/version promotion/main merge.
