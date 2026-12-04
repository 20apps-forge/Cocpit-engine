---
title: Cloudflare Quickstart
description: Prepare and run the workspace Worker example locally.
---

The unpublished 0.1.0 candidate includes `examples/cloudflare-worker` with a Worker entry, config and Wrangler configuration. Start with the workspace build in [Installation](/getting-started/installation/).

```bash
pnpm --filter @cocpit-examples/cloudflare-worker build
```

Review the example's `cocpit.config.ts` and configure a trusted test upstream and main domain before running it. Its entry uses the Worker export:

```ts
import { createWorkerHandler } from "@cocpit/core/cloudflare";
import config from "../cocpit.config";

export default createWorkerHandler({ config });
```

For a local Wrangler session:

```bash
pnpm --filter @cocpit-examples/cloudflare-worker dev
```

The native Worker rewrite path is covered by the hosted Miniflare fixture qualification; this is not a claim of a live Cloudflare deployment. Remote deployment requires separate authorization and account configuration. See [Cloudflare Workers Deployment](/deployment/cloudflare-workers/).
