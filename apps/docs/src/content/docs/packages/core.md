---
title: "@cocpit/core"
description: Hono orchestration engine, reverse proxy, rewriters, and runtime adapters.
---

`@cocpit/core` (`0.0.0`) is the server-side orchestration engine built on Hono. Its main entry contains zero Node-only static imports so it runs natively on Cloudflare Workers.

## Runtime adapters

| Runtime | Entry / Adapter | HTML Rewriter |
| --- | --- | --- |
| Cloudflare Workers | `@cocpit/core/cloudflare` (`createWorkerHandler`) | Native `HTMLRewriter` |
| Node.js (`>=20`) | `@cocpit/core/node` (`serveNode`) | Dynamic `cheerio` |
| Bun | `@cocpit/core` (`createEngine`) | Dynamic `cheerio` |
| Deno | `@cocpit/core` (`createEngine`) | Dynamic `cheerio` |

## Minimal example

```ts
import { createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const engine = createEngine({ config });
export default { fetch: engine.fetch };
```

See [Core API](/reference/core-api/) for full signatures and [Rewriter Limitations](/limitations/rewriter-limitations/) for parity details.
