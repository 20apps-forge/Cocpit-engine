---
title: SDK API
description: Public API reference for @cocpit/sdk.
---

`@cocpit/sdk` (`0.1.0`, unpublished candidate) provides a singleton convenience API, the `CocpitClient` class, and an auto-initializing IIFE bundle (`window.Cocpit`).

## Functions

| Function | Signature | Purpose |
| --- | --- | --- |
| `init` | `(options?: ClientInitOptions) => CocpitClient` | Initialize singleton client |
| `track` | `(name: string, props?: Record<string, unknown>) => void` | Record custom event |
| `identify` | `(id: string, traits?: Record<string, unknown>) => void` | Set in-memory session identity |
| `pageview` | `() => void` | Manually record pageview |
| `flush` | `() => Promise<void>` | Force immediate batch send |
| `destroy` | `() => void` | Remove listeners and stop timers |

## ESM and IIFE examples

```ts
import { init, track, flush } from "@cocpit/sdk";

init({ endpoint: "/api/cocpit/collect", tool: "grouper" });
track("export_csv", { rows: 42 });
await flush();
```

```html
<script>
  window.__COCPIT__ = { endpoint: "/api/cocpit/collect", tool: "php-demo" };
</script>
<script src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
```

See [SDK & Collector](/concepts/sdk-collector/) and [`@cocpit/sdk`](/packages/sdk/).
