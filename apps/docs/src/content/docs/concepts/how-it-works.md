---
title: How It Works
description: Full Cocpit request lifecycle from browser through engine to upstream origin.
---

Cocpit sits in front of your main domain as a Hono application, matching path prefixes to independent upstream origins and rewriting responses so browsers never see upstream domains.

## Request lifecycle

```text
Browser                vib.tools (Engine)              grouper.vib.tools
   |                          |                                |
   | GET /tools/grouper       |                                |
   |------------------------->|                                |
   |                          | resolveRoute(pathname)         |
   |                          | proxyRequest(targetUrl)        |
   |                          |------------------------------->|
   |                          |                                |
   |                          |   HTML / CSS / JS response     |
   |                          |<-------------------------------|
   |                          | applyRewriters()               |
   |<-------------------------|                                |
   |   native page            |                                |
   |                          |                                |
   | POST /api/cocpit/collect |                                |
   |------------------------->| createCollector()              |
```

1. **Receive request:** `createEngine()` receives the incoming `Request` on the main domain.
2. **Resolve route:** `resolveRoute()` finds the longest matching `ToolRoute` prefix; unmatched paths return `404 ROUTE_NOT_FOUND`.
3. **Proxy upstream:** `proxyRequest()` strips hop-by-hop headers, sets `x-forwarded-host` / `x-forwarded-proto`, and fetches with `redirect: "manual"`.
4. **Rewrite response:** For `GET` requests with unencoded text bodies, `applyRewriters()` runs `rewriteHtml`, `rewriteCss`, or `rewriteSourcemapComment` based on `Content-Type`.
5. **Collect SDK events:** `@cocpit/sdk` posts batched events to the same-origin collector endpoint (`createCollector()` or `onEvents`).

Next: [Routing](/concepts/routing/) and [Rewriting](/concepts/rewriting/).
