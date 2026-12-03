---
title: Cloudflare Workers
description: Deploy Cocpit to Cloudflare Workers using createWorkerHandler.
---

Cloudflare Workers is Cocpit's primary deployment target, using native streaming `HTMLRewriter` for HTML transformation. See `examples/cloudflare-worker/`.

## Worker configuration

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

## Run and deploy

```bash
pnpm --filter @cocpit-examples/cloudflare-worker dev
pnpm --filter @cocpit-examples/cloudflare-worker deploy
```

See [Cloudflare Quickstart](/getting-started/quickstart-cloudflare/) and [Rewriter Limitations](/limitations/rewriter-limitations/).
