---
title: Core API
description: Complete public API reference for @cocpit/core.
---

`@cocpit/core` (`0.1.0`, unpublished candidate) exports the Hono engine factory, route resolver, proxy helper, asset rewriters, collector sub-app, and runtime adapters.

## Exports

| Export | Signature | Purpose |
| --- | --- | --- |
| `createEngine` | `(opts: EngineOptions) => Hono` | Create the Cocpit Hono app |
| `applyRewriters` | `(res, ctx, contentType, logger?) => Promise<Response>` | Dispatch HTML/CSS/sourcemap rewriters |
| `createCollector` | `(opts: CollectorOptions) => Hono` | Hono sub-app accepting `{ events }` POSTs |
| `resolveRoute` | `(pathname, routes) => ResolvedRoute \| null` | Longest-prefix-wins route matching |
| `proxyRequest` | `(opts: ProxyOptions) => Promise<Response>` | Forward `Request` to upstream origin |
| `rewriteHtml` | `(res, ctx) => Promise<Response>` | Rewrite HTML links, `srcset`, `<style>`, canonical |
| `rewriteCss` | `(res, ctx) => Promise<Response>` | Rewrite CSS `url()` and `@import` |
| `rewriteSourcemapComment` | `(res, ctx) => Promise<Response>` | Rewrite trailing `sourceMappingURL` |
| `joinUrl`, `stripPrefix`, `matchesPath` | URL helpers | Path normalization and prefix matching |

## Example

```ts
import { createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const engine = createEngine({
  config,
  onEvents: (event) => console.log(event.type, event.tool),
});

export default { fetch: engine.fetch };
```

See [`@cocpit/core`](/packages/core/) and [Rewriter Limitations](/limitations/rewriter-limitations/).
