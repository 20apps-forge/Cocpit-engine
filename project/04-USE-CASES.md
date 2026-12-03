> Purpose: Real-world usage scenarios with concrete before/after for each.

# 04 — Use Cases

## UC-1 — Indie dev with 3 tools on 3 domains

**Before:** `grouper.vib.tools`, `html.vibid.my`, `seo.vib.tools` — three
subdomains, three analytics properties, fragmented Google ranking, users
bookmark different domains.

**After:** one `cocpit.config.ts` on `vib.tools` routes `/tools/grouper`,
`/tools/html`, `/tools/seo` to the real origins. All content serves from
`vib.tools`, canonical URLs point there, one analytics stream via the SDK.
Each tool still works on its own domain.

## UC-2 — SaaS platform consolidating micro-tools

**Before:** each micro-tool is a separate deployable with its own domain;
marketing site can't embed them without iframes (AdSense rejects).

**After:** tools stay independently deployable; Cocpit edge layer serves them
under `app.brand.com/tools/*` natively. Ad crawlers see full HTML on the main
domain.

## UC-3 — Agency managing client tool suites

**Before:** per-client subdomains with duplicated nav, no shared analytics.

**After:** one engine instance per client (or one multi-tenant config);
shared SDK events give cross-tool funnels in one collector endpoint.

## UC-4 — Tool developer embedding analytics only

**Before:** tool on its own domain wants unified analytics with the platform.

**After:** developer adds one `<script>` tag (IIFE SDK) or `@cocpit/sdk` npm
import; events flow same-origin through the engine — no CORS, no backend work.

## UC-5 — Static/PHP site participating in a Cocpit network

**Before:** a PHP brochure site can't run a Node engine.

**After:** site includes the IIFE SDK script; events post to the main domain's
`/_cocpit/collect`-style endpoint. See [12-EXAMPLES.md](./12-EXAMPLES.md).

## When Cocpit does NOT fit

See [05-WHERE-WHEN.md](./05-WHERE-WHEN.md) — e.g. single-domain sites,
tools that require their own auth domain cookies, or teams needing
request-body sizes beyond edge limits.
