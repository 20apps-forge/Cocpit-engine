> Purpose: Ambiguities found while writing the brief — resolve before implementing.

> **Current status (S06 owner-authorized integration, 2026-12-04):** Phase 01/02 technical acceptance closed at CI 47232024221. PR #5 merged into main at 926f664c1127e9c69421abc77ab4074ce5011efd. D01–D08 explicitly deferred; independent review requirement replaced by owner authorization. Automatic main CI 47235682442 in progress at freeze observation; external live acceptance pending; production NO-GO. Earlier OPEN/BLOCKED and pre-merge statements below are historical. See [integrated main freeze](../notes/BASELINE/2026-12-04_S06_MAIN_INTEGRATION_FREEZE.md). Actual accepted archive status.tsv has 36 successful unique rows (historical summary: 35/35).


# 19 — Open Questions

Unchecked items are unresolved. Check the box and record the decision when
resolved; link the deciding doc/log.

## Config & engine

- [ ] **OQ-1 — `mainDomain` field.** The brief's example config includes
  `mainDomain: 'https://vib.tools'`, but the scaffolded `CocpitConfig` type
  does not define it. **Proposal:** add `mainDomain: string` (required) —
  used for canonical injection and redirect rewriting. *Blocks:* config
  schema, HTML rewriter.
- [ ] **OQ-2 — Collect endpoint ownership.** Does the engine terminate
  `sdk.endpoint` itself (store/forward), or must operators provide a handler?
  **Proposal:** engine exposes a built-in `POST` handler that validates and
  forwards to a configurable sink (`sdk.sink` webhook or pluggable adapter);
  no DB in core. *Blocks:* engine routes, SDK docs.
- [ ] **OQ-3 — `identify` semantics.** Brief lists `identify` in SDK API but
  not its payload shape or persistence. **Proposal:** `identify({ userId?,
  traits? })` attaches identity to subsequent events in-session only; no
  server-side profile store in v0.1. *Blocks:* SDK tracker, event types.
- [ ] **OQ-4 — Default route behavior.** Unmatched paths: 404 always, or
  optional `fallback` route to the main site's own app? **Proposal:** 404 by
  default; optional `fallback.target` added in v0.2 if needed.

## Rewriting

- [ ] **OQ-5 — WebSocket/SSE proxying.** Not in v0.1 scope. **Proposal:**
  defer to v1.0 evaluation; document as limitation meanwhile.
- [ ] **OQ-6 — `srcset` rewriting.** HTML rewriter must handle `srcset`
  (multiple URLs per attribute). **Proposal:** parse comma-separated
  candidates; add acceptance test.
- [ ] **OQ-7 — Absolute-URL links in HTML.** Should `<a href>` to the upstream
  origin be rewritten to main domain? **Proposal:** yes for same-origin tool
  links; leave external links untouched.

## SDK

- [ ] **OQ-8 — SPA framework coverage.** `pushState` patching covers most
  routers; verify against Next.js App Router in example app. **Proposal:**
  test in `examples/nextjs-app` during v0.1.
- [ ] **OQ-9 — IIFE global name.** Confirm `window.Cocpit` (tsup
  `globalName`) is the intended public global alongside `__COCPIT__`.

## Process

- [ ] **OQ-10 — Implementation gap vs brief.** The scaffold predates this
  brief: engine is not yet on Hono, `mainDomain`/`identify`/canonical
  injection are missing. **Proposal:** treat `17-ROADMAP.md` v0.1 as the
  alignment plan; next session ports `core` to Hono first.
- [ ] **OQ-11 — Session-1 spec deviations (resolved, recorded).**
  - `turbo.json` uses `"tasks"` not `"pipeline"` — Turbo 2.x renamed the
    field and errors on `pipeline`.
  - `.mjs` config files excluded from cosmiconfig `searchPlaces` —
    `cosmiconfigSync` cannot load ESM synchronously.
  - Stale scaffold packages (`core`, `sdk`, `react`, `cli`, `apps/*`,
    `examples/*`) had `build`/`typecheck`/`test`/`dev` scripts removed so
    `turbo build`/`typecheck` stay green until they are rebuilt per the
    brief. Restore scripts when each package is re-implemented.

## Core engine (Session 2)

- [ ] CF-native `HTMLRewriter` tests — deferred to session 4 (needs miniflare).
- [ ] CSS `<link>` and `<style>` content rewriting (external CSS) — deferred to session 5.
- [ ] JS asset path rewriting — deferred to session 5.
- [ ] Request timeout in `proxyRequest` — deferred (needs per-runtime AbortController wiring).
- [ ] Redirect handling — pass-through only for now, revisit if a tool breaks.
- [ ] Session/cookie domain scoping across main + subdomain — needs design pass.

## SDK & collector (Session 3)

- [ ] Retry with exponential backoff for failed `sendEvents` batches.
- [ ] Cross-tab session continuity (localStorage + BroadcastChannel).
- [ ] Server-side event validation schema (currently shallow).
- [ ] Rate limiting on the collector endpoint.
- [ ] Consent management (GDPR/CCPA opt-in flow).
- [ ] PII redaction helper for `track()` props.
- [ ] `data-cocpit-ignore` selector spec — document in SDK README.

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


## Owner disposition — S06 (2026-12-04)
D01 automatic SDK injection (explicit host integration remains); D02 arbitrary custom HTML injection; D03 generic authentication/CORS middleware; D04 CLI live deploy (prepare-only retained); D05 automatic SSRF protection beyond existing operator-owned upstream policy; D06 full JavaScript rewriting (limited current support); D07 general-purpose caching; D08 production analytics backend (local/dev dashboard retained). Deferred, not implemented or accepted as production features. No source changes authorized.
Historical questions remain for future product scope, not blockers to the owner-authorized current integration. Live verification remains an outstanding production gate. See the integrated main freeze linked above.
