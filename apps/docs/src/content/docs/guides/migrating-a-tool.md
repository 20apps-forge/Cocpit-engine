---
title: Migrating a Tool
description: Move an existing subdomain tool under your main domain without iframes.
---

This guide shows how to expose an existing standalone tool (`grouper.vib.tools`) under `vib.tools/tools/grouper` while keeping the standalone origin operational.

## Pre-migration checklist

- Verify the tool responds over HTTPS at its origin URL.
- Confirm whether the tool uses root-relative `/assets/*` paths (rewritten automatically by `rewriteHtml` and `rewriteCss`) or dynamic JS `fetch()` paths (see [Rewriter Limitations](/limitations/rewriter-limitations/)).
- Add the route in `cocpit.config.ts`:

```ts
import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [
    { path: "/tools/grouper", target: "https://grouper.vib.tools", label: "Grouper" },
  ],
});
```

After deploying, verify `<link rel="canonical" href="https://vib.tools/tools/grouper">` is injected into proxied HTML. See [Multiple Tools](/guides/multiple-tools/).
