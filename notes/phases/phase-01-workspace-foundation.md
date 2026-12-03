> Purpose: Phase 01 record for root workspace tooling, @cocpit/types, and @cocpit/config.
> Phase: 01 — Workspace foundation
> Status: DONE
> Depends on: 00
> Blocks: 02, 03, 04
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/08-ARCHITECTURE.md`, `project/09-TECH-STACK.md`, and `project/10-CONFIG-REFERENCE.md` require a strict TypeScript monorepo with `@cocpit/types` as the zero-dependency leaf package and `@cocpit/config` as the zod + cosmiconfig configuration loader.

# In scope (explicit list)
- Align root `package.json`, `turbo.json`, `tsconfig.base.json`, `biome.json`, `vitest.config.ts`.
- Implement `@cocpit/types` (types-only, zero dependencies).
- Implement `@cocpit/config` (`defineConfig`, zod schemas, `cosmiconfigSync` loader, `COCPIT_*` env overrides, 12 unit tests).

# Out of scope (explicit rejections)
- Implementing `@cocpit/core`, `@cocpit/sdk`, `@cocpit/react`, or `@cocpit/cli`.
- Adding a second config loader (e.g. `lilconfig`).
- Supporting `.mjs` synchronous config loading (`cosmiconfigSync` limitation, `OQ-11`).

# Packages / files touched
- `package.json`, `turbo.json`, `tsconfig.base.json`, `biome.json`, `vitest.config.ts` — root tooling
- `packages/types/**` — shared TypeScript contract types
- `packages/config/**` — zod schema, loader, env overrides, tests

# Public API surface introduced (if any)
```ts
// @cocpit/types: ToolRoute, SdkOptions, CocpitConfig, CocpitEvent, ToolMeta, ToolContext
// @cocpit/config: defineConfig, loadConfig, loadConfigOrNull, CocpitConfigNotFoundError, parseConfig, applyEnvOverrides
```

# Acceptance criteria (all must be true before marking DONE)
- [x] `pnpm --filter @cocpit/types build` emits ESM, CJS, and `.d.ts`.
- [x] `pnpm --filter @cocpit/config build` emits ESM, CJS, and `.d.ts`.
- [x] `pnpm test` passes 12/12 config unit tests.
- [x] `pnpm lint` and `pnpm typecheck` pass.

# Tests required
- `packages/config/src/schema.test.ts` — schema validation, `parseConfig`, `applyEnvOverrides`, `loadConfigOrNull`, `defineConfig`.

# Size / performance budget (if applicable)
- `@cocpit/types`: 0 bytes runtime code.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Stale scaffold scripts break Turbo | Medium | Emptied stale package scripts until rebuilt (`OQ-11`) |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-1`, `OQ-11` in [`notes/99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md` (completed in commit `7e942fc`).

# Definition of Done (final, external)
- [x] All acceptance criteria met
- [x] All tests green
- [x] `pnpm lint` clean
- [x] `pnpm typecheck` clean
- [x] README updated
- [x] `project/` docs updated where drift occurred
- [x] Changeset entry added
- [x] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Historical workspace foundation delivered. Frozen install and public package builds qualified in CI 47222965398; six package manifests now differ from Phase 01 only by version.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
