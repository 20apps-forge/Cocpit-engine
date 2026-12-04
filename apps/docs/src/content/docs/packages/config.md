---
title: "@cocpit/config"
description: Zod-validated configuration schema, cosmiconfig loader, and COCPIT_* env overrides.
---

`@cocpit/config` (`0.1.0`, unpublished candidate) provides `defineConfig()` for typed authoring, `cosmiconfigSync` discovery across `.ts`/`.js`/`.cjs`/`.json`/`.yaml` files, and `COCPIT_*` environment overrides.

## Usage

```ts
import { defineConfig, loadConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [{ path: "/tools/grouper", target: "https://grouper.vib.tools" }],
});

const resolved = loadConfig();
```

## Environment overrides

- `COCPIT_MAIN_DOMAIN` overrides `mainDomain`.
- `COCPIT_SDK_ENDPOINT` overrides `sdk.endpoint`.
- `COCPIT_ROUTES` replaces `routes` with a JSON array.

See [Config Reference](/reference/config-reference/) for the auto-generated schema tables.
