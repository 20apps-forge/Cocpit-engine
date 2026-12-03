---
title: Rewriter Limitations
description: Parity status between Cloudflare Workers and Node rewriters and unimplemented behaviors.
---

> Source: [`packages/core/PARITY.md`](https://github.com/20apps-forge/Cocpit-engine/blob/main/packages/core/PARITY.md). Any new fixture that surfaces a divergence must be recorded in `PARITY.md` and fixed if it is a bug.

Both the Cloudflare Workers native `HTMLRewriter` path and the Node `cheerio` fallback path are exercised by `packages/core/src/rewrite/parity.test.ts` against 13 fixtures (`0` documented divergences; pending initial `miniflare` execution in CI).

## Not implemented in current release

- **JS source-code rewriting:** Dynamic `import()`, `fetch()`, WebSocket URLs, and service worker URLs inside JS bundles are not rewritten (only `sourceMappingURL` comments are rewritten).
- **Compressed responses:** The engine attempts bounded decompression of supported encodings before rewriting; unsupported, corrupt or oversized responses remain untouched. Runtime qualification remains pending.
- **Caching and minification:** Every asset request proxies to origin without response caching or minification.
- **Regex/string scanning limits:** CSS comments (`/* ... */`) are preserved untouched; `rewriteSourcemapComment` can match `sourceMappingURL` patterns inside JS string literals.

```ts
// Encoded upstream responses skip rewriting automatically
if (enc !== "identity" && enc !== "") {
  return response;
}
```

See [Rewriting](/concepts/rewriting/) and [Core API](/reference/core-api/).
