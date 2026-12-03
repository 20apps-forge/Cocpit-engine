> Purpose: Complete feature list grouped by pillar, each with acceptance criteria.

# 07 — Features

Every feature below has acceptance criteria (mini test plan). Anything not
listed here is out of scope — see [13-NON-GOALS.md](./13-NON-GOALS.md).

## Pillar 1 — Routing

### F1. Path-prefix routing

Map URL path prefixes to upstream origins.

- [ ] `GET /tools/grouper/...` proxies to the configured target for `/tools/grouper`.
- [ ] Most-specific (longest) prefix wins when routes overlap.
- [ ] Unmatched paths return 404 (or fall through to a configured default).
- [ ] Query strings are preserved end-to-end.

### F2. Multi-route config

- [ ] Multiple routes in one `cocpit.config.ts` work simultaneously.
- [ ] Each route may have independent `rewrite` options.

## Pillar 2 — Rewriting

### F3. HTML rewriting

- [x] HTML asset-attribute rewriting (`src`, `href`, `srcset`, `preload`, `modulepreload`) — extended in `phase-06`.
- [x] `<link rel="canonical">` injected pointing to the main-domain URL.
- [x] Inline `<style>` `url()` and `@import` rewriting — `phase-06`.
- [ ] SDK snippet injected when `sdk.enabled` is true.
- [ ] `injectHead` / `injectBody` / `stripSelectors` options honored.
- [x] Streaming rewrite on CF (`HTMLRewriter`), buffered cheerio fallback on Node (parity suite added in `phase-07`).

### F4. CSS & sourcemap rewriting

- [x] External CSS `url(...)` + `@import` rewriting (`rewriteCss`) — `phase-06`.
- [x] Sourcemap comment rewriting (`rewriteSourcemapComment`) for CSS and JS — `phase-06`.
- [x] Absolute upstream/external URLs and `data:` URIs untouched.

### F5. JS asset-path fixing (best-effort)

- [ ] Root-relative asset literals in JS bundles rewritten (JS source rewriting deferred).
- [ ] Caching and minification deferred.

### F6. Redirect rewriting

- [ ] Upstream `Location` headers rewritten from upstream origin to main domain.

## Pillar 3 — Config

### F7. `cocpit.config.ts` auto-discovery

- [ ] cosmiconfig finds `cocpit.config.{ts,js,mjs,cjs}`, `.cocpitrorc.*`,
      and `cocpit` key in `package.json`.
- [ ] zod validation with clear error messages on invalid config.
- [ ] `COCPIT_*` env vars override file config.

### F8. `defineConfig()` helper

- [ ] Type-safe, validated config authoring in TypeScript.

## Pillar 4 — SDK (`@cocpit/sdk`)

### F9. Event tracking

- [x] `pageview` on load and manual `pageview()` calls.
- [x] `click` with CSS-selector path + truncated text (opt-in, skips `data-cocpit-ignore` and password inputs).
- [x] `error` from `window.onerror` + unhandled rejections (opt-in, stack capped to 2000 chars).
- [x] `custom` events via `track(name, props)` and in-memory `identify(id, traits)`.

### F10. Delivery

- [x] Batched queue with configurable `maxBatchSize`/`flushIntervalMs`.
- [x] `sendBeacon` primary, `fetch keepalive` and `fetch` fallbacks.
- [x] Flush on `visibilitychange` (hidden) and `pagehide`; never throws into host page.

### F11. Builds

- [x] ESM, CJS, and IIFE outputs via tsup.
- [x] IIFE bundle **< 15 KB gzipped** enforced via `size-limit` (see [14-CONSTRAINTS.md](./14-CONSTRAINTS.md)).
- [x] Reads `window.__COCPIT__` and `data-cocpit-tool` for zero-config script-tag usage.

## Pillar 5 — CLI (`@cocpit/cli`)

### F12. Commands

Implemented in `phase-05`:

- [x] `cocpit init` — generate `cocpit.config.ts` (or `.json`).
- [x] `cocpit add-route` — append a route to `cocpit.config.{ts,json}`.
- [x] `cocpit dev` — run engine locally via `serveNode()`.
- [x] `cocpit prepare` — generate platform deployment files (`cf | node | docker | nginx`) without deploying.

## Pillar 6 — React (`@cocpit/react`)

### F13. React bindings

Implemented in `phase-04`:

- [x] `CocpitProvider` supplies client via context (StrictMode-safe and SSR-safe).
- [x] `useCocpit()`, `useTrack()`, `usePageview()`, `useIdentify()` for SDK interaction.
- [x] `useToolRoute()` for `{ pathname, tool }` derivation.

## Pillar 7 — Middleware

### F14. Cross-cutting middleware

- [ ] CORS (preflight + headers, configurable origins).
- [ ] Auth (bearer token / verifier function).
- [ ] Logger (json/pretty) wrapping requests.

## Pillar 8 — Quality gates

- [x] CF-native vs Node parity test suite — `phase-07`.
- [x] Miniflare-based test harness — `phase-07`.
- [ ] Every exported function has ≥1 unit test (Vitest).
- [ ] Every public API has TSDoc.
- [ ] Zero Biome lint warnings.
- [ ] Changeset required for any published-package change.

## Pillar 9 — Examples

- [x] Next.js App Router example (engine + React SDK) — `phase-08`.
- [x] Docker/VPS example with nginx — `phase-08`.
- [x] Coolify example with Traefik + Keep-paths-as-is — `phase-08`.

## Pillar 10 — Hardening

- [x] Per-request timeout — `phase-11`
- [x] Retry with backoff — `phase-11`
- [x] Request-id tracing — `phase-11`
- [x] Decompression before rewrite — `phase-11`
- [x] Structured error responses — `phase-11`
- [ ] Stateful circuit breaker — future
- [ ] Streaming body rewrites for oversized responses — future

## Pillar 11 — Security

- [x] Cookie domain scoping (3 modes) — `phase-12`
- [x] Security header preservation — `phase-12`
- [x] Optional CSP rewriting — `phase-12`
- [x] HMAC collector verification — `phase-12`
- [x] Collector origin allowlist — `phase-12`
- [ ] Rate limiting — future
- [ ] CSP nonce generation — future

## Pillar 12 — Analytics

- [x] Read-only event dashboard — `phase-13`
- [x] Fixture seeder — `phase-13`
- [ ] Real backend storage — future
- [ ] Real-time stream — future

## Pillar 13 — Performance

- [x] Bundle size budgets enforced in CI — `phase-14`
- [x] Node cold-start + latency benchmarks — `phase-14`
- [x] CF Worker latency via miniflare — `phase-14`
- [ ] Memory benchmarks — future
- [ ] High-concurrency load testing — future


## Phase 01 fourth hosted qualification — 2026-12-04 (OPEN)
Exact tested source b91588afbf87673089eca047e846c45d5e525a1a; tree 1721233112c40a5407df2f9ce45694f582ac6967; run [47219526521](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47219526521). Check job 144657778744 FAILED; Docker job 144657779283 PASS. Downloaded artifact 15782765211, 382114 bytes, SHA256 a9100dc40b2aab6e87785a01abe556510b78571cd5add302720ba07c054b05cb; Docker artifact 15781645809, 12459 bytes, SHA256 b4c11800c24adb5297fc4cf921202e69b1a6ad5e645bfcbf329d3b74d97e6c65. Both provenance records match exact source SHA/tree; ZIP digests independently checked. Frozen pnpm 9.15.0 / Node 20.20.2 install PASS; 22/24 check gates PASS; build 13/13; typecheck 17/18; root 278/278, 43/43 files (original 271 cases plus seven); Worker/Node strict parity 39/39; all six package tarball/import smoke, example/app tests, three Compose checks, actual gzip and benchmark PASS. Docker root, Docker VPS, Coolify 3/3 actual builds, startup and fixture HTTP body match (canonical and rewritten image). Gzip SDK IIFE 3933 B, ESM 3765 B, core ESM + shared chunks 12174 B; all approved limits PASS. Hosted measured cold p50 54.605 ms; Node p50/p95 1.948/3.232 ms, CF p50/p95 1.564/2.184 ms, 1000 each. No production latency claim.
Third run 47218731693 independently verified check artifact 15779034326 SHA256 c2b7532111f2e4279b14ea0c6a1d6d46dbbd92583c4fec47320e4ee330e3b0b3 and Docker artifact 15781965098 SHA256 5051f5884cfdbddcf14548bbe444aaf602e6e3f8a3a56dda99f7de3c237b3e7f; 23/24 check gates, lint PASS, 275/275, Docker 3/3 PASS.
Fourth residuals: (1) R13 one exact formatter proposal packages/core/src/engine.ts, multiline c.json; not yet transferred; (2) R04 docs Starlight vendor typecheck regression: explicit tsconfig files load both symlink and real pnpm declaration identities (verified --listFilesOnly); TS2307 for astro-expressive-code, i18next, bcp-47 and follow-on TS7006/7031, TS2578. Previous third run had only two vendor TS2345 translation errors. Explicit files attempt did not solve it; isolate module resolution using canonical vendor declarations rather than suppress types or weaken strictness. No additional blind CI loop. R12 new abort, generic upstream response/log redaction, denied-HMAC regressions PASS in 278-case suite; full R11 bounded/large streaming and R15 real browser/PHP/CLI dev coverage and R16 feature-contract reconciliation not yet proven. Existing SDK injection/custom injection/general middleware roadmap contradictions remain recorded; no new feature claim. Missing folder README/manifests planned Phase 02. Toast semantic element changed within approved scope; visual equality has not been independently browser verified. Other UI edits formatting only. Direct already locked zod/esbuild/miniflare and dev-only @types/js-yaml repair; no broad upgrades. All public versions remain 0.0.0.
Scope audit of planning HEAD 54b0ca9cbe2214a5e11710d7383e5ac3823b100b to exact fourth source: 99 changed paths within 153 amended allowlist; 0 outside, 0 deleted; original 43 test paths retained; 500 tracked files, 614 recursive entries. Main 529d3c6e15d2e089429655be146a248603b7990a and previous freeze unchanged. No publish, release, tag, live deployment, paid resource creation, force push, version promotion or main sync. Documentation-only descendant does not constitute new source qualification.
Phase 01 OPEN; completed planned patches 0/2. Resume existing Phase 01 only from latest notes-only descendant of exact source above, verify main/freeze and scope. Fix proven R04/R13 residuals, obtain outstanding mandatory R11/R12/R15/R16 evidence, and run necessary exact candidate qualification. Do not enter Phase 02 until Phase 01 acceptance verified and user approves. Phase 02 remains R17/R18 plus planned residual acceptance/docs, version 0.1.0, final reviewed qualification and safe main sync/freeze; no unapproved feature/UI redesign.

### Phase 01 contract reconciliation — 2026-12-04
Existing F1/F2/F3/F4/F6/F7/F8/F9–F13 behavior is limited to actual verified APIs and fixture coverage, not a claim that every old checklist item is complete. SDK is loaded explicitly by host integration (`@cocpit/sdk`, IIFE, React provider); automatic HTML snippet insertion, arbitrary injectHead/injectBody/stripSelectors, general core CORS/auth middleware, whole JS rewriting, cache, real analytics backend and CLI deployment execution are not implemented. Phase-02-core-engine.md explicitly excludes general auth/CORS; Phase-05 CLI is prepare-only. SDK/custom injection remains an original checklist vs scope discrepancy; not silently closed or implemented here. Current release version remains 0.0.0. Existing fixture-backed behavior, including HMAC/collector policy and strict parity, was verified in run 47219526521; new browser/PHP/CLI and streaming gates are unqualified until current CI. Folder manifest/readme completion and versioned qualification remain planned Phase 02. No live Cloudflare, Coolify, CDN or external production claim.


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
