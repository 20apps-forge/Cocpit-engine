> Purpose: Full request lifecycle — edge → engine → origin → rewriter → SDK.

# 06 — How It Works

## Request lifecycle

1. **Request arrives** at the main domain, e.g.
   `GET https://vib.tools/tools/grouper/assets/app.js`.
2. **Engine (Hono app)** receives the request. Middleware runs in order:
   CORS preflight → auth → logger.
3. **Router** matches the path prefix (`/tools/grouper`) to a configured
   route and resolves the upstream target (`https://grouper.vib.tools`).
4. **Proxy** forwards the request upstream (method, headers minus
   hop-by-hop, body). Redirects are handled manually so `Location` headers
   can be rewritten to the main domain.
5. **Rewriter** inspects `Content-Type`:
   - `text/html` → HTML rewrite (asset URLs → main-domain paths,
     canonical link injection, SDK snippet injection, optional
     `stripSelectors`).
   - `text/css` → `url()` rewriting.
   - `application/javascript` → best-effort asset path fixing.
6. **Response** returns to the browser as if it came from `vib.tools`.
7. **SDK** (injected or included by the tool) batches events and POSTs them
   to the same-origin endpoint (e.g. `/api/cocpit/collect`), which the
   engine accepts and forwards/stores — zero CORS.

## Sequence diagram

```
Browser                vib.tools (Engine)              grouper.vib.tools
   │                          │                                │
   │ GET /tools/grouper       │                                │
   │─────────────────────────>│                                │
   │                          │ router.match(path)             │
   │                          │ proxy.forward(req)             │
   │                          │───────────────────────────────>│
   │                          │                                │
   │                          │   HTML/CSS/JS response          │
   │                          │<───────────────────────────────│
   │                          │ rewriter (HTMLRewriter/cheerio)│
   │                          │ inject canonical + SDK snippet │
   │<─────────────────────────│                                │
   │   native page on vib.tools                               │
   │                          │                                │
   │ SDK events (batched)     │                                │
   │ POST /api/cocpit/collect │                                │
   │─────────────────────────>│ engine collects/stores         │
```

## Key invariants

- The browser **never** sees the upstream origin in asset URLs.
- `<link rel="canonical">` always points at the main-domain URL.
- SDK traffic is always same-origin → no CORS preflights.
- Upstream tools remain fully functional on their own domains.
