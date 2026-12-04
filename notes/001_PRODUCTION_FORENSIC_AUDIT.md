# 001 — Production forensic audit

> **Current status (S06 owner-authorized integration, 2026-12-04):** Phase 01/02 technical acceptance closed at CI 47232024221. PR #5 merged into main at 926f664c1127e9c69421abc77ab4074ce5011efd. D01–D08 explicitly deferred; independent review requirement replaced by owner authorization. Automatic main CI 47235682442 in progress at freeze observation; external live acceptance pending; production NO-GO. Earlier OPEN/BLOCKED and pre-merge statements below are historical. See [integrated main freeze](BASELINE/2026-12-04_S06_MAIN_INTEGRATION_FREEZE.md). Actual accepted archive status.tsv has 36 successful unique rows (historical summary: 35/35).


Tested source 48dc857595be7088296cc21c23449f78463fd256; tree fc32de6b75a7d45afef1b94e22f62e5318b5acb5; main 529d3c6e15d2e089429655be146a248603b7990a. [Run 47211307544](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47211307544), job 144629249692; run event SHA 786b3e4f6eecb467a88a3eef1af4f9ac4864151a, actual checkout verified by artifact provenance. [Artifact 15774619996](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47211307544/artifacts/15774619996), 38466 bytes, 17 files, independently verified SHA256 58f1cd589ab4a5da7536cb654216117b0725c078a396ad5cbad5e65e78abb7db. Node 20.20.2, pnpm 9.15.0.

18 grouped work items R01–R18 map to original F01–F26. These are not 18 independent proven bugs. Some are dependency cascades, static risks, or acceptance gaps. Do not sum lint and assertions as unique bugs.

| Gate | Result |
|---|---|
| Frozen install | PASS |
| Lint | FAIL 53 reports, 47 paths |
| Build | FAIL 8/12 tasks pass; core, Worker, Docker, Next fail |
| Typecheck | FAIL 8/18 tasks pass incl dependent build |
| Root tests | 235/271 PASS; 36 FAIL; 35/43 files green |
| React | 9/15 PASS |
| SDK size-limit | PASS, 3.42 kB IIFE / 3.23 kB ESM brotlied, not gzip proof |
| CF parity | 13/39 PASS; ERR_MODULE_PARSE |
| Docs | 2/3 PASS; one link |
| Playground | 5/5 PASS |
| Dashboard | 19/21 PASS |
| Compose root | PASS |
| Compose example | PASS |
| Bench | FAIL wrong child import |
| Total | 5 PASS / 9 FAIL |

| ID | Priority | Earlier finding | Issue and classification | Fix/acceptance |
|---|---|---|---|---|
| R01 | P0 | F13/F18 | CONFIRMED: Core DTS TS2305 missing RewriteOptions; dependent TS7016 | Preserve type API with compatible alias if historical usage confirms shape; verify declarations and dependent builds. |
| R02 | P0 | F14/F18 | CONFIRMED: CF fetch TS2322; 3x decompression test TS2345; Headers.entries TS2339 | Async CF handler, ArrayBuffer-backed bytes, Headers.forEach. Strict TS remains. |
| R03 | P1 | F13/F18 | CONFIRMED: SDK partial autoTrack rejected TS2739 | Separate input type from fully resolved config; partial flags keep safe defaults; Next build and regression. |
| R04 | P1 | F18 | CONFIRMED: docs direct zod absent, Starlight/i18next and js-yaml transitive typing errors | Declare compatible existing zod range; diagnose actual transitive versions, narrow evidence-backed pin only. No blanket skip. |
| R05 | P1 | F18 | CONFIRMED: React StrictMode double init, pageview before readiness, unstable track callback, SSR cleanup | Readiness-aware context; stable callback/current-client ref; coalesce StrictMode lifecycle safely, true unmount cleanup; restore global first. All 15 cases + regression. |
| R06 | P0 | F14 | CONFIRMED: ERR_MODULE_PARSE dist/index.js; 26/39 parity fail | Explicit ESModule rules; actual Worker bundle if dependency graph requires; real HTMLRewriter, no mocks or weaker parity. |
| R07 | P1 | F04/F14 | CONFIRMED: Node returns requested port=0; dashboard address before listening | Await listen/error, return actual port, cleanup; no arbitrary sleeps. Real loopback integration. |
| R08 | P2 | F16 | CONFIRMED: docs ../../../packages/core/PARITY.md broken link | Canonical repository link or valid local docs path; correct compression and parity claims; retain link test. |
| R09 | P1 | F12 | CONFIRMED: cold-start fixture wrong import; CF fixture same static path error | ../../../packages path; isolate machine JSON from log output; real measured benchmark. |
| R10 | P1 | F04 | STATIC: Docker nonexistent dist/index.js; example rootDir . means dist/src/server.js; workspace symlink/runtime and non-frozen fallback | Reproducible frozen install, topology build, valid startup/config, runtime workspace links; actual root/example/Coolify image smoke. |
| R11 | P1 | F09 | STATIC: Worker HTML full response.text prepass | Stream native HTML; bounded inline style handling across chunks; preserve canonical/srcset/CSS; real parity and large payload tests. |
| R12 | P1 | F15 | STATIC RISK: callback error exposed; HMAC policy, clone cancellation, retry mapping need tests | Reproduce first; generic internal error, safe logs; invalid policy requests cannot ingest; bounded cancel, no new auth/state backend. |
| R13 | P1 | F24 | CONFIRMED: 53 lint diagnostics on 47 paths | 40 format, 7 organizeImports, 6 rule findings; exact-file formatter only, semantic fixes preserve UI/fixture behavior. Zero warnings. |
| R14 | P0 | F05/F18/F25 | STATIC: temporary promotion dependency makes ordinary pushes skip CI; release/deploy safety patched | Remove write promotion job; automatic candidate/main/PR frozen CI with read token; strict aggregate; keep manual main-only deploy/publish confirmation. |
| R15 | P1 | F11–F15 | OPEN: exports, real gzip, browser/runtime/security, benchmark acceptance | Package tarball/import/require/types, SDK browser/size, runtime security, real measurements. No fake PASS. |
| R16 | P2 | F10/F16/F26 | CONFIRMED DRIFT: docs/feature mismatches, missing manifests/readmes; scope conflict | Reconcile actual locked v0.1 contract vs deferred; SDK injection/custom injection checklist conflicts must not silently expand scope. |
| R17 | P1 | F17 | OPEN: 0.0.0 -> 0.1.0 | Phase 02 only, versioned candidate requalify, no publish. |
| R18 | P1 | F01–F26 | OPEN: final acceptance and repo closure | Reconcile with real proof; safe merge; final immutable freeze, no release. |

## Actual log evidence (shortened excerpts)
```text
src/index.ts(34,15): error TS2305: Module '"./rewrite/css"' has no exported member 'RewriteOptions'.
src/adapters/cloudflare.ts(21,5): error TS2322: Response | Promise<Response> ... Promise<Response>
src/proxy/decompress.test.ts(14,30): error TS2345: Uint8Array<ArrayBufferLike> ... BodyInit
 test/helpers/node-rewrite.ts(34,50): error TS2339: Property 'entries' does not exist on type 'Headers'.
scripts/generate-config-reference.ts(5,33): error TS2307: Cannot find module 'zod' or its corresponding type declarations.
app/layout.tsx(10,61): error TS2739: Type '{ pageview: true; }' ... click, error
MiniflareCoreError [ERR_MODULE_PARSE]: Unable to parse "dist/index.js": 'import' and 'export' may appear only with 'sourceType: module' (1:0)
TypeError: fetch failed / ECONNREFUSED 127.0.0.1
TypeError: Cannot read properties of null (reading 'port')
Error [ERR_MODULE_NOT_FOUND]: ... /scripts/packages/core/dist/adapters/node.js
```
React: init spy 2 not 1; pageview 0 not 1 twice; manual 1 not 2; window.history undefined in cleanup; unstable callback. Root failures 26 parity + 6 React + 2 dashboard + 1 Node + 1 docs =36. Core missing declarations explain many downstream errors, not separate root bugs.

## Exact lint diagnostic register
| Path | Rule |
|---|---|
| `examples/nextjs-app/tsconfig.json` | format |
| `scripts/bench/size-limit.config.json` | format |
| `scripts/bench/run-all.ts` | format; useTemplate L154 |
| `scripts/bench/report.ts` | organizeImports; format |
| `apps/dashboard/src/server/api.ts` | format |
| `apps/dashboard/src/server/seeder.ts` | format |
| `apps/dashboard/src/server/aggregator.ts` | format |
| `apps/dashboard/src/state/filter-store.ts` | organizeImports; format |
| `apps/dashboard/src/ui/FilterBar.tsx` | format |
| `apps/dashboard/src/ui/SummaryPanel.tsx` | format |
| `apps/dashboard/src/ui/Toast.tsx` | useSemanticElements L18 |
| `scripts/bench/cold-start.node.ts` | format |
| `scripts/bench/baselines.json` | format |
| `apps/docs/scripts/generate-config-reference.ts` | useOptionalChain L27; format |
| `apps/docs/tests/link-integrity.test.ts` | organizeImports |
| `apps/playground/src/lib/api-client.ts` | format |
| `apps/playground/src/server/presets.ts` | organizeImports |
| `apps/playground/src/server/vite-plugin.ts` | organizeImports |
| `apps/playground/src/server/api.ts` | format |
| `apps/playground/src/state/routes-store.tsx` | organizeImports; format |
| `apps/playground/src/ui/IframePreview.tsx` | format |
| `apps/playground/src/ui/Toast.tsx` | useSemanticElements L11 |
| `packages/sdk/src/hmac.ts` | format |
| `packages/sdk/src/events/error.ts` | format |
| `packages/cli/src/__tests__/add-route.test.ts` | format |
| `packages/cli/src/__tests__/init.test.ts` | format |
| `packages/cli/src/__tests__/edit-config.test.ts` | format |
| `packages/cli/src/__tests__/prepare.test.ts` | format |
| `packages/cli/src/commands/prepare.ts` | format |
| `packages/cli/src/index.ts` | format |
| `packages/config/src/schema.ts` | format |
| `packages/core/src/collector/hmac.ts` | format |
| `packages/core/src/collector.test.ts` | format |
| `packages/core/src/collector.ts` | format |
| `packages/core/src/cookies.test.ts` | format |
| `packages/core/test/helpers/node-rewrite.ts` | noDelete L35 |
| `packages/core/src/errors.ts` | format |
| `packages/core/src/engine.ts` | format |
| `packages/core/src/headers.test.ts` | organizeImports; format |
| `packages/core/test/fixtures/rewriter-worker.mjs` | noDelete L25 |
| `packages/core/test/fixtures/rewrite/12-sourcemap-css.css` | format |
| `packages/core/test/fixtures/rewrite/11-css-import.css` | format |
| `packages/core/test/fixtures/rewrite/10-external-css.css` | format |
| `packages/core/src/engine.test.ts` | format |
| `packages/core/src/rewrite/sourcemap.ts` | format |
| `packages/core/src/rewrite/css.test.ts` | format |
| `packages/core/src/rewrite/html.test.ts` | format |

40 format, 7 organizeImports, 6 rule errors (2 semantic elements, 2 noDelete, 1 useTemplate, 1 optionalChain). Original 79 MANIFEST and 75 README gaps from actual tree. Existing lockfile/test discovery/SDK minify/CLI and srcset fixes have positive evidence. Static security/streaming/Docker findings need dynamic reproduction; no vulnerability scan or comprehensive all-file audit claim. SDK injection/custom injection checklist conflict with v0.1 locked contract must be reconciled; general middleware deferred Phase 02. No unauthorized future features. See 006 for exact scope and code evidence.


## Phase 01 fourth hosted qualification — 2026-12-04 (OPEN)
Exact tested source b91588afbf87673089eca047e846c45d5e525a1a; tree 1721233112c40a5407df2f9ce45694f582ac6967; run [47219526521](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47219526521). Check job 144657778744 FAILED; Docker job 144657779283 PASS. Downloaded artifact 15782765211, 382114 bytes, SHA256 a9100dc40b2aab6e87785a01abe556510b78571cd5add302720ba07c054b05cb; Docker artifact 15781645809, 12459 bytes, SHA256 b4c11800c24adb5297fc4cf921202e69b1a6ad5e645bfcbf329d3b74d97e6c65. Both provenance records match exact source SHA/tree; ZIP digests independently checked. Frozen pnpm 9.15.0 / Node 20.20.2 install PASS; 22/24 check gates PASS; build 13/13; typecheck 17/18; root 278/278, 43/43 files (original 271 cases plus seven); Worker/Node strict parity 39/39; all six package tarball/import smoke, example/app tests, three Compose checks, actual gzip and benchmark PASS. Docker root, Docker VPS, Coolify 3/3 actual builds, startup and fixture HTTP body match (canonical and rewritten image). Gzip SDK IIFE 3933 B, ESM 3765 B, core ESM + shared chunks 12174 B; all approved limits PASS. Hosted measured cold p50 54.605 ms; Node p50/p95 1.948/3.232 ms, CF p50/p95 1.564/2.184 ms, 1000 each. No production latency claim.
Third run 47218731693 independently verified check artifact 15779034326 SHA256 c2b7532111f2e4279b14ea0c6a1d6d46dbbd92583c4fec47320e4ee330e3b0b3 and Docker artifact 15781965098 SHA256 5051f5884cfdbddcf14548bbe444aaf602e6e3f8a3a56dda99f7de3c237b3e7f; 23/24 check gates, lint PASS, 275/275, Docker 3/3 PASS.
Fourth residuals: (1) R13 one exact formatter proposal packages/core/src/engine.ts, multiline c.json; not yet transferred; (2) R04 docs Starlight vendor typecheck regression: explicit tsconfig files load both symlink and real pnpm declaration identities (verified --listFilesOnly); TS2307 for astro-expressive-code, i18next, bcp-47 and follow-on TS7006/7031, TS2578. Previous third run had only two vendor TS2345 translation errors. Explicit files attempt did not solve it; isolate module resolution using canonical vendor declarations rather than suppress types or weaken strictness. No additional blind CI loop. R12 new abort, generic upstream response/log redaction, denied-HMAC regressions PASS in 278-case suite; full R11 bounded/large streaming and R15 real browser/PHP/CLI dev coverage and R16 feature-contract reconciliation not yet proven. Existing SDK injection/custom injection/general middleware roadmap contradictions remain recorded; no new feature claim. Missing folder README/manifests planned Phase 02. Toast semantic element changed within approved scope; visual equality has not been independently browser verified. Other UI edits formatting only. Direct already locked zod/esbuild/miniflare and dev-only @types/js-yaml repair; no broad upgrades. All public versions remain 0.0.0.
Scope audit of planning HEAD 54b0ca9cbe2214a5e11710d7383e5ac3823b100b to exact fourth source: 99 changed paths within 153 amended allowlist; 0 outside, 0 deleted; original 43 test paths retained; 500 tracked files, 614 recursive entries. Main 529d3c6e15d2e089429655be146a248603b7990a and previous freeze unchanged. No publish, release, tag, live deployment, paid resource creation, force push, version promotion or main sync. Documentation-only descendant does not constitute new source qualification.
Phase 01 OPEN; completed planned patches 0/2. Resume existing Phase 01 only from latest notes-only descendant of exact source above, verify main/freeze and scope. Fix proven R04/R13 residuals, obtain outstanding mandatory R11/R12/R15/R16 evidence, and run necessary exact candidate qualification. Do not enter Phase 02 until Phase 01 acceptance verified and user approves. Phase 02 remains R17/R18 plus planned residual acceptance/docs, version 0.1.0, final reviewed qualification and safe main sync/freeze; no unapproved feature/UI redesign.


## Phase 01 / PATCH-01 — scoped acceptance CLOSED (2026-12-04, Asia/Dhaka)

Exact qualified source: f64e49a871e7771f22e065a386567b0ad0eccc01; tree 5da983be149b37311d91c4ef0942474a7af3ffba. [CI 47222965398](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47222965398): check job 144669766583 SUCCESS; docker-smoke job 144669767111 SUCCESS. Both downloaded ZIP digests and embedded checkout identity independently verified:
- Check artifact 15781319393, 407218 bytes, SHA256 e548e227be944864eef6556d103036ed9bd94d70caf5a7463506217b19c8ec8c.
- Docker artifact 15780849652, 12459 bytes, SHA256 73eeee9c1810a6d32f062bbccb9429c13b7cb71697cf1004c5c93fb586b48713.
- Node 20.20.2, pnpm 9.15.0; frozen lock SHA256 2ae8ca3106e90c9fc8c14faa5fcde495a14f2be6315811b7330438b54cc40de2.
- 28/28 check gates exit 0; build 13/13, typecheck 18/18 (5 cached prerequisite tasks; docs typecheck actually executed), strict Biome 231 files clean, root 279/279 in 43/43 files, native Worker parity+streaming 40/40. Six tarballs opened independently: every declared export/main/module/types file target present, versions 0.0.0; actual import/require smoke PASS.
- R04: canonical realpath vendor declaration roots, full TS pre-emit diagnostics and 40 actual Starlight 0.28.6 built-in literal translation keys via supported StarlightApp.I18n extension; no compiler suppression, runtime translation/config mutation, dependency upgrade or index-signature bypass. R13 clean. R11: actual 2 MiB chunk-fed native Worker, early output and oversized-style preservation with subsequent rewriting; normal 39 strict assertions unchanged. R12: denied missing/invalid/expired HMAC cannot ingest; security/callback/cancellation and retry regressions pass.
- R15: real Google Chrome 158.0.8127.36; native ESM/IIFE and browser-bundled CJS each delivered 3 events, ignored/password fields excluded. PHP local built-artifact integration (405/400 negatives, real browser event delivery); built CLI init/add-route/prepare four platforms/dev proxy/shutdown; dashboard/playground/docs browser render. Root/Docker VPS/Coolify 3/3 built and running with actual rewritten fixture and canonical URL. Compose 3/3. Startup probes saw transient reset/500 before readiness; bounded retries ultimately succeeded, no uninterrupted startup claim.
- Bench: 9 size targets, 0 failure/0 warning; gzip IIFE 3933 B (<15360), ESM 3765 B (<12288), core ESM+shared 12176 B (<25600). Cold p50/p95 31.608/34.538 ms; Node p50/p95/p99 1.330/2.393/3.614 ms; CF p50/p95/p99 1.138/1.596/4.419 ms, 1000 requests each. Controlled local hosted fixture, not live production measurements.
- Exact scope audit planning 54b0ca9cbe2214a5e11710d7383e5ac3823b100b to qualified source: 110 changed paths, all within amended 154-path allowlist, 0 outside/deleted. Original 43 test paths retained; 20 modified test files reviewed for literal it/test/describe names and skip/only/todo additions: none missing or added skips; root count original 271 + 8 new = 279. Tree 500 blobs/614 entries, not truncated. Main 529d3c6e15d2e089429655be146a248603b7990a unchanged. CI read-only auto push/PR; release/deploy manual main-only explicit confirmation; no publication, release, deployment, paid resource, version promotion, main sync, force push or local heavy build.

R16 corrected actual documentation/ledger (explicit SDK host integration, actual APIs/schema/defaults, bounded streaming, operator-owned target policy). Phase 01 CLOSED for approved existing-code recovery and local hosted qualification; planned patches 1/2. NOT full v0.1 production acceptance. Residual R15/R16 in already-planned Phase 02: final measured benchmark baseline/report, folder README/manifests, original phases 00–15 reconciliation, real-browser visual equivalence of prior Toast semantic change (current app smoke only; no new UI change), broader/external runtime qualification if separately authorized. Immutable original roadmap conflicts remain explicit product decisions: automatic SDK/custom HTML injection, generic CORS/auth middleware vs phase exclusion, deploy vs prepare-only, SSRF guard vs operator-owned targets. No unauthorized feature implementation or silent acceptance of these items. Build warnings remain (Next typedRoutes migration, import-fresh dynamic dependency, Turbo output notices, Vite CJS API deprecation, absent NODE_AUTH_TOKEN for no-publish CI; expected test error logs). These are not failed gates; no blanket warning-free build claim. Phase 02 not started, needs explicit approval. Final production NO-GO until applicable final gates and independent review, required external authorization/contract decisions; do not publish/deploy/merge on Phase 01 evidence. Documentation-only closeout descendant records this exact tested source; it is not a new tested source.


## Phase 02 / PATCH-02 execution checkpoint — 2026-12-04

Entry 294a7badec5488a8349bd1d048fa0e8b9e46eaa0 / bc98f98ceb639b38c41c3ec04c76291abb9c44ee; approved prior CI 47222965398. Current exact qualification candidate e1339703fdf0fb6cae000d7afddd3d125565f5a3 / 6413f07b2a7d9ffbbfa00613766deee65062a88c; [CI 47229103832](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229103832) in progress at checkpoint. Candidate qualification remains OPEN until terminal evidence; do not merge, publish, deploy or freeze as accepted prematurely.

- R17 implementation: six public manifests and SDK export prepared at 0.1.0; package metadata comparison proves only version changes, dependency lock identical. 15 historical changesets consumed into changelogs; manual exact preparation, no tag and no version command, private workspace versions unchanged. Packed version and Changesets plan passed CI 47228301668.
- R15 evidence: baseline reference from verified Phase 01 archive, existing tolerance unchanged; real benchmark and report gates. First versioned sample cold p50 40.257 ms passes; second 42.065 ms fails threshold 41.0904 ms. All other measured latency and size thresholds pass second run; no claim that cold failure is conclusively harmless. Eight exact Chromium Toast visual pairs, dashboard seed 100, local runtime gates pass on both versioned runs. Latest CI must qualify again.
- R16: all 16 original phase records reconciled with evidence and remaining scope conflicts. 114 direct directory/root README/MANIFEST pairs plus one Astro content-root inventory embedded in parent README (Astro rejects root Markdown files). Verified 30 generated documentation pages. Unpublished-version guide correction, actual local fixture, no registry/live claim. Existing test files unchanged. Original conflicting requirements (automatic SDK/custom injection, general auth/CORS, deploy vs prepare-only, SSRF vs operator-owned targets) remain recorded; no unapproved implementation.
- CI 47226537276 and 47226718283 invalid workflow before job scheduling (oversized shell block/duplicate YAML tail); both corrected without removing gates. CI 47226923519: 29/35 gates, 278/279 regression, Docker 3/3, verified check ZIP 15784920737 SHA256 8e71a2d15cc8fdd486ec0b1de9bccad98a99a14d7e78dc56ac336cd08c20ea86 and Docker ZIP 15784142933 SHA256 5ec16b86fe16f86c10637ef6d2bc3c45c176ab76f60da83167e8bdf4aaa452eb. CI 47228301668: 32/35, 277/279, Docker 3/3, check ZIP 15785401391 SHA256 7af9ef1dbf68625cd9684d86aadb536b28ee5f72f573faddeae95d9c84009e62 and Docker ZIP 15785466481 SHA256 acffa7a9e1ece560d50dac1a10fc8d5711c163fc2254f9acb0475426378a7808. All four ZIPs downloaded and checkout identities verified. Docs content/links corrected without altering tests; full exact rerun required.
- Scope audit: 265 changed paths vs entry, zero outside 289-path allowlist, 43 original test paths/blob identities unchanged, dependency lock unchanged, 15 intentional historical changeset removals only. 644 tracked blobs/758 entries. Main remains 529d3c6e15d2e089429655be146a248603b7990a; no external changes.

Final local qualification and R18 accepted freeze pending. External live qualification, independent human review and unresolved product scope decisions remain separate gates; production NO-GO. Main synchronization requires separate approval.


## Phase 02 / PATCH-02 terminal qualification audit — 2026-12-04 (Asia/Dhaka)

**Status: OPEN / BLOCKED — performance acceptance. Production NO-GO. No accepted freeze.**

Exact tested source `780dec067fbbfd7965cd90f0b0869fa8337c0029`, tree `89de307bda2b68ac266fe0769f4c90cc80b5cbec`, branch final-recovery-01; [CI 47229937085](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229937085), check 144694039123 FAILURE, Docker 144694039529 SUCCESS. Both artifacts downloaded, independently SHA256-verified and embedded checkout matches exact source/tree. Check artifact [15785939900](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229937085/artifacts/15785939900), 524310 bytes, SHA256 fd13c0393b595cf34c4da7188b8c92cb148b6f3023611771992f45c94c4b6074; Docker [15786097362](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229937085/artifacts/15786097362), 12472 bytes, SHA256 a7d9213a5125d69fca16b164b4a13a65269556fd83e51eeefe8e53c3f3a6a604. Node v20.20.2, pnpm 9.15.0; unchanged lock SHA256 2ae8ca3106e90c9fc8c14faa5fcde495a14f2be6315811b7330438b54cc40de2.

34/35 check gates PASS (97.14%), only bench exits 1. Regression 279/279 across 43/43 files, native parity+streaming 40/40, build 13/13, typecheck 18/18 (5 prerequisite cached), strict Biome 232 files, six packed 0.1.0 manifests/import and dependency checks, SDK browser ESM/CJS/IIFE, PHP/CLI/apps browser, eight exact before/after Toast comparisons, dashboard seed 100, changeset plan 0 releases, docs 30 real pages and 114 exact README/MANIFEST pairs plus one embedded Astro root exception, 3/3 Compose, 3/3 Docker built/running/rewritten fixture body with canonical link. Actual gzip SDK IIFE 3934 B (<15360), SDK ESM 3769 B (<12288), core ESM+shared 12176 B (<25600). Build warnings remain nonfatal, not blanket warning-free. R17 version preparation and R16 scoped documentation/reconciliation implemented and qualified; R15 functional/browser/size gates pass, performance FAIL; R18 final acceptance/freeze OPEN. Phase01 scoped recovery remains DONE; Phase02 implementation performed, closure blocked; completed planned patches 1/2. No final main sync.

### Preserved benchmark evidence (not accepted baseline)

Raw sample `2026-12-03T23-46-11-827Z-780dec0.json` in check artifact, SHA256 7c332d11d3479508732a4d2e5174d3cb409fa743a541baf61bef09e641ec4640, status fail; full 10 cold and 1000 each latency samples plus generated BENCHMARKS.md in artifact. Do not replace frozen baseline or accepted baseline report with this failed measurement. Exact metrics:

| Metric | Frozen reference | Existing multiplier | Limit ms | Latest ms | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Cold p50 | 31.608 | 1.3 | 41.0904 | 49.810 | FAIL |
| Node p50 | 1.330 | 1.3 | 1.729 | 2.043 | FAIL |
| Node p95 | 2.393 | 1.4 | 3.3502 | 3.251 | PASS |
| CF p50 | 1.138 | 1.3 | 1.4794 | 1.868 | FAIL |
| CF p95 | 1.596 | 1.4 | 2.2344 | 2.292 | FAIL |

Cold p95/p99 53.591/53.591 ms; min/max 48.164/53.591 ms; Node p99 4.721 ms, throughput 461.17 req/s; CF p99 5.586 ms, throughput 512.64 req/s; 100 warmup each, 1000 measured each. All 9 bundle-size targets pass, no warnings. Prior versioned runs 47226923519 cold p50 40.257 PASS, 47228301668 42.065 FAIL, 47229103832 43.144 FAIL. Prior run 47229103832 Docker check artifact 15785087504 12567 bytes SHA256 b82825e202aec5f75219c61d3f384996714f6abbfb670e13695099103b59cbf3 verified checkout and three bodies/running states. Last ordering correction restored bench before new residual workload and recorded runner context. 4 CPUs; loadavg before 5.35/2.57/1.00, after 5.08/2.56/1.01. No Chromium process in captured top process list. Context variance plausible, causation not established; ordering change did not resolve failure. Phase01 accepted and prior exact versioned artifact comparison showed byte-identical dist files core 24/24, config/types/react/cli 6/6 each, SDK version-related changes only. No proven runtime source regression or justified code optimization yet. Do not reset baseline, relax limits, change sample counts or select best-of; no blind rerun. Next targeted forensic qualification should compare immutable Phase01 baseline and versioned artifacts in matched controlled runner context (including CPU/load, cold child and latency samples) and isolate demonstrated cause before any patch, while keeping existing absolute acceptance gate. A fresh exact candidate must pass all mandatory gates before accepted freeze. Existing historical roadmap conflicts, independent human review and external live verification remain explicitly gated and separate approval required for main sync.

Scope vs Phase02 entry: 278 changed paths, zero outside 289-path lock; 43 original test blob identities unchanged; 15 intentional consumed historical changeset files removed, no other removal vs entry. 644 blobs/758 recursive entries; source tree complete. Only public manifests/SDK version, allowed CI/Changesets configuration, initial measured baseline/summary and documentation changed. All six public package manifests differ from entry only by version; lock identical. Main 529d3c6e15d2e089429655be146a248603b7990a unchanged. Release/deploy workflows unchanged and explicit main-only confirmation. No publish, release, tag, live deployment, paid resource creation, local heavy build, force push, main synchronization or accepted freeze. Notes-only checkpoint records the tested source; it is not a new tested source. Do not start a new phase.
