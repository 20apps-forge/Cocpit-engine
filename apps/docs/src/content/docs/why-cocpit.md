---
title: Why Cocpit?
description: Problem statement, before/after comparison, and explicit non-goals.
---

Modern SaaS and tool platforms accumulate tools scattered across subdomains and separate domains (`grouper.vib.tools`, `html.vibid.my`). Cocpit consolidates them under a single main domain without merging codebases or using iframes.

## Problem statement

1. **Fragmented SEO authority:** separate subdomains compete for rankings instead of compounding authority under one domain.
2. **Broken user experience:** visitors bounce between domains, losing navigation consistency and trust.
3. **Ad network rejection:** AdSense and similar networks reject iframe-embedded cross-domain content.
4. **No unified analytics:** cross-tool behavior cannot be observed in one stream without CORS overhead.
5. **Operational sprawl:** every tool requires separate domain wiring and SSL ceremony.

## Before and after

| Area | Before (subdomains / iframes) | After (Cocpit) |
| --- | --- | --- |
| SEO authority | Split across origins | Consolidated under `mainDomain` with `<link rel="canonical">` |
| Ad networks | Iframe-embedded tools rejected | Native HTML served directly on main domain |
| User experience | Cross-domain redirects or iframe chrome | Single cohesive URL tree (`/tools/*`) |
| Analytics | Separate properties or CORS preflights | Same-origin `@cocpit/sdk` -> `createCollector()` |

## Explicit non-goals

Cocpit is not a CMS, not a plugin marketplace, not a build tool, stores no PII by default, and never uses iframe embedding. See [Rewriter Limitations](/limitations/rewriter-limitations/) and [Architecture](/contributing/architecture/).

```ts
// One route entry adds a tool without touching the tool's codebase
export default {
  mainDomain: "https://vib.tools",
  routes: [{ path: "/tools/grouper", target: "https://grouper.vib.tools" }],
};
```
