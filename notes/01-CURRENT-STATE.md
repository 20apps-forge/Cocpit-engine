> Purpose: Factual snapshot of the repository's current packages, examples, apps, tooling, deferrals, and command verification status.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Current State

Snapshot based on branch `feat/sdk` (head commit `0394b4d`, following `feat/core-engine` and `main` commit `7e942fc`).

## Section A — Packages

| Package | Version | Status | What it exports | Test count | Gaps |
| --- | --- | --- | --- | --- | --- |
| `@cocpit/types` | `0.0.0` | DONE | `ToolRoute`, `SdkOptions`, `CocpitConfig`, `RuntimeKind`, `BaseEvent`, `PageviewEvent`, `ClickEvent`, `ErrorEvent`, `CustomEvent`, `CocpitEvent`, `ToolMeta`, `ToolContext` | 0 (types-only) | None |
| `@cocpit/config` | `0.0.0` | DONE | `defineConfig`, `loadConfig`, `loadConfigOrNull`, `CocpitConfigNotFoundError`, `CocpitConfigSchema`, `ToolRouteSchema`, `SdkOptionsSchema`, `parseConfig`, `applyEnvOverrides` | 12 (`schema.test.ts`) | `.mjs` configs excluded (cosmiconfigSync limitation, OQ-11) |
| `@cocpit/core` | `0.0.0` | DONE-WITH-GAPS | `createEngine`, `createCollector`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `createConsoleLogger`, `noopLogger`, `joinUrl`, `stripPrefix`, `matchesPath`, errors; `./node` (`serveNode`); `./cloudflare` (`createWorkerHandler`) | 26 written (`utils.test.ts`, `router.test.ts`, `rewrite.test.ts`, `collector.test.ts`) | Pending `pnpm install` + build/test/lint/typecheck/dist-grep verification; CF-native `HTMLRewriter` tests deferred (Phase 07) |
| `@cocpit/sdk` | `0.0.0` | DONE-WITH-GAPS | `CocpitClient`, `init`, `track`, `identify`, `pageview`, `flush`, `destroy`, `version`, event types; `./auto` IIFE auto-init | 18 written (`config.test.ts`, `queue.test.ts`, `transport.test.ts`) | Pending `pnpm install` + build/size-limit/test/lint/typecheck/dist-grep verification |
| `@cocpit/react` | `0.0.0` | PLANNED (pre-brief scaffold) | `CocpitProvider`, `useTrack`, `useToolRoute` (stale scaffold, scripts emptied) | 0 | Needs rewrite against `@cocpit/sdk` v0 API in Phase 04 |
| `@cocpit/cli` | `0.0.0` | PLANNED (pre-brief scaffold) | `init`, `add-route`, `dev`, `deploy` (stale scaffold, scripts emptied) | 0 | Needs rewrite against `@cocpit/config` and `@cocpit/core` in Phase 05 |

## Section B — Examples

| Example | Location | Language/Platform | Runnable today? | Verified locally? |
| --- | --- | --- | --- | --- |
| `@cocpit-examples/cloudflare-worker` | `examples/cloudflare-worker` | TypeScript / Cloudflare Workers | Pending `pnpm install` | No (pending registry access) |
| `@cocpit-examples/node-express` | `examples/node-express` | TypeScript / Node.js (`>=20`) | Pending `pnpm install` | No (pending registry access) |
| PHP site | `examples/php-site` | PHP 8+ / Browser IIFE | Yes (`php -S localhost:8000`, uses CDN placeholder URL until SDK built) | No (user runs PHP) |
| Next.js app | `examples/nextjs-app` | TypeScript / Next.js | No (pre-brief scaffold, scripts emptied) | No (Phase 08) |
| Docker / VPS | `examples/docker-vps` | Docker / Node.js | No (pre-brief scaffold, config outdated) | No (Phase 08) |
| Coolify | `examples/coolify` | Coolify / Docker | No (placeholder docs) | No (Phase 08) |

## Section C — Apps

| App | Location | Purpose | Status |
| --- | --- | --- | --- |
| `@cocpit/docs` | `apps/docs` | Documentation site (Next.js 15 + React 19) | Pre-brief scaffold (`scripts: {}`); Phase 09 |
| `@cocpit/playground` | `apps/playground` | Local dev route harness (Vite 6) | Pre-brief scaffold (`scripts: {}`); Phase 10 |

## Section D — Root tooling

| Tool | Configured? | Version | Notes |
| --- | --- | --- | --- |
| pnpm | Yes | `9.15.0` | Workspaces (`packages/*`, `apps/*`, `examples/*`); `pnpm-lock.yaml` needs update for Phases 02-03 deps |
| Turbo | Yes | `^2.2.3` | `turbo.json` uses `tasks` (Turbo 2.x) |
| Biome | Yes | `^1.9.4` | Double quotes, 2-space indent, `lineWidth: 100`, `tsconfig.base.json` ignored |
| Changesets | Yes | `^2.27.9` | `.changeset/config.json` (`access: restricted`, `ignore: ["apps/*", "examples/*"]`) |
| Vitest | Yes | `^2.1.2` | Root `vitest.config.ts` includes `packages/*/src/**/*.test.ts` |
| TypeScript | Yes | `^5.6.3` | Strict base config (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`) |
| Node | Yes | `>=20` | Required engine in root `package.json` |

## Section E — Known deferrals

| Item | Reason deferred | Which phase will resolve | Phase file |
| --- | --- | --- | --- |
| OQ-2: Collect endpoint ownership | Built-in `createCollector()` + `onEvents` added; sink/webhook config deferred | Phase 11 / 12 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| OQ-3: `identify` persistence | In-memory only in Phase 03; cross-tab / persistence deferred | Phase 12 | [`phase-12-security-and-auth.md`](./phases/phase-12-security-and-auth.md) |
| OQ-4: Default route fallback | 404 by default in Phase 02; optional fallback deferred | Phase 11 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| OQ-5: WebSocket/SSE proxying | Out of v0.1 scope | Deferred past v0.1 | [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md) |
| OQ-6: `srcset` rewriting parity | Best-effort added in Phase 02; CF parity tests needed | Phase 07 | [`phase-07-cf-native-rewriter-tests.md`](./phases/phase-07-cf-native-rewriter-tests.md) |
| OQ-7: Absolute `<a href>` rewriting | Rewrites root-relative only in Phase 02 | Phase 06 | [`phase-06-full-css-js-rewriting.md`](./phases/phase-06-full-css-js-rewriting.md) |
| OQ-8: SPA framework coverage | Needs Next.js App Router verification | Phase 08 | [`phase-08-example-expansion.md`](./phases/phase-08-example-expansion.md) |
| OQ-9: IIFE `window.Cocpit` global | Attached in `src/auto.ts`, needs browser verification | Phase 08 | [`phase-08-example-expansion.md`](./phases/phase-08-example-expansion.md) |
| CF-native `HTMLRewriter` tests | Requires `miniflare` | Phase 07 | [`phase-07-cf-native-rewriter-tests.md`](./phases/phase-07-cf-native-rewriter-tests.md) |
| External CSS & JS asset rewriting | Excluded from Phase 02 scope | Phase 06 | [`phase-06-full-css-js-rewriting.md`](./phases/phase-06-full-css-js-rewriting.md) |
| Per-runtime `proxyRequest` timeout | Needs `AbortController` wiring | Phase 11 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| Redirect `Location` rewriting | Pass-through only in Phase 02 | Phase 11 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| Cookie domain scoping | Needs security design pass | Phase 12 | [`phase-12-security-and-auth.md`](./phases/phase-12-security-and-auth.md) |
| SDK retry with exponential backoff | Fire-and-forget in Phase 03 | Phase 11 | [`phase-11-production-hardening.md`](./phases/phase-11-production-hardening.md) |
| Collector validation, rate limit, HMAC | Shallow validation only in Phase 03 | Phase 12 | [`phase-12-security-and-auth.md`](./phases/phase-12-security-and-auth.md) |

## Section F — Verified commands & known failures

### Verified in Session 1 (`main` commit `7e942fc`, `@cocpit/types` + `@cocpit/config`)

| Command | Expected output | Last verified |
| --- | --- | --- |
| `pnpm install` | Installs workspace projects with no peer warnings | 2026-12-03 (Session 1, `7e942fc`) |
| `pnpm --filter @cocpit/types build` | Emits `dist/index.{js,cjs,d.ts}` | 2026-12-03 (Session 1, `7e942fc`) |
| `pnpm --filter @cocpit/config build` | Emits `dist/*` | 2026-12-03 (Session 1, `7e942fc`) |
| `pnpm test` | 12/12 config tests pass | 2026-12-03 (Session 1, `7e942fc`) |
| `pnpm lint` | 0 Biome errors | 2026-12-03 (Session 1, `7e942fc`) |
| `pnpm typecheck` | Pass | 2026-12-03 (Session 1, `7e942fc`) |

### Section F — Known failures / unverified on `feat/sdk`

| Command | Error / Blocker | Which phase will fix / verify |
| --- | --- | --- |
| `pnpm install` (on `feat/core-engine` and `feat/sdk`) | `pnpm-lock.yaml` is out of date for newly added dependencies (`hono`, `@hono/node-server`, `cheerio`, `@cloudflare/workers-types`, `wrangler`, `size-limit`, `@size-limit/preset-small-lib`); not run in offline sandbox | Must run `pnpm install` in an online environment before Phase 04 |
| `pnpm build && pnpm test && pnpm lint && pnpm typecheck` (on `feat/sdk`) | Not yet executed after Phase 02 and Phase 03 commits due to offline sandbox | Pre-session check of Phase 04 (or dedicated verification pass) |
| `pnpm --filter @cocpit/sdk size` | Not yet executed | Pre-session check of Phase 04 (or dedicated verification pass) |
