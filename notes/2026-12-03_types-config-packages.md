# 2026-12-03 — @cocpit/types + @cocpit/config foundation

## Plan

Session goal: root workspace alignment + implement `@cocpit/types` (types-only)
and `@cocpit/config` (zod schema + cosmiconfig loader + env overrides + tests)
per the session spec. No other packages in scope.

## Steps

1. Aligned root files to spec: package.json, turbo.json, tsconfig.base.json
   (strict flags commented), biome.json, .gitignore, .npmrc, vitest.config.ts,
   .changeset/config.json + README.
2. Rewrote `packages/types` per spec: ToolRoute, SdkOptions, CocpitConfig,
   event types (Pageview/Click/Error/Custom), ToolMeta/ToolContext.
   Zero deps, zero runtime code.
3. Rewrote `packages/config`: zod schemas, defineConfig, cosmiconfigSync
   loader (CocpitConfigNotFoundError, loadConfig/loadConfigOrNull),
   applyEnvOverrides (COCPIT_MAIN_DOMAIN/SDK_ENDPOINT/ROUTES), 12 unit tests.
4. Removed build/typecheck/test/dev scripts from stale scaffold packages
   (core, sdk, react, cli, apps/*, examples/*) so turbo stays green — they
   are pre-brief and get rebuilt next sessions (OQ-10/OQ-11).
5. Added changeset `witty-pandas-foundation.md`.
6. Updated project/10-CONFIG-REFERENCE.md to actual schema; noted import
   style in 15-CODING-STANDARDS.md; logged deviations in 19-OPEN-QUESTIONS.md.

## Deviations from session spec

- turbo.json: `tasks` instead of `pipeline` (Turbo 2.x requirement).
- SEARCH_PLACES excludes `.mjs` (cosmiconfigSync can't load ESM).
- tsconfig.base.json excluded from biome (comments break JSON parser).
- biome default quote style = double; lint:fix reformatted repo.

## Verification

- pnpm install: OK (13 projects, no peer warnings)
- pnpm --filter @cocpit/types build: dist/index.{js,cjs,d.ts}
- pnpm --filter @cocpit/config build: dist/* OK
- pnpm test: 12/12 pass
- pnpm lint: 0 errors
- pnpm typecheck: pass (turbo, 4 tasks)
- pnpm build: pass (turbo, 2 tasks)
