> Purpose: Full request lifecycle — edge → engine → origin → rewriter → SDK.

# 06 — How It Works

## Request lifecycle

1. **Request arrives** at the main domain, e.g.
   `GET https://vib.tools/tools/grouper/assets/app.js`.
2. **Engine (Hono app)** receives the request and resolves a request ID. The optional collector has its own origin/auth/HMAC policies; a general request middleware chain is not implemented.
3. **Router** matches the path prefix (`/tools/grouper`) to a configured
   route and resolves the upstream target (`https://grouper.vib.tools`).
4. **Proxy** forwards the request upstream (method, headers minus
   hop-by-hop, body). Redirects are handled manually so `Location` headers
   can be rewritten to the main domain.
5. **Rewriter** inspects `Content-Type`:
   - `text/html` → HTML rewrite (asset URLs → main-domain paths,
     canonical link injection). The host loads the SDK explicitly; automatic SDK injection and arbitrary selector stripping are not implemented.
   - `text/css` → `url()` rewriting.
   - `application/javascript` → sourcemap comment rewriting only.
6. **Response** returns to the browser as if it came from `vib.tools`.
7. **SDK** (explicitly included by the tool) batches events and POSTs them to the configured collector, preferably same-origin. `onEvents` or a mounted collector callback receives events; core does not persist them.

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
   │                          │ rewrite URLs + canonical link │
   │<─────────────────────────│                                │
   │   native page on vib.tools                               │
   │                          │                                │
   │ SDK events (batched)     │                                │
   │ POST /api/cocpit/collect │                                │
   │─────────────────────────>│ collector calls onEvents         │
```

## Key invariants

- Root-relative recognized asset URLs are prefixed; absolute URLs remain unchanged.
- Supported rewritable HTML receives a canonical main-domain URL.
- Same-origin SDK configuration is recommended; cross-origin fetch omits credentials.
- Configured upstream tools retain their independent deployment. Compatibility is not guaranteed for every arbitrary upstream.
