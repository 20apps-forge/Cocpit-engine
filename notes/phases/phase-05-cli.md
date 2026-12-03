> Purpose: Phase 05 plan for @cocpit/cli commands (init, add-route, dev, deploy prepare).
> Phase: 05 — CLI
> Status: PLANNED
> Depends on: 01, 02, 03
> Blocks: 08, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F12) and `project/08-ARCHITECTURE.md` define `@cocpit/cli` as the operator CLI for scaffolding `cocpit.config.ts`, adding routes, running the local dev server, and preparing deployment artifacts.

# In scope (explicit list)
- Rewrite `packages/cli` commands (`init`, `add-route`, `dev`, `deploy`) against `@cocpit/config` (`mainDomain`, `ToolRoute`) and `@cocpit/core/node` (`serveNode`).
- `deploy` command prints/prepares configuration only (NO publishing, NO registry push, NO automated cloud deploy side effects).
- Restore `packages/cli/package.json` scripts (`build`, `dev`, `test`, `typecheck`).
- Add unit tests for `init`, `add-route`, and config templates.

# Out of scope (explicit rejections)
- Package publishing, npm registry setup, or automated release commands.
- `cocpit doctor` command (explicitly v0.2 in `project/17-ROADMAP.md`).
- Interactive TUI frameworks or extra CLI dependencies beyond `commander`.

# Packages / files touched
- `packages/cli/src/{index.ts,commands/*,templates/*,cli.test.ts}` — commands, templates, tests
- `packages/cli/{package.json,tsconfig.json,tsup.config.ts,README.md}` — build & docs
- `project/07-FEATURES.md` — mark F12 items complete

# Public API surface introduced (if any)
```ts
// Binary: `cocpit`
// Commands: `cocpit init`, `cocpit add-route -p <path> -t <target>`, `cocpit dev [-p <port>]`, `cocpit deploy [--target cloudflare|docker|vps]`
```

# Acceptance criteria (all must be true before marking DONE)
- [ ] `cocpit init` generates a valid `cocpit.config.ts` matching `@cocpit/config` schema.
- [ ] `cocpit add-route` appends a valid `ToolRoute` entry to `cocpit.config.ts`.
- [ ] `cocpit dev` loads config via `loadConfig()` and starts `serveNode()`.
- [ ] `cocpit deploy` validates target files without publishing or mutating registries.
- [ ] `pnpm --filter @cocpit/cli build`, `test`, `lint`, and `typecheck` pass.

# Tests required
- `packages/cli/src/cli.test.ts` — temp-dir tests for `init`, `add-route`, and `deploy` validation.

# Size / performance budget (if applicable)
- CLI bundle builds cleanly via `tsup` ESM with `#!/usr/bin/env node` banner.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Stale templates use old config schema | High | Validate generated templates against `CocpitConfigSchema` in unit tests |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] None beyond `project/19-OPEN-QUESTIONS.md`.

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Implement `@cocpit/cli` (`init`, `add-route`, `dev`, `deploy` prepare-only) aligned with `@cocpit/config` and `@cocpit/core`.
- DELIVERABLES: `packages/cli/**`, unit tests, README, `.changeset/*.md`, `project/07-FEATURES.md` update.
- ACCEPTANCE CRITERIA: Above 5 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
