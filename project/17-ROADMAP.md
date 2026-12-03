> Purpose: Versioned roadmap — v0.1 MVP through v1.0, each with deliverables and definition of done.

# 17 — Roadmap

## v0.1 — MVP (Definition of Done)

**Goal:** one real tool proxied end-to-end on Cloudflare Workers; same code on Node.

Deliverables:

- [ ] `@cocpit/core` on **Hono**: `createEngine()` with router + proxy +
      middleware chain (CORS/auth/logger).
- [ ] Rewriters: HTML (canonical + SDK injection + asset URLs), CSS `url()`,
      JS best-effort; streaming `HTMLRewriter` on CF, cheerio on Node.
- [ ] Redirect `Location` rewriting to main domain.
- [ ] `@cocpit/config` cosmiconfig + zod + `COCPIT_*` env overrides.
- [ ] `@cocpit/sdk` ESM/CJS/IIFE: pageview, click, error, custom; beacon
      transport; < 15 KB gz IIFE.
- [ ] SDK `identify` API (see OQ-3).
- [ ] Collect endpoint in engine accepting batched events (forward/store
      pluggable — no built-in DB).
- [ ] `@cocpit/cli`: `init`, `add-route`, `dev`, `deploy` working.
- [ ] `@cocpit/react`: provider + hooks.
- [ ] Examples runnable: cloudflare-worker, node-express, nextjs-app,
      php-site, docker-vps (+ coolify doc).
- [ ] CI green: lint + typecheck + test + build.
- [ ] `docs/` covers all briefs; this `project/` folder complete.

## v0.2 — Hardening

- [ ] Edge caching strategy for static assets per route.
- [ ] Request/response header allowlist controls per route.
- [ ] SDK: session-level aggregation, `identify` persistence, opt-out API.
- [ ] Collector reference implementation (e.g. Workers Analytics Engine or
      user-provided webhook).
- [ ] `cocpit doctor` CLI command (config validation + connectivity checks).

## v0.3 — Ecosystem

- [ ] Framework adapters: Next.js `basePath` helper, Laravel/Express/Django
      mount guides (docs only).
- [ ] Multi-tenant single-engine mode (route groups per site key).
- [ ] Playground app (`apps/playground`) live route tester.
- [ ] Docs site (`apps/docs`) rendering all briefs.

## v1.0 — Stable

- [ ] All packages at 1.0.0 with stable public APIs (TSDoc complete).
- [ ] Public npm publish path decided (GitHub Packages private → optional
      public mirror).
- [ ] WebSocket proxying evaluated (only if demanded — see OQ-5).
- [ ] Performance audit vs [14-CONSTRAINTS.md](./14-CONSTRAINTS.md) targets.
- [ ] Security review: header stripping, auth, SSRF guards on `target`.
