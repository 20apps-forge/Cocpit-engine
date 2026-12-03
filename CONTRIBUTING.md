# Contributing to Cocpit

Thanks for your interest in contributing! Here's how to get started.

## Setup

```bash
pnpm install
```

## Development

```bash
pnpm dev          # watch mode across packages
pnpm build        # build all packages
pnpm test         # run tests
pnpm lint         # biome lint + format check
pnpm typecheck    # typecheck all packages
```

## Workflow

1. Create a branch from `main`.
2. Make your changes following the existing code style.
3. Add or update tests where applicable.
4. Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build` before pushing.
5. Open a pull request — CI will run the same checks.

## Releasing

We use [Changesets](https://github.com/changesets/changesets). If your change
affects a published package, add a changeset:

```bash
pnpm changeset
```

## Project layout

- `packages/core` — the engine
- `packages/config` — config loading
- `packages/sdk` — browser tracking SDK
- `packages/react` — React helpers
- `packages/cli` — scaffold CLI
- `packages/types` — shared types
- `apps/` — docs site and playground
- `examples/` — ready-to-use integrations
