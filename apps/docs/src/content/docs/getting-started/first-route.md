---
title: First Route
description: Create cocpit.config.ts, add a route, and run the local dev server.
---

This walkthrough scaffolds a configuration file with `@cocpit/cli`, registers one tool route, and starts the local Node development server.

## 1. Initialize configuration

```bash
npx @cocpit/cli@0.0.0 init --main-domain https://vib.tools
```

This creates `cocpit.config.ts` in the current directory:

```ts
import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [],
});
```

## 2. Add a route

```bash
npx @cocpit/cli@0.0.0 add-route /tools/grouper https://grouper.vib.tools --label Grouper
```

## 3. Start the dev server

```bash
npx @cocpit/cli@0.0.0 dev --port 3000
```

Open `http://localhost:3000/tools/grouper` to inspect the proxied tool response with rewritten asset URLs and `<link rel="canonical" href="https://vib.tools/tools/grouper">`.

See [CLI Reference](/reference/cli-reference/) and [Config Reference](/reference/config-reference/).
