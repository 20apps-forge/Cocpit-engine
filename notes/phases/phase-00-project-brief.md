> Purpose: Phase 00 record for the A-Z project brief under /project/.
> Phase: 00 — Project brief
> Status: DONE
> Depends on: None
> Blocks: 01
> Estimated size: S
> Owner: plan
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/00-INDEX.md` through `project/20-CHANGELOG-BRIEF.md` establish the single source of truth for Cocpit's mission, architecture, locked tech stack, features, constraints, and roadmap.

# In scope (explicit list)
- Create `project/00-INDEX.md` through `project/20-CHANGELOG-BRIEF.md`.
- Update root `README.md` with overview and links to `project/`.

# Out of scope (explicit rejections)
- Writing any application or package code.
- Adding features outside `project/07-FEATURES.md`.
- Configuring package publishing or release automation.

# Packages / files touched
- `project/00-INDEX.md` through `project/20-CHANGELOG-BRIEF.md` — full A-Z brief
- `README.md` — project overview and quick links

# Public API surface introduced (if any)
None (documentation only).

# Acceptance criteria (all must be true before marking DONE)
- [x] All 21 brief files exist under `project/`.
- [x] Root `README.md` links to `project/00-INDEX.md`.

# Verified present
- `project/00-INDEX.md` through `project/20-CHANGELOG-BRIEF.md` verified in commit `66a11ac`.
- `project/11-SDK-REFERENCE.md` updated in Phase 03.

# Tests required
- None (documentation only).

# Size / performance budget (if applicable)
- Not applicable.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Brief drifts from implementation | Medium | Enforce `project/16-AI-AGENT-GUIDELINES.md` and `notes/06-SESSION-CHECKLIST.md` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] Tracked in [`notes/99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md) (`OQ-1` to `OQ-10`).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md` (already executed in commit `66a11ac`).

# Definition of Done (final, external)
- [x] All acceptance criteria met
- [x] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Historical project brief delivered. Product decisions and non-goals remain explicit; no new product scope.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
