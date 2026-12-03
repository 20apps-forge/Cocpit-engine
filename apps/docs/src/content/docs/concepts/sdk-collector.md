---
title: SDK & Collector
description: Same-origin event collection pattern using @cocpit/sdk and createCollector().
---

`@cocpit/sdk` avoids CORS preflights by posting batched browser events to a same-origin endpoint on `mainDomain`, where `@cocpit/core`'s `createCollector()` validates and forwards each event.

## Delivery pipeline

1. `CocpitClient` queues `pageview`, `click`, `error`, and `custom` events in memory.
2. `Queue` flushes when `maxBatchSize` (default `20`), `maxQueueSize` (default `100`), `flushIntervalMs` (`5000`), `visibilitychange` (`hidden`), or `pagehide` triggers.
3. `sendEvents()` attempts `navigator.sendBeacon`, then `fetch` with `keepalive: true`, then standard `fetch`.

## Mounting `createCollector()`

```ts
import { Hono } from "hono";
import { createCollector, createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const app = new Hono();
app.route(
  "/api/cocpit/collect",
  createCollector({
    onEvent: (event) => console.log(event.type, event.tool),
  }),
);
app.route("/", createEngine({ config }));

export default app;
```

Alternatively, pass `onEvents` directly to `createEngine({ config, onEvents })`. See [SDK API](/reference/sdk-api/).
