---
title: Architecture
description: Cocpit package dependency graph and adapter isolation model.
---

Cocpit enforces a strict unidirectional dependency graph with `@cocpit/types` (`0.1.0`, unpublished candidate) as the zero-dependency leaf package. See `project/08-ARCHITECTURE.md` and `notes/04-DEPENDENCY-GRAPH.md`.

## Package graph

```text
                  @cocpit/types (types only)
             /           |            \
  @cocpit/config   @cocpit/sdk    @cocpit/core
        |                |              |
   @cocpit/cli     @cocpit/react   examples/* & apps/*
```

## Adapter isolation

`@cocpit/core`'s main entry (`.`) never statically imports `node:*`, `@hono/node-server`, or `cheerio`. Node-only modules are isolated under `@cocpit/core/node` or dynamically imported on Node.js so the main entry runs natively on Cloudflare Workers.

```ts
// Worker-safe import
import { createEngine } from "@cocpit/core";
// Node-only import
import { serveNode } from "@cocpit/core/node";
```

See [`@cocpit/core`](/packages/core/) and [Development](/contributing/development/).
