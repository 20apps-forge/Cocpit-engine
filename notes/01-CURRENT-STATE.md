> Purpose: Factual snapshot of the repository's current packages, examples, apps, tooling, deferrals, and command verification status.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Current State

Snapshot based on `main` after Phase 14 implementation (verification deferred per user instruction).

## Section A — Packages

| Package | Version | Status | What it exports | Test count | Gaps |
| --- | --- | --- | --- | --- | --- |
| `@cocpit/types` | `0.0.0` | DONE-WITH-GAPS | `ToolRoute`, `ToolCookiePolicy`, `SdkOptions`, `CocpitConfig`, `RuntimeKind`, `BaseEvent`, `PageviewEvent`, `ClickEvent`, `ErrorEvent`, `CustomEvent`, `CocpitEvent`, `ToolMeta`, `ToolContext` | 0 (types-only) | Pending `build`/`typecheck` after Phase 12 additions |
| `@cocpit/config` | `0.0.0` | DONE-WITH-GAPS | `defineConfig`, `loadConfig`, `loadConfigOrNull`, `CocpitConfigNotFoundError`, `CocpitConfigSchema`, `ToolRouteSchema`, `SdkOptionsSchema`, `CollectorHmacSchema`, `parseConfig`, `applyEnvOverrides` | 12 (`schema.test.ts`) | Pending `build`/`typecheck` after Phase 12 additions |
| `@cocpit/core` | `0.0.0` | DONE-WITH-GAPS | `createEngine`, `applyRewriters`, `createCollector`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `rewriteCss`, `rewriteSourcemapComment`, `withRetries`, `DEFAULT_RETRY`, `decompressResponse`, `canDecode`, `normalizeEncoding`, `generateRequestId`, `resolveRequestId`, `stampResponse`, `noopCircuitBreaker`, `resolveCookiePolicy`, `rewriteSetCookie`, `preserveSecurityHeaders`, `rewriteCspForPrefix`, `rewriteCspHeaders`, `SECURITY_HEADERS`, `signHmac`, `verifyHmac`, `decodeSecret`, `constantTimeEqual`, `createConsoleLogger`, `noopLogger`, `joinUrl`, `stripPrefix`, `matchesPath`, errors; `./node` (`serveNode`); `./cloudflare` (`createWorkerHandler`) | 115+ written across `utils`, `router`, `collector`, `hmac`, `cookies`, `headers`, `rewrite/*`, `parity`, `request-id`, `retry`, `decompress`, `circuit-breaker`, `proxy`, `engine` | Pending `pnpm install` + build/test/parity/lint/typecheck/size verification |
| `@cocpit/sdk` | `0.0.0` | DONE-WITH-GAPS | `CocpitClient`, `init`, `track`, `identify`, `pageview`, `flush`, `destroy`, `version`, event types, `TransportHmac`; `./auto` IIFE auto-init | 19 written (`config.test.ts`, `queue.test.ts`, `transport.test.ts`) | Pending `pnpm install` + build/size-limit/test/lint/typecheck verification |
| `@cocpit/react` | `0.0.0` | DONE-WITH-GAPS | `CocpitProvider`, `useCocpit`, `useTrack`, `usePageview`, `useIdentify`, `useToolRoute` | 14 written (`__tests__/*.test.tsx`) | Pending `pnpm install` + build/test/lint/typecheck verification |
| `@cocpit/cli` | `0.0.0` | DONE-WITH-GAPS | `cocpit` CLI (`init`, `add-route`, `dev`, `prepare`) | 6 test files (`__tests__/*.test.ts`) | Pending `pnpm install` + build/test/lint/typecheck verification |

## Section B — Examples

| Example | Location | Language/Platform | Runnable today? | Verified locally? |
| --- | --- | --- | --- | --- |
| `@cocpit-examples/cloudflare-worker` | `examples/cloudflare-worker` | TypeScript / Cloudflare Workers | Pending `pnpm install` | No |
| `@cocpit-examples/node-express` | `examples/node-express` | TypeScript / Node.js (`>=20`) | Pending `pnpm install` | No |
| PHP site | `examples/php-site` | PHP 8+ / Browser IIFE | Yes | No |
| Next.js app | `examples/nextjs-app` | TypeScript / Next.js | Pending `pnpm install` | No |
| Docker / VPS | `examples/docker-vps` | Docker / Node.js | Pending `pnpm install` | No |
| Coolify | `examples/coolify` | Coolify / Docker | Pending `pnpm install` | No |

## Section C — Apps

| App | Location | Purpose | Status |
| --- | --- | --- | --- |
| `@cocpit-docs/docs` | `apps/docs` | Astro Starlight documentation site (30 pages) | `DONE-WITH-GAPS` (Phase 09) |
| `@cocpit-playground/playground` | `apps/playground` | Vite 5 + React 18 local dev route/rewriter harness | `DONE-WITH-GAPS` (Phase 10) |
| `@cocpit-dashboard/dashboard` | `apps/dashboard` | Vite + React, dev-only, 4 test files, JSONL storage | `DONE-WITH-GAPS` (Phase 13) |

## Section F — Benchmarks

| Command | Purpose | Current p50 / Status |
| --- | --- | --- |
| `pnpm bench` | Run bundle-size, Node cold-start, Node latency, and CF latency benchmarks | Pending initial CI/online run |
| `pnpm bench:update-baseline` | Capture initial `scripts/bench/baselines.json` values | Pending initial CI/online run |
| `pnpm bench:report` | Regenerate `docs/BENCHMARKS.md` from latest `notes/benchmarks/*.json` | Pending initial CI/online run |
