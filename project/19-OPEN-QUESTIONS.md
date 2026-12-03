> Purpose: Ambiguities found while writing the brief — resolve before implementing.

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
