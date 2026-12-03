> Purpose: Phase 05 plan for @cocpit/cli commands (init, add-route, dev, prepare).
> Phase: 05 — CLI
> Status: DONE-WITH-GAPS
> Depends on: 01, 02, 03
> Blocks: 08, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F12) and `project/08-ARCHITECTURE.md` define `@cocpit/cli` as the operator CLI for scaffolding `cocpit.config.ts`, adding routes, running the local dev server, and preparing deployment artifacts.

# In scope (explicit list)
- Implement `@cocpit/cli` with `bin.cocpit` using `node:util` `parseArgs` and zero external runtime deps beyond `@cocpit/config`, `@cocpit/core`, and `@cocpit/types`.
- Implement `init` (`--ts`/`--json`, `--force`, `--main-domain`), `add-route` (`insertRouteIntoTS` + JSON edit), `dev` (`serveNode()`), and `prepare --platform=<cf|node|docker|nginx>` (prepare-only, no deploy).
- Add unit tests (`edit-config`, `template`, `args`) and bin integration tests (`init`, `add-route`, `prepare`).
- Update `packages/cli/README.md`, `.changeset/cli-package.md`, and `project/07-FEATURES.md`.

# Out of scope (explicit rejections)
- Package publishing, npm registry setup, or automated release commands.
- Executing `wrangler deploy`, `docker`, or remote deployment commands inside `prepare`.
- Interactive prompts or `cocpit upgrade` / `cocpit doctor` commands.

# Packages / files touched
- `packages/cli/src/**` — `index.ts`, `commands/*`, `lib/*`, `templates/*.tpl`, `__tests__/*.test.ts`
- `packages/cli/{package.json,tsconfig.json,tsup.config.ts,README.md}`
- `.changeset/cli-package.md`, `project/07-FEATURES.md`

# Public API surface introduced (if any)
```ts
// Binary: `cocpit`
// Commands: `cocpit init`, `cocpit add-route <path> <target>`, `cocpit dev`, `cocpit prepare --platform=<cf|node|docker|nginx>`
```

# Acceptance criteria (all must be true before marking DONE)
- [x] `packages/cli/` source files, templates, unit + integration tests, and README committed on `main`.
- [ ] `pnpm --filter @cocpit/cli build`, `test`, `lint`, and `typecheck` pass (skipped per user instruction to defer tests/CI until all code is implemented).

# Tests required
- `packages/cli/src/__tests__/edit-config.test.ts` — all 10 `insertRouteIntoTS` cases.
- `packages/cli/src/__tests__/template.test.ts` & `args.test.ts` — template substitution & `parseArgs`.
- `packages/cli/src/__tests__/{init,add-route,prepare}.test.ts` — spawned `dist/index.js` integration tests.

# Size / performance budget (if applicable)
- CLI bundle builds cleanly via `tsup` ESM/CJS with `#!/usr/bin/env node` shebang and bundled `.tpl` strings.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Regex heuristic in `insertRouteIntoTS` hits ambiguous TS syntax | Medium | Skip strings/comments, verify balanced brackets, and refuse ambiguous inputs |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] Interactive prompts for `init`, `cocpit upgrade`/`doctor`, `ts-morph` evaluation, Windows path handling ([`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md)).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [x] README updated
- [x] `project/` docs updated where drift occurred
- [x] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`

# Gaps carried forward
- [ ] Run `pnpm install`, `pnpm --filter @cocpit/cli build`, `pnpm --filter @cocpit/cli test`, `pnpm lint`, `pnpm typecheck`, and CLI smoke test once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Built CLI init/add-route/prepare four targets/dev loopback proxy and shutdown passed both runs. Prepare is not deployment; Windows native CLI behavior and deferred commands not separately qualified.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
