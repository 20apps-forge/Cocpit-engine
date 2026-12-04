---
title: Rewriter Limitations
description: Parity status between Cloudflare Workers and Node rewriters and unimplemented behaviors.
---

> Source: [`packages/core/PARITY.md`](https://github.com/20apps-forge/Cocpit-engine/blob/f64e49a871e7771f22e065a386567b0ad0eccc01/packages/core/PARITY.md). Any new fixture that surfaces a divergence must be recorded in `PARITY.md` and fixed if it is a bug.

Both the Cloudflare Workers native `HTMLRewriter` path and the Node `cheerio` fallback path are exercised by `packages/core/src/rewrite/parity.test.ts` against 13 ordinary fixtures (39/39 strict assertions passed in CI 47219526521 on the previous exact candidate). The Worker streams HTML and buffers inline style text up to 1 MiB characters; oversized style text passes through unchanged while subsequent elements are still rewritten. Node uses a buffered parser. The chunk-fed bounded streaming test passed in CI 47222965398, bringing strict parity/streaming assertions to 40/40. This is local hosted Miniflare evidence, not live deployment.

## Not implemented in current release

- **JS source-code rewriting:** Dynamic `import()`, `fetch()`, WebSocket URLs, and service worker URLs inside JS bundles are not rewritten (only `sourceMappingURL` comments are rewritten).
- **Compressed responses:** The engine attempts bounded decompression of supported encodings before rewriting; unsupported, corrupt or oversized responses remain untouched. Supported gzip and oversized/corrupt passthrough regression tests passed in run 47219526521; runtime-specific encoding support can vary.
- **Caching and minification:** Every asset request proxies to origin without response caching or minification.
- **Regex/string scanning limits:** CSS comments (`/* ... */`) are preserved untouched; `rewriteSourcemapComment` can match `sourceMappingURL` patterns inside JS string literals.

```ts
// Encoded upstream responses skip rewriting automatically
if (enc !== "identity" && enc !== "") {
  return response;
}
```

See [Rewriting](/concepts/rewriting/) and [Core API](/reference/core-api/).
