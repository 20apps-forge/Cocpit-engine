---
title: Installation
description: Build the unpublished Cocpit candidate for supported runtime targets.
---

The six public package manifests are prepared at **0.1.0**. No registry publication, release, tag or CDN upload is implied. Until a separately authorized publication exists, use the repository workspace, not registry install commands.

## Build the workspace

From an authorized checkout of the candidate branch, use Node.js 20+ and pnpm 9.15.0:

```bash
pnpm install --frozen-lockfile
pnpm build
```

The example workspaces already link the six packages through `workspace:*`.

- Cloudflare Workers: `examples/cloudflare-worker`; the Worker export uses native streaming HTMLRewriter.
- Node.js: `examples/node-express`; the Node adapter uses the optional Node server and Cheerio packages.
- React / Next.js: `examples/nextjs-app` demonstrates the SDK and React integration.

## Static / PHP / Python sites

Copy the built `packages/sdk/dist/cocpit-sdk.iife.js` to a static directory you control, and supply your own configured collector endpoint.

```html
<script>
  window.__COCPIT__ = { endpoint: "/api/cocpit/collect", tool: "my-tool" };
</script>
<script src="/assets/cocpit-sdk.iife.js" defer></script>
```

The host must explicitly load the SDK; the engine does not insert this script. See [First Route](/getting-started/first-route/) and [Cloudflare Quickstart](/getting-started/quickstart-cloudflare/).
