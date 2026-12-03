# 2026-12-03 — @cocpit/types + @cocpit/config implemented

**Commit:** pending
**Type:** feat
**Packages touched:** `@cocpit/types`, `@cocpit/config` (+ workspace root)

## What changed

- Root workspace aligned to session spec: exact `package.json` scripts/deps,
  `turbo.json` (`tasks` — see OQ-11), commented `tsconfig.base.json`,
  `biome.json`, `.npmrc` (GitHub Packages registry), `.gitignore`,
  `vitest.config.ts`, `.changeset/config.json` (`access: restricted`).
- `@cocpit/types` rewritten: `ToolRoute`, `SdkOptions`, `CocpitConfig`,
  `BaseEvent`/`PageviewEvent`/`ClickEvent`/`ErrorEvent`/`CustomEvent`,
  `ToolMeta`, `ToolContext`, `RuntimeKind`. Types-only, zero deps.
- `@cocpit/config` rewritten: zod schemas (`CocpitConfigSchema`,
  `ToolRouteSchema`, `SdkOptionsSchema`), `parseConfig`, `defineConfig`,
  `loadConfig`/`loadConfigOrNull` + `CocpitConfigNotFoundError` via
  `cosmiconfigSync`, `applyEnvOverrides` (`COCPIT_MAIN_DOMAIN`,
  `COCPIT_SDK_ENDPOINT`, `COCPIT_ROUTES`). 12 Vitest unit tests.
- Changeset added: `.changeset/witty-pandas-foundation.md` (minor ×2).
- Stale scaffold packages had turbo-invoked scripts removed (see OQ-11).
- `project/10-CONFIG-REFERENCE.md` updated to the implemented schema;
  import style recorded in `project/15-CODING-STANDARDS.md`.

## Files affected

- `package.json`, `turbo.json`, `tsconfig.base.json`, `biome.json`,
  `.gitignore`, `.npmrc`, `vitest.config.ts`, `.changeset/*`
- `packages/types/**` (full rewrite), `packages/config/**` (full rewrite)
- `packages/{core,sdk,react,cli}/package.json`, `apps/*/package.json`,
  `examples/*/package.json` — scripts emptied (pre-brief scaffolds)
- `project/10-CONFIG-REFERENCE.md`, `project/15-CODING-STANDARDS.md`,
  `project/19-OPEN-QUESTIONS.md`, `project/MANIFEST.md`

## Decisions

- Extensionless imports (bundler resolution) — one style repo-wide.
- `.mjs` configs unsupported (cosmiconfigSync limitation) — documented.
- Double-quote style enforced by Biome defaults; repo reformatted.

## Verification

- `pnpm install` ✅ (13 workspace projects, no peer warnings)
- `pnpm --filter @cocpit/types build` ✅ → `dist/index.{js,cjs,d.ts}`
- `pnpm --filter @cocpit/config build` ✅ → `dist/*`
- `pnpm test` ✅ 12/12
- `pnpm lint` ✅ 0 errors
- `pnpm typecheck` ✅
- `pnpm build` ✅
