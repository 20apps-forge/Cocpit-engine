# 001 — Production forensic audit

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
