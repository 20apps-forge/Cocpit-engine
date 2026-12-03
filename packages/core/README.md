# @cocpit/core

The Cocpit orchestration engine built on Hono: path-based routing, reverse proxying, HTML rewriting (canonical URLs + asset paths), and runtime adapters for Cloudflare Workers and Node.js.

## Install

```bash
pnpm add @cocpit/core
```

For Node.js deployments, also install the optional runtime dependencies:

```bash
pnpm add @hono/node-server cheerio
```

## Runtime compatibility

| Runtime | Status | Adapter / Entry |
| --- | --- | --- |
| Cloudflare Workers | Supported (Primary) | `@cocpit/core/cloudflare` |
| Node.js (`>=20`) | Supported | `@cocpit/core/node` |
| Bun | Best-effort | `@cocpit/core` (`createEngine`) |
| Deno | Best-effort | `@cocpit/core` (`createEngine`) |
| Other Edge runtimes | Best-effort | `@cocpit/core` (`createEngine`) |

## Minimal usage

### Cloudflare Workers

```ts
import { createWorkerHandler } from "@cocpit/core/cloudflare";
import config from "./cocpit.config";

export default createWorkerHandler({ config });
```

### Node.js

```ts
import { serveNode } from "@cocpit/core/node";
import config from "./cocpit.config";

const handle = await serveNode({
  config,
  port: Number(process.env.PORT ?? 3000),
});
```

### Bun

```ts
import { createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const engine = createEngine({ config, runtime: "bun" });

Bun.serve({
  port: 3000,
  fetch: engine.fetch,
});
```

## Collector

Mount `createCollector()` alongside `createEngine()` to ingest batched `@cocpit/sdk` events on the same origin:

```ts
import { Hono } from "hono";
import { createCollector, createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const app = new Hono();
app.route(
  "/api/cocpit/collect",
  createCollector({
    onEvent: (e) => console.log(e.type, e.tool),
  }),
);
app.route("/", createEngine({ config }));
export default app;
```

## Exports map

| Subpath | Exports |
| --- | --- |
| `@cocpit/core` (`.`) | `createEngine`, `createCollector`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `createConsoleLogger`, `noopLogger`, `joinUrl`, `stripPrefix`, `matchesPath`, error classes, and TypeScript types |
| `@cocpit/core/node` (`./node`) | `serveNode` (dynamically imports `@hono/node-server`) |
| `@cocpit/core/cloudflare` (`./cloudflare`) | `createWorkerHandler` |

## Deliberate design & non-goals

Unmatched paths (including `/`) return a plain `404` JSON response without reading `cocpit.config.ts` directly or serving fallback HTML.

This package intentionally excludes auth, CORS middleware, and standalone CSS/JS bundle rewriting in the current release — see [`project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md).

## Error codes

| Code | HTTP Status | Meaning |
| --- | --- | --- |
| `ROUTE_NOT_FOUND` | `404` | Incoming pathname did not match any configured route |
| `PROXY_UPSTREAM_ERROR` | `500` | Fetching from the upstream tool origin failed |
| `REWRITE_ERROR` | `500` | Unexpected failure while rewriting HTML |
| `INTERNAL` | `500` | Unhandled engine error |
