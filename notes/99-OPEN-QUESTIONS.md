> Purpose: Aggregated open questions from project/19-OPEN-QUESTIONS.md organized by urgency.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Open Questions

Aggregated from `project/19-OPEN-QUESTIONS.md` without resolving or closing items.

## Blocking

- [ ] **Lockfile & offline CI verification (from Phases 02-03):** `pnpm install` must run in an environment with npm registry access to update `pnpm-lock.yaml` and verify `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm typecheck`, and `pnpm --filter @cocpit/sdk size` before Phase 04 begins.

## Blocking — pre-Phase-04

- [ ] `pnpm install && pnpm build && pnpm test && pnpm lint && pnpm typecheck && pnpm --filter @cocpit/sdk size` — **Blocked / Failed pre-session check:** Outbound internet access and package installation are disabled on the sandbox VM, and `pnpm-lock.yaml` has not yet been updated for Phases 02-03 dependencies (`hono`, `@hono/node-server`, `cheerio`, `@cloudflare/workers-types`, `wrangler`, `size-limit`, `@size-limit/preset-small-lib`). Run these commands in an online environment and push the updated `pnpm-lock.yaml` before starting Phase 04.

## Per-phase

- [ ] **OQ-2 — Collect endpoint ownership (Phase 11 / 12):** Built-in `createCollector()` and `onEvents` hook exist; decide configurable webhook/analytics sink options.
- [ ] **OQ-3 — `identify` semantics (Phase 12):** Decide whether `identify({ userId?, traits? })` attaches identity to queued events or remains in-session only.
- [ ] **OQ-4 — Default route behavior (Phase 11):** Unmatched paths return 404 today; decide optional `fallback.target` route for v0.2.
- [ ] **OQ-6 — `srcset` rewriting parity (Phase 07):** Verify comma-separated `srcset` rewriting parity under `miniflare`.
- [ ] **OQ-7 — Absolute-URL links in HTML (Phase 06):** Decide whether `<a href>` pointing to upstream origin should rewrite to `mainDomain`.
- [ ] **OQ-8 — SPA framework coverage (Phase 08):** Verify `CocpitProvider` and pageview tracking in `examples/nextjs-app` (App Router).
- [ ] **OQ-9 — IIFE global name (Phase 08):** Confirm `window.Cocpit` alongside `window.__COCPIT__` in browser tests.
- [ ] **CF-native `HTMLRewriter` tests (Phase 07):** Deferred until `miniflare` test harness is added.
- [ ] **CSS `<link>` and `<style>` content rewriting (Phase 06):** External CSS rewriting deferred from Phase 02.
- [ ] **JS asset path rewriting (Phase 06):** Best-effort JS bundle path rewriting deferred from Phase 02.
- [ ] **Request timeout in `proxyRequest` (Phase 11):** Needs per-runtime `AbortController` wiring.
- [ ] **Redirect handling (Phase 11):** Currently pass-through (`redirect: "manual"`); revisit `Location` header rewriting if tools break.
- [ ] **Session/cookie domain scoping (Phase 12):** Cookie scoping across main domain and subdomain needs security design pass.
- [ ] **Retry with exponential backoff for `sendEvents` (Phase 11):** Currently fire-and-forget.
- [ ] **Server-side event validation schema (Phase 12):** Currently shallow (`id`, `type`, `ts`) in `createCollector()`.
- [ ] **Rate limiting on collector endpoint (Phase 12):** Protect collector against event flooding.

## Long-tail

- [ ] **OQ-1 — `mainDomain` field:** Implemented as required `string` URL in `@cocpit/config` and `@cocpit/types`; keep checkbox open until v0.1 audit.
- [ ] **OQ-5 — WebSocket/SSE proxying:** Deferred to v1.0 evaluation.
- [ ] **OQ-10 — Implementation gap vs brief:** Being closed sequentially across Phases 02-15.
- [ ] **OQ-11 — Session-1 spec deviations:** `turbo.json` uses `tasks`, `.mjs` configs excluded from `cosmiconfigSync`, stale scripts emptied until rebuilt.
- [ ] **Cross-tab session continuity:** `localStorage` + `BroadcastChannel` (out of v0.1 scope).
- [ ] **Consent management:** GDPR/CCPA opt-in flow.
- [ ] **PII redaction helper:** Optional redaction helper for `track()` properties.
- [ ] **`data-cocpit-ignore` selector spec:** Document full selector behavior in SDK docs.
