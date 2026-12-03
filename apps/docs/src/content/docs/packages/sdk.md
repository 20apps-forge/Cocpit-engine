---
title: "@cocpit/sdk"
description: Dependency-free browser analytics SDK in ESM, CJS, and IIFE builds.
---

`@cocpit/sdk` (`0.1.0`, unpublished candidate) is a browser-first analytics client with zero external runtime dependencies and a hard `< 15 KB` gzipped IIFE budget.

## Three integration modes

1. **ESM / CJS:** `import { init, track } from "@cocpit/sdk";`
2. **`window.__COCPIT__` + IIFE:** configure `window.__COCPIT__` before loading `cocpit-sdk.iife.js`.
3. **`data-cocpit-tool` attribute:** pass the tool identifier on the `<script data-cocpit-tool="...">` tag.

```ts
import { init, track, flush } from "@cocpit/sdk";

init({ endpoint: "/api/cocpit/collect", tool: "grouper" });
track("action_completed", { count: 3 });
await flush();
```

No cookies, no `localStorage`, and no PII capture by default (`sessionStorage` key `cocpit:sid` only). See [SDK API](/reference/sdk-api/).
