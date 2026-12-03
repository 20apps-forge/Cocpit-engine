# 005 — Actual implementation ledger

Current source 48dc857595be7088296cc21c23449f78463fd256; run 47211307544. Passing targeted test means that behavior is tested, not all production contracts passed.

| Component | Actual functionality | Evidence and remaining |
|---|---|---|
| types | Config/event/tool types | build present; export qualification open |
| config | define/load/parse/env overrides | schema 12/12; loader/reference type issues |
| core | Hono routing/proxy, HTML/CSS/maps, redirects, cookie/CSP, collector, request IDs/retries | engine 25/25, router 7/7, proxy 8/8, HTML 11/11, CSS 7/7, maps 5/5, collector 11/11, HMAC 7/7; DTS and parity FAIL |
| sdk | singleton tracking, opt-in click/error, queue, HMAC, ESM/CJS/IIFE | config 5/5 queue 8/8 transport 6/6 size-limit PASS (brotli); partial typing, browser and gzip open |
| react | provider, track/pageview/identify/tool route | 9/15; lifecycle defects |
| cli | init/add-route/dev/prepare generation | 6 files pass (18 cases); dev/package/template smoke open |
| apps/docs | Astro/Starlight, generated reference | built output; 2/3, typecheck fail |
| apps/playground | local routes/presets/preview/rewriter fixture | 5/5; full build/types/browser acceptance open |
| apps/dashboard | local JSONL store/aggregator/seeder/API/UI | 19/21; server readiness; no production backend |
| examples/cloudflare-worker | Worker entry/config | build/parity fail; actual local Worker proof |
| examples/node-express | local proxy fixture | 0/1; actual bound port |
| examples/nextjs-app | Next engine route + React | route 1/1; build/types fail |
| examples/php-site | PHP SDK example | not executed; local smoke pending |
| examples/docker-vps | Node/compose/nginx | 3/3 structure, compose PASS, build FAIL; image startup open |
| examples/coolify | container/compose config | 3/3 structure; image and actual host unverified |
| benchmarks | size, cold-start, Node/CF latency/report | FAIL; no measured baseline |
| deployment workflows | candidate manual confirmation gates | static only; no live deploy/publish |

Verified improvements: frozen install, 43/43 discovery, SDK minify and size-limit, CLI init/add/prepare/edit, HTML srcset, playground 404, engine collector/redirect regression suite. All public versions 0.0.0. Future/deferred: whole JS rewriting, caching, general auth/CORS, rate limiting, stateful breaker, production dashboard DB/auth/retention/SSE/WebSocket. SDK/custom injection checklist conflicts with locked phase requirements: unresolved, do not claim implemented or add silently. After each patch append exact path/function, previous/current behavior, test ID/CI SHA, status and remaining proof. Preserve UI; semantic toast correction only.

## Phase 01 / PATCH-01 — candidate submitted for qualification, 2026-12-04
Candidate implements proposed R01/R02/R03/R04/R05/R06/R07/R08/R09/R10/R11 and initial R12/R13/R14/R15/R16 changes. No final PASS claim. Read-only CI restored; promotion job removed; Docker image smoke, package tarball/import smoke, full and package suites, benchmark evidence; format proposal generated only after actual candidate qualification. Original 43 test files retained, tests not skipped. Existing 0.0.0 versions preserved; main/freeze remain unchanged. Remaining: actual CI results, lint proposal review/transfer, Starlight dependency types, complete runtime/browser/security and feature ledger acceptance; do not advance Phase 02. No release/deploy/publish.

### Phase 01 residual candidate — 2026-12-04
Following run 47216212501, exact-path scope amendment, verified 51 formatter proposals (all Git blob prefixes match), config optional-property compatibility, separate native Worker build/conditional exports, real Worker fixture and benchmark wiring, and decompression cancellation with regression case implemented. New qualification required; no claim of PASS. Starlight vendor typing, actual Worker parity, Docker, benchmark, security/UI and ledger acceptance remain open. No Phase 02/version promotion/main merge.

### Phase 01 third candidate — residual corrections, 2026-12-04
Second qualification run 47217686350: 265/274 tests, 13/13 build, 17/18 typecheck, benchmark PASS, 3/3 Docker images built but all initial connection-reset smoke attempts failed. Verified exact artifacts and hashes in notes/006 and FINAL-RECOVERY-01. Implemented Node trailing document whitespace preservation with new strict regression, vendor Starlight declarations and pinned missing YAML types, bounded Docker readiness retry with real fixture/header body criterion, reviewed two formatting corrections, and strict actual gzip gate. Await exact hosted qualification; no test weakening or feature/UI redesign. R12 security/browser and R16 original scope ledger verification remain open. No Phase 02.

### Phase 01 fourth candidate
Includes R12 privacy/cancellation/denied-HMAC regressions and explicit Starlight declaration files with hosted file-list evidence. Third run verified full regression/parity/build/lint/bench/gzip PASS, vendor translation typecheck and Docker gate still require exact candidate qualification. All existing original 43 test files and 271 cases retained. No version promotion or main sync.
