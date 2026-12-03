> Purpose: Phase 15 plan for final v0.1 scope audit, doc-completeness check, test gate, and v0.1 changelog.
> Phase: 15 — v0.1 freeze and audit
> Status: PLANNED
> Depends on: 00, 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14
> Blocks: None
> Estimated size: S
> Owner: shared
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/17-ROADMAP.md` defines the v0.1 Definition of Done across all packages, examples, docs, and CI gates; this phase audits every requirement before freezing v0.1.

# In scope (explicit list)
- Audit all `notes/phases/phase-00` through `phase-14` statuses (all must be `DONE`).
- Audit `project/07-FEATURES.md`, `project/14-CONSTRAINTS.md`, and `notes/03-SCOPE-LOCK.md` for drift or rejections.
- Verify TSDoc coverage on all public exports and `>= 1` unit test per exported function.
- Update `CHANGELOG.md` for v0.1 milestone summary (without publishing or automating releases).

# Out of scope (explicit rejections)
- Publishing packages to npm or GitHub Packages.
- Configuring automated release workflows or version-bump publishing.
- Implementing v0.2/v0.3/v1.0 features.

# Packages / files touched
- `notes/01-CURRENT-STATE.md`, `notes/02-PHASE-OVERVIEW.md`, `notes/08-CHANGELOG-BRIEF.md` — final v0.1 status
- `project/17-ROADMAP.md`, `project/07-FEATURES.md` — mark v0.1 deliverables complete
- `CHANGELOG.md` — v0.1 milestone summary

# Public API surface introduced (if any)
None (audit and freeze only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] Phases 00-14 are all marked `DONE` in `notes/02-PHASE-OVERVIEW.md`.
- [ ] `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` all pass.
- [ ] Zero unresolved blocking items in `notes/99-OPEN-QUESTIONS.md`.
- [ ] `CHANGELOG.md` and `project/17-ROADMAP.md` reflect v0.1 completion.

# Tests required
- Full workspace `pnpm test` and `pnpm --filter @cocpit/sdk size` pass.

# Size / performance budget (if applicable)
- All `project/14-CONSTRAINTS.md` budgets verified green.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Undocumented drift discovered during freeze | Medium | Fix docs or log as explicit v0.2 open question before freezing |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] Review all remaining items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md) and confirm v0.2+ deferral.

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Execute final v0.1 scope, test, doc, and size-budget audit across the repository.
- DELIVERABLES: Updated `notes/`, `project/17-ROADMAP.md`, `project/07-FEATURES.md`, `CHANGELOG.md`.
- ACCEPTANCE CRITERIA: Above 4 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
