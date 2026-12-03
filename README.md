# Cocpit

[![CI](https://github.com/YOUR_ORG/cocpit/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_ORG/cocpit/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/release/YOUR_ORG/cocpit)](https://github.com/YOUR_ORG/cocpit/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> One engine. Many tools. Zero iframes.

Cocpit is a multi-domain tool orchestration engine: serve tools that live on
separate domains natively under one main domain — no iframes, no SEO loss,
no ad-network rejection.

## Implementation plan

> All development phases, scope locks, and agent rules are in [`/notes`](./notes/00-INDEX.md).

## Documentation

> Local docs: `pnpm --filter @cocpit-docs/docs dev` -> `http://localhost:4321`.
> Source of truth for the public API: [`/apps/docs`](./apps/docs).

### Playground

> Local route & rewriter harness: `pnpm --filter @cocpit-playground/playground dev` -> `http://localhost:5173`.
> App source: [`/apps/playground`](./apps/playground).

### Dashboard

A local, read-only analytics view for Cocpit SDK events.

```bash
pnpm --filter @cocpit-dashboard/dashboard dev
```

Opens at `http://localhost:5174`. See [`/apps/dashboard`](./apps/dashboard) for details.

## What is Cocpit?

A request to `vib.tools/tools/grouper` is reverse-proxied by a small edge
engine to `grouper.vib.tools`, and the HTML/CSS/JS is rewritten so everything
resolves under `vib.tools`. Search engines and browsers see one cohesive
site; each tool stays independently deployable on its own domain.

Full details: [`project/00-INDEX.md`](project/00-INDEX.md) — the A–Z brief is
the single source of truth for building Cocpit.

## Quick start

### Cloudflare Worker (primary)

```bash
pnpm install
pnpm --filter @cocpit/example-cloudflare-worker dev   # wrangler dev
```

```ts
// cocpit.config.ts
import { defineConfig } from '@cocpit/config';
export default defineConfig({
  mainDomain: 'https://vib.tools',
  routes: [
    { path: '/tools/grouper', target: 'https://grouper.vib.tools' },
  ],
  sdk: { endpoint: '/api/cocpit/collect' },
});
```

### Docker / VPS

```bash
docker compose -f docker/docker-compose.yml up -d --build
```

## Package overview

| Package | Purpose | Consumers |
| --- | --- | --- |
| `@cocpit/core` | `createEngine()`, proxy, router, rewriters, adapters | Server-side deployers |
| `@cocpit/config` | `defineConfig()`, zod schema, cosmiconfig loader | Any project with `cocpit.config.ts` |
| `@cocpit/sdk` | Browser SDK (ESM + CJS + IIFE) | Any client tool |
| `@cocpit/react` | `CocpitProvider`, `useTrack`, `useToolRoute` | React tool authors |
| `@cocpit/cli` | `init`, `add-route`, `dev`, `deploy` | New projects |
| `@cocpit/types` | Shared TS types only | All packages |

## Docs

- **Project brief (source of truth):** [`project/00-INDEX.md`](project/00-INDEX.md)
- **User-facing docs:** [`docs/index.md`](docs/index.md)
- **Examples:** [`examples/`](examples/README.md)
- **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md) · **License:** [MIT](LICENSE)
