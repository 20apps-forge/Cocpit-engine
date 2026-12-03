> Purpose: Running chronological log of every phase session.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Implementation Changelog Brief

## Entry template

```markdown
## <YYYY-MM-DD> — Phase <NN>: <name>
- Session goal: <one line>
- Delivered: <bullets>
- Not delivered (deferred): <bullets>
- New open questions: <bullets, links to 99>
- Next phase recommended: phase-XX
```

---

## 2026-12-03 — Phase 00: Project brief (BACKFILLED)
- Session goal: Establish the A-Z single-source-of-truth project brief under `project/`.
- Delivered: `project/00-INDEX.md` through `project/20-CHANGELOG-BRIEF.md`, root `README.md` update, `project/logs/2026-12-03_project-brief.md`.
- Not delivered (deferred): Code implementation (deferred to Phases 01-15).
- New open questions: `OQ-1` through `OQ-10` in `project/19-OPEN-QUESTIONS.md` (aggregated in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md)).
- Next phase recommended: `phase-01`

## 2026-12-03 — Phase 01: Workspace foundation (BACKFILLED)
- Session goal: Align root workspace tooling and implement `@cocpit/types` and `@cocpit/config`.
- Delivered: Root `turbo.json`, `tsconfig.base.json`, `biome.json`, `vitest.config.ts`, `@cocpit/types`, `@cocpit/config` (zod + cosmiconfigSync + env overrides + 12 unit tests).
- Not delivered (deferred): `.mjs` config support (cosmiconfigSync limitation).
- New open questions: `OQ-11` in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-02`

## 2026-12-03 — Phase 02: Core engine (BACKFILLED)
- Session goal: Implement `@cocpit/core` on Hono with CF/Node adapters, HTML rewriter, unit tests, and two runnable examples.
- Delivered: `packages/core/src/*` (`createEngine`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `createWorkerHandler`, `serveNode`, `createConsoleLogger`), 21 unit tests, `examples/cloudflare-worker`, `examples/node-express`, `.changeset/core-engine.md` (PR #1 on `feat/core-engine`).
- Not delivered (deferred): Local/CI `pnpm install` + build/test/lint verification (offline sandbox); CF-native `HTMLRewriter` tests; external CSS/JS rewriting; request timeouts.
- New open questions: 6 Session 2 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-03`

## 2026-12-03 — Phase 03: Browser SDK (BACKFILLED)
- Session goal: Implement `@cocpit/sdk`, `createCollector()` in `@cocpit/core`, and `examples/php-site`.
- Delivered: `packages/sdk/src/*` (`CocpitClient`, singleton API, `auto.ts` IIFE, `Queue`, `sendEvents`, `getSession`, pageview/click/error trackers, 18 unit tests, `size-limit` config), `createCollector()` + `onEvents` hook + 7 collector tests in `@cocpit/core`, `examples/php-site`, `project/11-SDK-REFERENCE.md` (PR #2 on `feat/sdk`).
- Not delivered (deferred): Local/CI `pnpm install` + build/size-limit/test/lint verification (offline sandbox); retries with backoff; cross-tab session continuity.
- New open questions: 7 Session 3 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-04`

## 2026-12-03 — Phase 04: React Bindings
- Session goal: Implement `@cocpit/react` with `CocpitProvider`, `useCocpit`, `useTrack`, `usePageview`, `useIdentify`, `useToolRoute`, unit tests, and README.
- Delivered: `packages/react/**` directly on `main` (`CocpitProvider`, 5 hooks, 14 unit tests across 4 files, `README.md`, `.changeset/react-bindings.md`, `project/07-FEATURES.md` update).
- Not delivered (deferred): RSC variant (logged in `99-OPEN-QUESTIONS.md`); `pnpm install`/test/build verification (skipped per user instruction).
- New open questions: React Server Components variant, `<CocpitProvider>` global-singleton alternative, React 19 concurrent features ([`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md)).
- Next phase recommended: `phase-05`

## 2026-12-03 — Phase 05: CLI
- Session goal: Implement `@cocpit/cli` with `init`, `add-route`, `dev`, `prepare` (prepare-only, no deploy).
- Delivered: `packages/cli/**` directly on `main` (zero-external-dep CLI using `node:util` `parseArgs`, 7 bundled `.tpl` templates, `insertRouteIntoTS` heuristic, 6 unit/integration test files, `README.md`, `.changeset/cli-package.md`, `project/07-FEATURES.md` update).
- Not delivered (deferred): Interactive prompts (deferred); `pnpm install`/test/build verification (skipped per user instruction).
- New open questions: Interactive prompts for `init`, `cocpit upgrade`/`doctor`, `ts-morph` evaluation, Windows path handling ([`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md)).
- Next phase recommended: `phase-06`

## 2026-12-03 — Phase 06: Full CSS/JS Rewriting
- Session goal: Complete HTML asset rewriting (`srcset`, `preload`/`modulepreload`, inline `<style>`) and add `rewriteCss`, `rewriteSourcemapComment`, and `applyRewriters`.
- Delivered: `packages/core/src/rewrite/{css,sourcemap}.ts`, extended `html.ts` and `engine.ts`, unit tests (`html.test.ts`, `css.test.ts`, `sourcemap.test.ts`, `engine.test.ts`), `examples/node-express/__tests__/integration.test.ts` + fixtures, `packages/core/README.md` limitations, `.changeset/css-js-rewriting.md`, `project/07-FEATURES.md` update.
- Not delivered (deferred): JS source rewriting, decompression of encoded bodies, caching, minification; `pnpm install`/test/build verification (skipped per user instruction).
- New open questions: 6 Phase 06 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-07`

## 2026-12-03 — Phase 07: CF-native rewriter parity
- Session goal: Add `miniflare`-based CF vs Node parity test harness, 13 fixtures, `PARITY.md`, and docs.
- Delivered: `packages/core/test/helpers/{miniflare,node-rewrite}.ts`, `packages/core/test/fixtures/rewrite/*` (13 fixtures + `index.json`), `rewriter-worker.mjs`, `src/rewrite/parity.test.ts`, `PARITY.md`, `packages/core/README.md` parity section, `.changeset/cf-parity.md`.
- Divergences found: Pending `miniflare` execution (0 documented so far; see `packages/core/PARITY.md`).
- Not delivered (deferred): `.github/workflows/ci.yml` `parity` job (MCP token lacks `workflow` scope); `pnpm install`/test/build verification (skipped per user instruction).
- New open questions: 4 Phase 07 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-08`

## 2026-12-03 — Phase 08: Example expansion
- Session goal: Implement runnable `examples/nextjs-app`, `examples/docker-vps`, and `examples/coolify` with tests and READMEs.
- Delivered: `examples/nextjs-app/**`, `examples/docker-vps/**`, `examples/coolify/**`, `vitest.config.ts` example test wiring, empty changeset `.changeset/example-expansion.md` (chosen because zero `packages/*` code changed), `project/12-EXAMPLES.md`, `project/07-FEATURES.md`.
- Not delivered (deferred): Real Coolify deployment verification (documentation only); `pnpm install`/test/build verification (skipped per user instruction).
- New open questions: 4 Phase 08 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-09`

## 2026-12-03 — Phase 09: Docs Site
- Session goal: Replace `apps/docs` stub with a buildable Astro Starlight documentation site, auto-generated config reference, and link/content tests.
- Delivered: `apps/docs` with 30 pages, `scripts/generate-config-reference.ts`, `tests/{link-integrity,content-presence}.test.ts`, root `vitest.config.ts` and `README.md` updates, `project/{00-INDEX,12-EXAMPLES}.md` updates, empty changeset `.changeset/docs-site.md` (no package code changed).
- Not delivered (deferred): Deployment to a public URL, i18n, search backend beyond Pagefind; `pnpm install`/build/test verification (skipped per user instruction).
- New open questions: 5 Phase 09 items + missing `.describe()` fields in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-10`

## 2026-12-03 — Phase 10: Playground
- Session goal: Build `apps/playground` local dev harness with deterministic fixture origin, Hono API, presets, 3-tab UI, and tests.
- Delivered: `apps/playground` (Vite 5 + React 18 + TS, `fixture-origin`, `api`, `presets`, `engine`, `vite-plugin`, `Routes`/`Inspector`/`Presets` UI, isolated `IframePreview.tsx`, 3 test files, `README.md`), root `README.md`, `project/{00-INDEX,12-EXAMPLES}.md`, `.changeset/playground-app.md`.
- Not delivered (deferred): `pnpm install`/build/test/typecheck/lint verification (skipped per user instruction).
- New open questions: 5 Phase 10 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-11`

## 2026-12-03 — Phase 11: Production hardening
- Session goal: Harden `@cocpit/core` with timeouts, retries, request-id tracing, structured errors, decompression, and no-op circuit breaker.
- Delivered: `request-id.ts`, `proxy/retry.ts`, `proxy/decompress.ts`, `circuit-breaker.ts`, extended `errors.ts`, `proxy.ts`, `engine.ts`, 6 unit/integration test files, `packages/core/README.md`, `project/07-FEATURES.md`, `.changeset/production-hardening.md`.
- Behavior change: Default 10s timeout now applies to every proxy request (`timeoutMs: 0` to disable).
- Not delivered (deferred): Stateful circuit breaker, streaming rewrites, brotli on CF; `pnpm install`/build/test/lint/typecheck/size verification (skipped per user instruction).
- New open questions: 5 Phase 11 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-12`

## 2026-12-03 — Phase 12: Security and auth
- Session goal: Harden cookie scoping, security header preservation, optional CSP rewriting, and collector/SDK HMAC verification.
- Delivered: `cookies.ts`, `headers.ts`, `collector/hmac.ts`, extended `collector.ts`, `engine.ts`, `@cocpit/types`, `@cocpit/config`, `@cocpit/sdk` HMAC transport, `packages/core/SECURITY.md`, tests, `.changeset/security-and-auth.md`.
- Not delivered (deferred): Rate limiting, CSP nonce generation, server-side event schema; `pnpm install`/build/test/lint/typecheck/size verification (skipped per user instruction).
- New open questions: 6 Phase 12 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-13`

## 2026-12-03 — Phase 13: SDK analytics dashboard
- Session goal: Build `apps/dashboard` local, dev-facing, read-only analytics dashboard over JSONL event storage.
- Delivered: `apps/dashboard` with summary, by-tool, time-series (hand-rolled SVG), top-errors, and recent-events panels; append-only JSONL store; deterministic fixture seeder + CLI script; 4 test files; `README.md`; root `README.md` & `project/` updates; `.changeset/analytics-dashboard.md`.
- Not delivered (deferred): Real backend storage, real-time updates, auth, retention; `pnpm install`/build/test/lint/typecheck verification (skipped per user instruction).
- New open questions: 5 Phase 13 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-14`

## 2026-12-03 — Phase 14: Performance benchmarks
- Session goal: Establish bundle-size, Node cold-start, and Node/CF proxy latency benchmarks and regression guard scripts.
- Delivered: `scripts/bench/` (`size-limit.config.json`, `bundle-size.ts`, `cold-start.node.ts`, `latency.node.ts`, `latency.cf.ts`, `run-all.ts`, `report.ts`, `baselines.json`, `README.md`, `fixtures/*`), `notes/benchmarks/`, `docs/BENCHMARKS.md`, root `package.json` scripts + `tsx`, `project/07-FEATURES.md`, `.changeset/performance-benchmarks.md`.
- Not delivered (deferred): `.github/workflows/bench.yml` (MCP token lacks `workflow` scope), memory benchmarks, high-concurrency load testing; `pnpm build`/`bench:update-baseline`/`bench:report` execution (skipped per user instruction).
- New open questions: 5 Phase 14 items in [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md).
- Next phase recommended: `phase-15`

## 2026-12-03 — Phase 15: v0.1 freeze and audit
- Session goal: Prepare v0.1 audit reports, `CHANGELOG.md`, final root `README.md`, and `.changeset/v0-1-0.md` before final verification.
- Delivered: `notes/audit/{phase-audit-report,public-api-verification,known-issues,freeze-declaration,final-green-run}.md`, `CHANGELOG.md`, `README.md`, `.changeset/v0-1-0.md`, `notes/{02-PHASE-OVERVIEW,09-RISK-REGISTER,99-OPEN-QUESTIONS}.md`.
- Not delivered (deferred): Running the 20-command `final-green-run.md` verification, `pnpm changeset version`, and `git tag v0.1.0` (skipped per user instruction).
- Next step: Run `notes/audit/final-green-run.md` in an online/CI environment, then `pnpm changeset version`.
