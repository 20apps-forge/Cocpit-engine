# packages/

Publishable `@cocpit/*` packages — the core of the monorepo.

| Package | Purpose |
| --- | --- |
| `types` | Shared TypeScript types (config, events, tool routes) |
| `config` | Config schema, cosmiconfig loader, `defineConfig()` |
| `core` | Engine: router, reverse proxy, HTML/CSS/JS rewriting, adapters |
| `sdk` | Browser tracking SDK (ESM / CJS / IIFE builds) |
| `react` | React provider and hooks |
| `cli` | Scaffold/dev/deploy CLI |

Dependency order: `types` → `config`/`core`/`sdk` → `react`/`cli`.
See each package's README and `MANIFEST.md`.
