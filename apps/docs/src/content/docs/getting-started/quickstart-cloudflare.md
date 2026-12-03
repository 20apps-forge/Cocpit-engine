---
title: Cloudflare Quickstart
description: Run and deploy a Cocpit Worker in five commands.
---

This guide mirrors `examples/cloudflare-worker` to proxy `/tools/grouper` on Cloudflare Workers using `createWorkerHandler`.

## 1. Install and configure

```bash
pnpm add @cocpit/core@0.0.0 @cocpit/config@0.0.0
pnpm add -D wrangler @cloudflare/workers-types typescript
```

Create `cocpit.config.ts`:

```ts
import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [{ path: "/tools/grouper", target: "https://grouper.vib.tools", label: "Grouper" }],
});
```

## 2. Worker entry and `wrangler.toml`

```ts
// src/index.ts
import { createWorkerHandler } from "@cocpit/core/cloudflare";
import config from "../cocpit.config";

export default createWorkerHandler({ config });
```

```toml
# wrangler.toml
name = "cocpit-example-worker"
main = "src/index.ts"
compatibility_date = "2024-10-01"
compatibility_flags = ["nodejs_compat"]
```

## 3. Run and deploy

```bash
pnpm wrangler dev
pnpm wrangler deploy
```

See [Cloudflare Workers Deployment](/deployment/cloudflare-workers/) for production details.
