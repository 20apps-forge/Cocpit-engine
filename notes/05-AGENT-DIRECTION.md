> Purpose: Mandatory rules for any AI agent working on Cocpit, with explicit enforcement mechanisms.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# AI Agent Direction

1. **Read before you write.** Every agent must read `notes/00-INDEX.md`, `notes/03-SCOPE-LOCK.md`, and the target `notes/phases/phase-XX-*.md` before modifying any file.
   - **Enforcement:** Pre-session checklist sign-off in `notes/06-SESSION-CHECKLIST.md` and human PR review.
2. **If a phase is not in `notes/`, it does not exist.** No freelancing, no unapproved side quests, and no combining phases unless `notes/02-PHASE-OVERVIEW.md` marks them parallelizable.
   - **Enforcement:** PR diff audit against the active phase's "Packages / files touched" list.
3. **Never change a locked decision.** Any change to `notes/03-SCOPE-LOCK.md` requires a written ADR under `notes/adr/` approved before implementation.
   - **Enforcement:** `package.json` dependency diff check and PR review against `notes/03-SCOPE-LOCK.md`.
4. **Every session must end with `notes/06-SESSION-CHECKLIST.md` executed.** No phase may be reported as `DONE` with unchecked post-session items.
   - **Enforcement:** PR checklist and `notes/08-CHANGELOG-BRIEF.md` entry check.
5. **Never publish, never configure registries, never automate releases.** Publishing and release automation are permanently out of scope for this plan.
   - **Enforcement:** `grep` / PR review rejecting changes to `.github/workflows/release.yml`, `npm publish`, or registry scripts.
6. **Never invent features.** If a requested or tempting feature is absent from `project/07-FEATURES.md` and `notes/phases/`, refuse and log it in `notes/99-OPEN-QUESTIONS.md`.
   - **Enforcement:** Feature traceability check against `project/07-FEATURES.md`.
7. **Tests are non-negotiable.** No phase is `DONE` until its unit/integration tests pass; never delete or skip a failing test to make CI green.
   - **Enforcement:** CI `pnpm test` (`vitest run`) and diff review for `.skip` / `.only`.
8. **One phase per session.** Do not mix work from multiple phases in one branch or PR.
   - **Enforcement:** Branch naming (`phase-XX/<slug>`) and single-phase PR scope review.
9. **Report, do not fix, out-of-scope bugs.** If you discover a bug in another phase's package, log it in `notes/99-OPEN-QUESTIONS.md` and continue your assigned phase.
   - **Enforcement:** PR diff check ensuring only listed phase files are modified.
10. **Respect the size budget.** Keep `@cocpit/sdk` IIFE `< 15 KB` gzipped (ESM `< 12 KB` gzipped) and `@cocpit/core` main entry `< 25 KB` gzipped; stop and trim if exceeded.
    - **Enforcement:** `pnpm --filter @cocpit/sdk size` (`size-limit`) and `gzip -c` checks in CI.
