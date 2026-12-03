# Cocpit

A lightweight, edge-first micro-frontend runtime — route tools into a single
app, inject client SDKs, and track user interactions across platforms.

## Packages

| Package | Description |
| --- | --- |
| `@cocpit/core` | Engine: router, reverse proxy, HTML/CSS/JS rewriting |
| `@cocpit/config` | Config schema, loader, `defineConfig()` helper |
| `@cocpit/sdk` | Browser tracking SDK (ESM / CJS / IIFE) |
| `@cocpit/react` | React provider + hooks |
| `@cocpit/cli` | Scaffold and deploy CLI |
| `@cocpit/types` | Shared TypeScript types |

## Quick start

```bash
pnpm install
pnpm dev
```

See `docs/getting-started.md` and `examples/` for integrations.
