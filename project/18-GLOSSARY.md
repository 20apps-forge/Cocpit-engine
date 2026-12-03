> Purpose: Definitions of every term used across the Cocpit brief.

# 18 — Glossary

| Term | Definition |
| --- | --- |
| **Engine** | The `@cocpit/core` runtime that receives requests, routes them, proxies upstream, and rewrites responses. Created via `createEngine()`. |
| **Route** | A mapping `{ path, target, rewrite? }` in `cocpit.config.ts`. `path` is a URL prefix; `target` is the upstream origin. |
| **Target / Upstream** | The real origin a route proxies to (e.g. `https://grouper.vib.tools`). |
| **Main domain** | The public-facing domain users see (e.g. `vib.tools`). All canonical URLs point here. |
| **Rewriter** | Module that transforms upstream HTML/CSS/JS so asset URLs resolve under the main domain. HTML via `HTMLRewriter` (CF) or cheerio (Node); CSS/JS via string rewriting. |
| **Adapter** | Runtime-specific strategy selected by `adapter` config or auto-detection: `cloudflare`, `node`, `bun`, `deno`. |
| **SDK** | `@cocpit/sdk` — browser tracker reporting pageview/click/error/custom events. Ships ESM, CJS, and IIFE builds. |
| **SDK Proxy / Same-Origin Pattern** | SDK always POSTs events to a same-origin endpoint on the main domain; the engine forwards them — zero CORS for any client language. |
| **Canonical URL** | `<link rel="canonical">` injected into proxied HTML pointing at the main-domain URL — consolidates SEO authority. |
| **Base path / assetBase** | The URL prefix under which a tool's assets are served through Cocpit (e.g. `/tools/grouper`). |
| **IIFE build** | Self-executing script bundle for `<script>` tags; auto-reads `window.__COCPIT__`; must be < 15 KB gz. |
| **`window.__COCPIT__`** | Global config object the IIFE SDK reads (endpoint, siteKey, sampleRate, trackOptions). |
| **collect endpoint** | Same-origin URL (e.g. `/api/cocpit/collect`) that receives batched SDK events. |
| **siteKey** | Public identifier attached to events for multi-site/multi-tenant attribution. |
| **sampleRate** | 0–1 fraction of events actually sent; `1` = everything. |
| **cosmiconfig** | Library that auto-discovers `cocpit.config.*` / `.cocpitrorc` / package.json key. |
| **Changeset** | Versioned release note file required for any publishable-package change. |
| **Monorepo** | pnpm workspace + Turborepo repo containing all `@cocpit/*` packages, apps, examples. |
| **Persona** | One of three user roles: Engine Operator, Tool Developer, End User — see [03-AUDIENCE.md](./03-AUDIENCE.md). |
| **Non-goal** | Explicitly excluded scope — see [13-NON-GOALS.md](./13-NON-GOALS.md). |
