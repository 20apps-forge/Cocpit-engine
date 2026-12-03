> Purpose: Phase 13 plan for a minimal read-only SDK analytics dashboard view.
> Phase: 13 — SDK analytics dashboard
> Status: PLANNED
> Depends on: 03, 09
> Blocks: 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/01-MISSION.md` and `project/04-USE-CASES.md` highlight unified cross-tool analytics as a core Cocpit value proposition; a minimal read-only viewer in `apps/docs` (or `apps/dashboard`) lets operators inspect collected `CocpitEvent` streams without adding a database to `@cocpit/core`.

# In scope (explicit list)
- Add a minimal read-only event stream/summary view inside `apps/docs` (under `/dashboard` or `/inspector`) consuming an operator-supplied in-memory/JSON collector feed.
- Display event counts by `tool` and `type` (`pageview`, `click`, `error`, `custom`) using non-PII fields only.
- Add component/unit tests for event aggregation helpers.

# Out of scope (explicit rejections)
- Adding any database driver, ORM, or PII storage in `@cocpit/core` (`project/13-NON-GOALS.md`).
- User profile tracking or cross-tab identity stitching.
- Embedding external dashboards via iframes.

# Packages / files touched
- `apps/docs/src/app/dashboard/**` — read-only event viewer UI and aggregation helpers
- `docs/` — document how to connect `createCollector()` to the viewer

# Public API surface introduced (if any)
None (`apps/docs` UI route only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] Read-only dashboard renders aggregated counts by tool and event type from sample/live JSON batches.
- [ ] Zero PII fields displayed or stored.
- [ ] `pnpm --filter @cocpit/docs build`, `pnpm test`, `pnpm lint`, and `pnpm typecheck` pass.

# Tests required
- Aggregation helper unit tests under `apps/docs/src/`.

# Size / performance budget (if applicable)
- Zero impact on `@cocpit/core` or `@cocpit/sdk` bundle sizes.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Scope creeps into building a full analytics backend | Medium | Keep strictly read-only over in-memory/JSON collector output |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-2` Collect endpoint ownership in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Build a minimal read-only SDK event viewer in `apps/docs`.
- DELIVERABLES: `apps/docs/src/app/dashboard/**`, aggregation tests, docs update.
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
