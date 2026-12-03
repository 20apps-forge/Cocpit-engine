---
title: Rewriting
description: How Cocpit transforms HTML, CSS, and sourcemap responses.
---

Rewriting ensures that root-relative assets, canonical links, and sourcemaps resolve under `mainDomain` and `publicPrefix` instead of leaking or 404ing against the main site root.

## Rewriter dispatch

| `Content-Type` | Rewriter chain | Notes |
| --- | --- | --- |
| `text/html` | `rewriteHtml()` | Canonical tag, `href`/`src`/`srcset`/`preload`/`modulepreload`, inline `<style>` |
| `text/css` | `rewriteCss()` -> `rewriteSourcemapComment()` | `url(...)`, `@import`, `/*# sourceMappingURL=... */` |
| `application/javascript`, `text/javascript` | `rewriteSourcemapComment()` | Last `//# sourceMappingURL=...` or `//@ sourceMappingURL=...` |
| Encoded (`gzip`, `br`) or non-GET | Skipped | Passed through untouched (`content-encoding !== "identity"`) |

```ts
import { rewriteCss, rewriteHtml } from "@cocpit/core";

const htmlOut = await rewriteHtml(response, {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
});
```

## URL rules

External (`http://`, `https://`), protocol-relative (`//`), `data:`, `blob:`, `mailto:`, relative (`foo.png`), and already-prefixed paths are left untouched. Only root-relative `/...` paths are prefixed with `publicPrefix`.

See [Rewriter Limitations](/limitations/rewriter-limitations/) for known constraints and parity status.
