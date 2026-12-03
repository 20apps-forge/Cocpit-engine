---
title: Installation
description: Install @cocpit packages for Cloudflare Workers, Node.js, React, or static sites.
---

Cocpit requires **Node.js 20+** and **pnpm 9+** for server-side and workspace projects. Choose the installation command matching your runtime target.

## Cloudflare Workers (primary)

```bash
pnpm add @cocpit/core@0.0.0 @cocpit/config@0.0.0
```

Cloudflare Workers uses the native streaming `HTMLRewriter` API and requires no optional Node dependencies.

## Node.js (`>=20`)

```bash
pnpm add @cocpit/core@0.0.0 @cocpit/config@0.0.0 @hono/node-server cheerio
```

`@hono/node-server` and `cheerio` are declared as `optionalDependencies` of `@cocpit/core` and loaded dynamically on Node.js.

## React / Next.js tool client

```bash
pnpm add @cocpit/react@0.0.0 @cocpit/sdk@0.0.0 react
```

## Static / PHP / Python sites (IIFE only)

No npm installation is required. Load the IIFE bundle from your CDN or local static directory:

```html
<script>
  window.__COCPIT__ = { endpoint: "/api/cocpit/collect", tool: "my-tool" };
</script>
<script src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
```

Next: [First Route](/getting-started/first-route/) or [Cloudflare Quickstart](/getting-started/quickstart-cloudflare/).
