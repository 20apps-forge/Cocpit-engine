> Purpose: Phase 10 plan for apps/playground local route testing harness.
> Phase: 10 — Playground
> Status: PLANNED
> Depends on: 02, 03
> Blocks: 15
> Estimated size: S
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/17-ROADMAP.md` specifies `apps/playground` as a local dev harness to test Cocpit route matching, HTML rewriting, and SDK event collection without deploying a live upstream tool.

# In scope (explicit list)
- Restore `apps/playground/package.json` scripts (`dev`, `build`, `preview`, `typecheck`).
- Wire `apps/playground` to `@cocpit/sdk` (`init`, `track`, `pageview`, `flush`) and a local mock upstream + collector endpoint.
- Add a minimal UI to trigger events and inspect the batched payload.

# Out of scope (explicit rejections)
- Using iframes to preview tools (forbidden by `project/13-NON-GOALS.md`).
- Adding persistent database storage to the playground.
- Deploying the playground publicly.

# Packages / files touched
- `apps/playground/**` — Vite dev harness, mock collector endpoint, SDK integration

# Public API surface introduced (if any)
None (`apps/playground` dev app only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] `pnpm --filter @cocpit/playground build` and `typecheck` pass.
- [ ] Playground initializes `@cocpit/sdk` with `init()` and sends events to a local collector.
- [ ] `pnpm lint` passes cleanly.

# Tests required
- Build and typecheck verification of `apps/playground`.

# Size / performance budget (if applicable)
- Not applicable.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Stale playground imports old `CocpitTracker` class | High | Replace with `@cocpit/sdk` `init()` / `track()` API |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] None.

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Update `apps/playground` to test `@cocpit/core` routes and `@cocpit/sdk` events locally.
- DELIVERABLES: `apps/playground/**`.
- ACCEPTANCE CRITERIA: Above 3 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added (not required for `apps/*`)
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
