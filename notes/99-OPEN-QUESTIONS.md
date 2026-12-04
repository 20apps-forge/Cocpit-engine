> Purpose: Aggregated open questions from project/19-OPEN-QUESTIONS.md organized by urgency.

> **Current status (S06 owner-authorized integration, 2026-12-04):** Phase 01/02 technical acceptance closed at CI 47232024221. PR #5 merged into main at 926f664c1127e9c69421abc77ab4074ce5011efd. D01–D08 explicitly deferred; independent review requirement replaced by owner authorization. Automatic main CI 47235682442 in progress at freeze observation; external live acceptance pending; production NO-GO. Earlier OPEN/BLOCKED and pre-merge statements below are historical. See [integrated main freeze](BASELINE/2026-12-04_S06_MAIN_INTEGRATION_FREEZE.md). Actual accepted archive status.tsv has 36 successful unique rows (historical summary: 35/35).

> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Open Questions

Aggregated from `project/19-OPEN-QUESTIONS.md` without resolving or closing items.

## Blocking

- [ ] **CI workflow lockfile mode, parity job & bench job (`.github/workflows/{ci,bench}.yml`):** Because development runs directly via GitHub without a local PC, `.github/workflows/ci.yml` (`pnpm install --no-frozen-lockfile`, `size`, `parity` job) and `.github/workflows/bench.yml` (`pnpm bench` + `docs/BENCHMARKS.md` diff guard) need to be committed once by a repo maintainer with `workflow` token scope.

## Blocking — Phase 02/03 verification

- [ ] **Commands:** `pnpm install && pnpm build && pnpm test && pnpm lint && pnpm typecheck && pnpm --filter @cocpit/sdk size`
  - **Error / Blocker:** Verification skipped per user instruction during code-only implementation pass on `main`; requires an online environment or updated `.github/workflows/ci.yml` (`--no-frozen-lockfile`) to execute.

## Config fields missing .describe() — Phase 09

- [ ] `CocpitConfigSchema`: `mainDomain`, `routes`, `sdk`, `meta`
- [ ] `ToolRouteSchema`: `stripPrefix`, `rewriteHtml`, `label`
- [ ] `SdkOptionsSchema`: `endpoint`, `sampleRate`, `autoTrack`

## Per-phase

- [ ] **OQ-2 — Collect endpoint ownership (Phase 11 / 12):** Built-in `createCollector()` and `onEvents` hook exist; decide configurable webhook/analytics sink options.
- [ ] **OQ-3 — `identify` semantics (Phase 12):** Decide whether `identify({ userId?, traits? })` attaches identity to queued events or remains in-session only.
- [ ] **OQ-4 — Default route behavior (Phase 11):** Unmatched paths return 404 today; decide optional `fallback.target` route for v0.2.
- [ ] **OQ-6 — `srcset` rewriting parity (Phase 07):** Verify comma-separated `srcset` rewriting parity under `miniflare`.
- [ ] **OQ-7 — Absolute-URL links in HTML (Phase 06):** Decide whether `<a href>` pointing to upstream origin should rewrite to `mainDomain`.
- [ ] **OQ-8 — SPA framework coverage (Phase 08):** Verify `CocpitProvider` and pageview tracking in `examples/nextjs-app` (App Router).
- [ ] **OQ-9 — IIFE global name (Phase 08):** Confirm `window.Cocpit` alongside `window.__COCPIT__` in browser tests.
- [ ] **CF-native `HTMLRewriter` tests (Phase 07):** Harness & fixtures committed; run `miniflare` suite in CI.
- [ ] **CSS `<link>` and `<style>` content rewriting (Phase 06):** External CSS rewriting implemented; verify in CI.
- [ ] **JS asset path rewriting (Phase 06):** Best-effort JS bundle path rewriting deferred.
- [ ] **Request timeout in `proxyRequest` (Phase 11):** Implemented with `AbortController` (default 10s); verify in CI.
- [ ] **Redirect handling (Phase 11):** Currently pass-through (`redirect: "manual"`); revisit `Location` header rewriting if tools break.
- [ ] **Session/cookie domain scoping (Phase 12):** Implemented 3-mode `Set-Cookie` scoping; verify against live origin tools.
- [ ] **Retry with exponential backoff (Phase 11):** Implemented for `proxyRequest` GET/HEAD; SDK `sendEvents` retry remains open.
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
- [ ] **React Server Components variant for Next.js App Router** (Phase 04).
- [ ] **`<CocpitProvider>` global-singleton alternative** — currently a single instance per provider; if two providers are mounted, second wins (Phase 04).
- [ ] **Support for React 19 concurrent features** (Phase 04).
- [ ] **Interactive prompts for `init`** — `init` currently requires flags or uses defaults (Phase 05).
- [ ] **`cocpit upgrade` / `cocpit doctor` commands** (Phase 05).
- [ ] **`add-route` for `.ts` files uses a regex heuristic** — evaluate `ts-morph` if false positives appear (Phase 05).
- [ ] **Windows path handling in templates** — untested this session (Phase 05).
- [ ] **JS dynamic `import()` / `fetch()` URL rewriting** — breaks some tools; needs AST or runtime shim (Phase 06).
- [ ] **Decompression of `content-encoding: gzip/br` before rewriting** — `DecompressionStream` implemented in Phase 11 (verify `br` on CF Workers).
- [ ] **Sourcemap rewriting can match inside JS string literals** — known limitation (Phase 06).
- [ ] **CSS comment content is not URL-rewritten** — documented limitation (Phase 06).
- [ ] **`<img srcset>` with data URL containing comma** — verify browser-consistent behavior across tools (Phase 06).
- [ ] **`<video poster>`, `<track src>`, `<source src>`** — currently handled by the same attribute list; confirm no regressions observed in the wild (Phase 06).
- [ ] **Miniflare version pin** — revisit every 3 months or on major CF runtime updates (Phase 07).
- [ ] **Parity test coverage for `<video poster>`, `<source srcset>`, `<track src>`, and inline SVG `xlink:href`** — deferred (Phase 07).
- [ ] **Parity under `br` content-encoding** — deferred to Phase 11 (Phase 07).
- [ ] **Long-running parity guard** — re-run on CF runtime version bumps via scheduled CI (Phase 07).
- [ ] **Coolify: "Keep paths as-is" toggle behavior** — needs real-instance verification before Phase 12 (Phase 08).
- [ ] **`docker-vps`: alternate standalone Dockerfile (non-monorepo)** — not shipped; add if requested (Phase 08).
- [ ] **`nextjs-app`: evaluate Next.js Edge runtime compatibility** for the engine route (Phase 08).
- [ ] **Coolify: Traefik-provided TLS renewal** — not covered by example; rely on Coolify defaults (Phase 08).
- [ ] **Docs deployment target and URL** — out of scope for phase-09 (Phase 09).
- [ ] **Anchor-level link checking** — currently only page-level in `link-integrity.test.ts` (Phase 09).
- [ ] **Docs i18n** — deferred (Phase 09).
- [ ] **Versioned docs (`v0.1`, `v0.2` side by side)** — deferred until `v1.0` (Phase 09).
- [ ] **`apps/playground`: Add UI component tests (React Testing Library)** in a follow-up if needed (Phase 10).
- [ ] **`apps/playground`: Support importing/exporting `cocpit.config.ts` directly** from the Routes tab (Phase 10).
- [ ] **`apps/playground`: Support `useNativeRewriter` simulation toggle** in the Inspector tab (Phase 10).
- [ ] **`apps/playground`: Add request/response header inspection panel** alongside diff view (Phase 10).
- [ ] **`apps/playground`: Verify `pnpm --filter @cocpit-playground/playground build`, `test`, and `typecheck` in CI** (Phase 10).
- [ ] **Stateful circuit breaker state machine** (Phase 11).
- [ ] **Streaming decompression + rewriting for bodies > `maxBytes`** (Phase 11).
- [ ] **Brotli decode availability on CF Workers — confirm with a runtime probe test** (Phase 11).
- [ ] **Retry metrics export (observability hook)** (Phase 11).
- [ ] **Timeout override per-route in `ToolRoute` (currently engine-global)** (Phase 11).
- [ ] **Rate limiting on the collector endpoint (state backend required)** (Phase 12).
- [ ] **CSP nonce generation via HTML rewriter** (Phase 12).
- [ ] **Server-side event schema validation (zod schema for `CocpitEvent`)** (Phase 12).
- [ ] **Cross-package HMAC duplication between `@cocpit/core` and `@cocpit/sdk` — evaluate extracting `@cocpit/crypto` when third consumer appears** (Phase 12).
- [ ] **`__Host-` prefix behavior under `scoped-parent` — currently down-scoped to `scoped`; confirm no origin tools break** (Phase 12).
- [ ] **CSP `report-to` and `report-uri` rewrite when target is on origin — deliberately not rewritten; document any breakage** (Phase 12).
- [ ] **Dashboard is dev-only; a production version needs a real backend (database + auth + retention)** (Phase 13).
- [ ] **JSONL append is single-process only; multi-process seeding would need locking** (Phase 13).
- [ ] **PII policy — recommend an explicit warning in `SECURITY.md` if the dashboard ever ingests real events** (Phase 13).
- [ ] **Time-series chart is hand-rolled SVG; evaluate if a lightweight chart lib is worth the bundle cost when a third panel type is added** (Phase 13).
- [ ] **Real-time updates via SSE / WebSocket — deferred** (Phase 13).
- [ ] **Memory benchmarks (RSS, heap) — deferred** (Phase 14).
- [ ] **High-concurrency load testing (`wrk`, `autocannon`) — deferred** (Phase 14).
- [ ] **Cache hit-rate benchmarks once Phase 11 caching lands** (Phase 14).
- [ ] **Benchmark flakiness on CI runners — tolerance may need tuning after 4 weeks of data** (Phase 14).
- [ ] **Baseline update policy — should a baseline update require 2 reviewer approvals?** (Phase 14).

## Surfaced during Phase 15 audit

- [ ] Publishing requires a new phase (Phase 16). See `notes/audit/freeze-declaration.md`.
- [ ] Known issues list (`notes/audit/known-issues.md`) must be re-audited before v0.2.
- [ ] Any `@ts-expect-error` in the codebase must have a tracking item.
- [ ] Baseline drift: re-run `pnpm bench:update-baseline` on a clean CI runner before v0.2 planning.
- [ ] Documentation drift: `apps/docs` must be re-built and re-tested before v0.2 planning.
- [ ] Deferred features list — re-prioritize for v0.2 with explicit scope locks per phase.


## Owner disposition — S06 (2026-12-04)
D01 automatic SDK injection (explicit host integration remains); D02 arbitrary custom HTML injection; D03 generic authentication/CORS middleware; D04 CLI live deploy (prepare-only retained); D05 automatic SSRF protection beyond existing operator-owned upstream policy; D06 full JavaScript rewriting (limited current support); D07 general-purpose caching; D08 production analytics backend (local/dev dashboard retained). Deferred, not implemented or accepted as production features. No source changes authorized.
Historical questions remain for future product scope, not blockers to the owner-authorized current integration. Live verification remains an outstanding production gate. See the integrated main freeze linked above.
