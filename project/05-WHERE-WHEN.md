> Purpose: Deployment environments, runtime compatibility matrix, and fit/no-fit guidance.

# 05 — Where & When

## Deployment environments

| Environment | Adapter | Status | Notes |
| --- | --- | --- | --- |
| Cloudflare Workers | `cloudflare` | Primary target | Native `HTMLRewriter`, global edge |
| Node.js (≥20) | `node` | Supported | `@hono/node-server`, Docker/VPS/Coolify |
| Bun | `bun` | Best-effort | Via Hono adapter |
| Deno | `deno` | Best-effort | Via Hono adapter |

The engine is built on **Hono**, so the same code runs on all four. Node-only
APIs must live in `packages/core/src/adapters/node.ts`, never in the main
entry (see [14-CONSTRAINTS.md](./14-CONSTRAINTS.md)).

## Client-side environments (SDK consumers)

Any site that can serve a `<script>` tag or npm package:

- Next.js / React (use `@cocpit/react`)
- Express / Node backends serving HTML
- PHP, Python/Django/Flask, Rails, WordPress — via IIFE script tag
- Static sites — via IIFE script tag

## When Cocpit fits

- Owner controls the main domain DNS and can deploy an edge/worker or a
  reverse proxy in front of it.
- Tools are independently deployable HTTP services.
- SEO consolidation and ad-network compliance matter.
- Cross-tool analytics are wanted without merging codebases.

## When Cocpit does NOT fit

- Single-domain site with no cross-origin tools — no benefit.
- Tools that require cookies/auth scoped to their own domain (SameSite
  constraints may break sessions through a proxy) — verify before adopting.
- Very large request/response bodies beyond the runtime's limits
  (e.g. file uploads through CF Workers).
- Teams that need to merge build pipelines — Cocpit deliberately does not do
  this ([13-NON-GOALS.md](./13-NON-GOALS.md)).
- Real-time/WebSocket-heavy tools — proxying WS is out of scope for v0.1.

## Runtime compatibility matrix (engine)

| Feature | CF Workers | Node | Bun | Deno |
| --- | --- | --- | --- | --- |
| Path routing | ✅ | ✅ | ✅ | ✅ |
| Reverse proxy | ✅ | ✅ | ✅ | ✅ |
| HTML rewrite (streaming) | ✅ HTMLRewriter | ✅ cheerio | ✅ cheerio | ✅ cheerio |
| CSS/JS rewrite | ✅ | ✅ | ✅ | ✅ |
| SDK injection | ✅ | ✅ | ✅ | ✅ |
| Middleware (CORS/auth/logger) | ✅ | ✅ | ✅ | ✅ |
