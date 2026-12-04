> Purpose: Phase 10 plan for apps/playground local route and rewriter testing harness.
> Phase: 10 — Playground
> Status: DONE-WITH-GAPS
> Depends on: 02, 03
> Blocks: 15
> Estimated size: S
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/17-ROADMAP.md` specifies `apps/playground` as a local dev harness to test Cocpit route matching, HTML/CSS/JS rewriting, and saved presets without deploying a live upstream tool.

# In scope (explicit list)
- Configure `apps/playground` (`@cocpit-playground/playground`, `"private": true`) with Vite 5, React 18, TypeScript, and Vitest.
- Add deterministic in-process fixture origin (`src/server/fixture-origin.ts`) and fixtures under `apps/playground/fixtures/*`.
- Add Hono playground API (`src/server/api.ts`), atomic preset storage (`src/server/presets.ts`), engine builder (`src/server/engine.ts`), and Vite middleware plugin (`src/server/vite-plugin.ts`).
- Build 3-tab UI (`Routes`, `Inspector`, `Presets`) with plain React context/reducer state and hand-written CSS, isolating the local-only `<iframe>` preview to `src/ui/IframePreview.tsx`.
- Add unit/integration tests under `apps/playground/tests/` and update docs/notes/changeset.

# Out of scope (explicit rejections)
- Using `<iframe>` anywhere outside `apps/playground/src/ui/IframePreview.tsx`.
- Adding Tailwind, component libraries, or external state managers (Zustand, Redux).
- Modifying `packages/*/src/` or `examples/*/src/`.
- Deploying the playground publicly or adding persistent database storage.

# Packages / files touched
- `apps/playground/**` — package config, fixtures, server modules, React UI, tests, README
- `README.md`, `project/{00-INDEX,12-EXAMPLES}.md`, `.changeset/playground-app.md`, `notes/`

# Public API surface introduced (if any)
None (`apps/playground` private dev app only).

# Acceptance criteria (all must be true before marking DONE)
- [x] `apps/playground` server, fixtures, 3-tab UI, tests, and README committed on `main`.
- [x] Only `apps/playground/src/ui/IframePreview.tsx` renders an `<iframe>`.
- [ ] `pnpm --filter @cocpit-playground/playground build`, `test`, `typecheck`, and `pnpm lint` pass (skipped per user instruction).

# Tests required
- `apps/playground/tests/fixture-origin.test.ts` — deterministic HTML/CSS/SVG/404 serving and idempotent `close()`.
- `apps/playground/tests/presets.test.ts` — list/write/read/overwrite/delete and path-traversal rejection.
- `apps/playground/tests/engine-integration.test.ts` — HTML/CSS/JS rewriting and 404 pass-through against fixture origin.

# Size / performance budget (if applicable)
- Not applicable (`"private": true` local dev app).

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Iframe usage mistaken for production embedding | Medium | Isolate to `IframePreview.tsx` with explicit file-header comment and README rationale |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 5 Phase 10 items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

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
- [ ] Run `pnpm install`, `pnpm --filter @cocpit-playground/playground build`, `pnpm --filter @cocpit-playground/playground test`, `pnpm --filter @cocpit-playground/playground typecheck`, and `pnpm lint` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Playground existing tests and browser render passed; first versioned run also passed four exact before/after Chromium Toast raster and geometry pairs with controlled fixture state. Not independent reviewer approval or all possible UI states.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
