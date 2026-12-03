---
title: "@cocpit/core"
description: Hono orchestration engine, reverse proxy, rewriters, and runtime adapters.
---

`@cocpit/core` (`0.1.0`, unpublished candidate) is the server-side orchestration engine built on Hono. Worker conditional exports select the dedicated native Worker bundle. The Node export retains Node-compatible adapters; do not treat the ordinary Node build as the native Worker bundle.

## Runtime adapters

| Runtime | Entry / Adapter | HTML Rewriter |
| --- | --- | --- |
| Cloudflare Workers | `@cocpit/core/cloudflare` (`createWorkerHandler`) | Native `HTMLRewriter` |
| Node.js (`>=20`) | `@cocpit/core/node` (`serveNode`) | Dynamic `cheerio` |
| Bun (not dynamically qualified) | `@cocpit/core` (`createEngine`) | Buffered fallback |
| Deno (not dynamically qualified) | `@cocpit/core` (`createEngine`) | Buffered fallback |

## Minimal example

```ts
import { createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const engine = createEngine({ config });
export default { fetch: engine.fetch };
```

See [Core API](/reference/core-api/) for full signatures and [Rewriter Limitations](/limitations/rewriter-limitations/) for parity details.
