> Purpose: Immutable scope contract for Cocpit v0.1 — locked decisions, locked APIs, v0.1 DoD, and explicit rejections.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Scope Lock

## Section A — Locked decisions

Every locked decision below traces directly to `project/09-TECH-STACK.md` or `project/02-IDENTITY.md`. Changing any row requires an ADR in `notes/adr/`.

| Decision | Locked value | Rationale | ADR required to change |
| --- | --- | --- | --- |
| Framework | Hono (`^4.6.x`) | Single API on CF Workers, Node, Bun, Deno; Web-standard Request/Response (`project/09-TECH-STACK.md`) | Yes |
| Runtime targets | CF Workers (primary), Node (`>=20`), Bun, Deno | Portable edge-first execution without Express in core (`project/09-TECH-STACK.md`, `project/05-WHERE-WHEN.md`) | Yes |
| Language | TypeScript (ESM-first) | Type safety across monorepo; ESM matches Workers (`project/09-TECH-STACK.md`) | Yes |
| Config file name | `cocpit.config.ts` (plus cosmiconfig variants) | Industry-standard discovery via `cosmiconfig` (`project/09-TECH-STACK.md`, `project/10-CONFIG-REFERENCE.md`) | Yes |
| Config validation | `zod` | Precise runtime errors for operator-facing config (`project/09-TECH-STACK.md`) | Yes |
| Package scope | `@cocpit/*` | Uniform namespace for all packages (`project/02-IDENTITY.md`) | Yes |
| Monorepo tooling | pnpm workspaces + Turborepo | Fast installs, strict isolation, cached pipelines (`project/09-TECH-STACK.md`, `project/02-IDENTITY.md`) | Yes |
| Bundler | `tsup` | Single config emits ESM + CJS + IIFE + `.d.ts` (`project/09-TECH-STACK.md`) | Yes |
| HTML rewriting | `HTMLRewriter` (CF) / `cheerio` (Node fallback) | Streaming on edge; mature fallback elsewhere (`project/09-TECH-STACK.md`) | Yes |
| Testing | `Vitest` | Workspace-wide, fast, ESM-native (`project/09-TECH-STACK.md`) | Yes |
| Lint and format | `Biome` | Single fast tool replacing ESLint + Prettier (`project/09-TECH-STACK.md`) | Yes |

## Section B — Locked APIs

Public APIs that must not break without an ADR:

- **`@cocpit/types`**: `ToolRoute`, `SdkOptions`, `CocpitConfig`, `RuntimeKind`, `BaseEvent`, `PageviewEvent`, `ClickEvent`, `ErrorEvent`, `CustomEvent`, `CocpitEvent`, `ToolMeta`, `ToolContext`.
- **`@cocpit/config`**: `defineConfig(config)`, `loadConfig(cwd?)`, `loadConfigOrNull(cwd?)`, `parseConfig(input)`, `applyEnvOverrides(input)`, `CocpitConfigNotFoundError`.
- **`@cocpit/core`**: `createEngine(opts)`, `createCollector(opts)`, `resolveRoute(pathname, routes)`, `proxyRequest(opts)`, `rewriteHtml(response, ctx)`, `joinUrl`, `stripPrefix`, `matchesPath`, error classes; `./node` (`serveNode`); `./cloudflare` (`createWorkerHandler`).
- **`@cocpit/sdk`**: `CocpitClient`, `init(opts?)`, `track(name, props?)`, `identify(id, traits?)`, `pageview()`, `flush()`, `destroy()`, `./auto` (`window.__COCPIT__` + `window.Cocpit`).
- **`@cocpit/react`** (Phase 04): `CocpitProvider`, `useTrack`, `useToolRoute`.
- **`@cocpit/cli`** (Phase 05): `cocpit init`, `cocpit add-route`, `cocpit dev`, `cocpit deploy` (prepare only).

## Section C — v0.1 acceptance definition

From `project/17-ROADMAP.md`, v0.1 is done when:

- `@cocpit/core` on Hono proxies one real tool end-to-end on Cloudflare Workers and Node.js, including HTML/CSS/JS rewriting and redirect `Location` rewriting.
- `@cocpit/config` loads and validates `cocpit.config.*` with `COCPIT_*` env overrides.
- `@cocpit/sdk` ships ESM/CJS/IIFE (`< 15 KB` gzipped IIFE) with `pageview`, `click`, `error`, `custom`, `identify`, and `createCollector()` ingestion.
- `@cocpit/react` and `@cocpit/cli` are implemented and tested.
- Examples (`cloudflare-worker`, `node-express`, `php-site`, `nextjs-app`, `docker-vps`, `coolify`), `apps/docs`, and `apps/playground` are complete, and `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` are green.

## Section D — Explicit rejections

Any PR that adds any of the following must be rejected (per `project/13-NON-GOALS.md`):

- Any form of iframe-based embedding, `postMessage`-based embedding, or shadow-DOM isolation tricks.
- Any package publishing, npm registry setup, or automated release/version-bump pipeline work.
- Any telemetry, tracking, fingerprinting, geolocation, or PII persistence beyond what `@cocpit/sdk` already does.
- Any change to the locked tech stack (e.g. adding Express inside `@cocpit/core`, adding webpack/rollup/esbuild, adding a second config loader, or adding DB drivers/ORMs).
- Any new external runtime dependency in `@cocpit/core` or `@cocpit/sdk` beyond what `project/09-TECH-STACK.md` allows.
- Any feature not listed in `project/07-FEATURES.md` or `project/17-ROADMAP.md`.
