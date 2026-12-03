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
