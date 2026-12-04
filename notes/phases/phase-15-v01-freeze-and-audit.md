> Purpose: Phase 15 plan for final v0.1 scope audit, doc-completeness check, test gate, and v0.1 changelog.
> Phase: 15 — v0.1 freeze and audit
> Status: DONE-WITH-GAPS
> Depends on: 00, 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14
> Blocks: None
> Estimated size: S
> Owner: shared
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/17-ROADMAP.md` defines the v0.1 Definition of Done across all packages, examples, docs, and CI gates; this phase prepares the audit records, root `CHANGELOG.md`, root `README.md`, and `.changeset/v0-1-0.md` before final verification.

# In scope (explicit list)
- Create `notes/audit/` (`phase-audit-report.md`, `public-api-verification.md`, `known-issues.md`, `freeze-declaration.md`, `final-green-run.md`).
- Create root `CHANGELOG.md` (`[0.1.0]`), polish root `README.md`, and add `.changeset/v0-1-0.md`.
- Update `notes/02-PHASE-OVERVIEW.md`, `notes/09-RISK-REGISTER.md`, `notes/08-CHANGELOG-BRIEF.md`, and `notes/99-OPEN-QUESTIONS.md`.

# Out of scope (explicit rejections)
- Publishing packages to npm or GitHub Packages (`pnpm publish`, `pnpm changeset publish`).
- Fabricating test/build outputs before running them in an online environment.

# Packages / files touched
- `notes/audit/*`, `CHANGELOG.md`, `README.md`, `.changeset/v0-1-0.md`
- `notes/{02-PHASE-OVERVIEW,08-CHANGELOG-BRIEF,09-RISK-REGISTER,99-OPEN-QUESTIONS}.md`

# Acceptance criteria
- [x] `notes/audit/*`, `CHANGELOG.md`, `README.md`, `.changeset/v0-1-0.md`, and `notes/` updates committed on `main`.
- [ ] All 20 commands in `notes/audit/final-green-run.md` pass in an online/CI environment (skipped per user instruction).
- [ ] `pnpm changeset version` run to promote `packages/*/package.json` to `0.1.0` and freeze banners added to `notes/03-SCOPE-LOCK.md` and `project/17-ROADMAP.md`.

# Gaps carried forward
- [ ] Execute `notes/audit/final-green-run.md` + `pnpm changeset version` + local `git tag -a v0.1.0 -m "v0.1.0 freeze"`.

## Approved consolidated recovery amendment (2026-12-04)

See [FINAL-RECOVERY-01](../FINAL-RECOVERY-01.md). User approved a single cross-package recovery scope for existing v0.1 defects and acceptance gaps. All existing acceptance gates remain open until evidence passes; publication and live deployment forbidden.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Phase 01/PATCH-01 scoped recovery accepted. Phase 02 prepares six public 0.1.0 manifests, SDK constant and changelogs without publish/tag; historical changesets consumed manually under scope. First versioned run 29/35 plus Docker 3/3, residuals corrected. Exact current run 47228301668 remains controlling; no freeze, merge or final acceptance on earlier evidence.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
