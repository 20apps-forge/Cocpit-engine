---
title: Development
description: Workspace setup, testing, parity checks, and coding standards for contributors.
---

Cocpit uses **pnpm 9.15+**, **Turborepo**, **Biome**, **Vitest**, and **tsup**. See `project/15-CODING-STANDARDS.md` for full coding rules.

## Common commands

```bash
pnpm install
pnpm build
pnpm test
pnpm lint
pnpm typecheck
```

## Running package-specific checks

```bash
pnpm --filter @cocpit/core test -- parity   # Cloudflare HTMLRewriter vs Node parity
pnpm --filter @cocpit/sdk size              # Verify < 15 KB gz IIFE budget
pnpm --filter @cocpit-docs/docs build       # Regenerate config-reference.md + build docs
```

Every exported function must have TSDoc and unit tests, all relative imports are extensionless, and Biome must report zero warnings. See [Architecture](/contributing/architecture/).
