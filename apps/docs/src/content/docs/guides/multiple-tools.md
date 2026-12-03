---
title: Multiple Tools
description: Configure multiple tool routes and understand longest-prefix-wins ordering.
---

A single `cocpit.config.ts` can orchestrate any number of independent tools across different origins and runtimes.

## Overlapping prefixes

`resolveRoute()` sorts routes by `path.length` descending before matching, so more specific routes always win regardless of array order:

```ts
import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [
    { path: "/tools", target: "https://portal.vib.tools", label: "Portal" },
    { path: "/tools/grouper", target: "https://grouper.vib.tools", label: "Grouper" },
    { path: "/tools/html", target: "https://html.vibid.my", label: "HTML Tool" },
  ],
});
```

Requests to `/tools/grouper/app.js` match `/tools/grouper`, while `/tools/about` falls back to `/tools`. See [Routing](/concepts/routing/) and [Troubleshooting](/guides/troubleshooting/).
