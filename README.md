# Cocpit

CI: [hosted qualification](https://github.com/20apps-forge/Cocpit-engine/actions/workflows/ci.yml) · Version: `0.1.0` (freeze candidate) · License: MIT

> One engine. Many tools. Zero iframes.

Cocpit is a multi-domain tool orchestration engine that lets a single main website natively serve tools and pages hosted on separate domains or subdomains without iframes; actual search indexing, advertising compatibility and upstream behavior depend on the integration.

## What is Cocpit

A request to `vib.tools/tools/grouper` is reverse-proxied by an edge or Node engine to `grouper.vib.tools`, while HTML, CSS, and sourcemap URLs are rewritten to resolve under `vib.tools`. Search engines and browsers see one cohesive site; each tool stays independently deployable on its own domain.

## Quick start

This candidate is unpublished. Build the checked-out workspace using `pnpm install --frozen-lockfile` and `pnpm build`; use local workspace packages or packed artifacts, not registry installation of 0.1.0.

### Cloudflare Worker

```ts
import { createWorkerHandler } from "@cocpit/core/cloudflare";
import config from "./cocpit.config";

export default createWorkerHandler({ config });
```

### Node.js

```ts
import { serveNode } from "@cocpit/core/node";
import config from "./cocpit.config";

await serveNode({ config, port: Number(process.env.PORT ?? 3000) });
```

## Package overview

| Package | Purpose | Version |
| --- | --- | --- |
| `@cocpit/core` | `createEngine()`, proxy, router, HTML/CSS/sourcemap rewriters, security, adapters | `0.1.0` (candidate) |
| `@cocpit/config` | `defineConfig()`, zod schemas, cosmiconfig loader, env overrides | `0.1.0` (candidate) |
| `@cocpit/sdk` | Dependency-free browser SDK (ESM, CJS, IIFE) | `0.1.0` (candidate) |
| `@cocpit/react` | `CocpitProvider`, `useCocpit`, `useTrack`, `usePageview`, `useIdentify`, `useToolRoute` | `0.1.0` (candidate) |
| `@cocpit/cli` | `init`, `add-route`, `dev`, `prepare` | `0.1.0` (candidate) |
| `@cocpit/types` | Shared TypeScript types only | `0.1.0` (candidate) |

## Examples

- [Cloudflare Worker](./examples/cloudflare-worker/README.md)
- [Node.js](./examples/node-express/README.md)
- [PHP site](./examples/php-site/README.md)
- [Next.js App Router](./examples/nextjs-app/README.md)
- [Docker / VPS](./examples/docker-vps/README.md)
- [Coolify](./examples/coolify/README.md)

## Documentation

Local Astro Starlight docs site: [`/apps/docs`](./apps/docs/README.md) (`pnpm --filter @cocpit-docs/docs dev` -> `http://localhost:4321`).

## Playground

Local route & rewriter test harness: [`/apps/playground`](./apps/playground/README.md) (`pnpm --filter @cocpit-playground/playground dev` -> `http://localhost:5173`).

## Dashboard

Local, read-only SDK analytics viewer: [`/apps/dashboard`](./apps/dashboard/README.md) (`pnpm --filter @cocpit-dashboard/dashboard dev` -> `http://localhost:5174`).

## Implementation plan

All development phases, scope locks, and audit records live in [`/notes`](./notes/00-INDEX.md).

## Benchmarks

Bundle size, Node cold-start, and Node/CF proxy latency reports live in [`docs/BENCHMARKS.md`](./docs/BENCHMARKS.md).

## Security

Threat model, cookie scoping, security headers, CSP rewriting, and collector HMAC guidance live in [`packages/core/SECURITY.md`](./packages/core/SECURITY.md).

## Versioning

`v0.1.0` is a reference freeze candidate and is published nowhere. See [`notes/audit/freeze-declaration.md`](./notes/audit/freeze-declaration.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
