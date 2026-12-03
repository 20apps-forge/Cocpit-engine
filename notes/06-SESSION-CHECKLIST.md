> Purpose: Operational checklist executed before, during, and after every implementation session.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Session Checklist

## Pre-session

- [ ] Read `notes/00-INDEX.md`
- [ ] Read `notes/03-SCOPE-LOCK.md`
- [ ] Read `notes/phases/phase-XX-*.md` (the phase being executed)
- [ ] Read `notes/05-AGENT-DIRECTION.md`
- [ ] Confirm current state by running: `pnpm install && pnpm build && pnpm test && pnpm lint && pnpm typecheck` — all must pass
- [ ] If any pre-check fails: do NOT start the phase; log the failure in `notes/99-OPEN-QUESTIONS.md` and stop

## During session

- [ ] Only touch files listed in the phase's "Packages / files touched" section
- [ ] If a needed file is not listed, add it to the phase file FIRST, commit that change, then proceed
- [ ] Add TSDoc to every new export
- [ ] Add or update tests for every new public behavior
- [ ] Run `pnpm lint` and `pnpm typecheck` after each major file addition

## Post-session

- [ ] All acceptance criteria in the phase file marked `[x]`
- [ ] `pnpm build && pnpm test && pnpm lint && pnpm typecheck` all green
- [ ] Updated `notes/02-PHASE-OVERVIEW.md` — phase status changed
- [ ] Updated `notes/01-CURRENT-STATE.md` — reflect new reality
- [ ] Updated `project/` docs where drift occurred
- [ ] `.changeset/*.md` entry added (for publishable package code changes)
- [ ] Updated `notes/08-CHANGELOG-BRIEF.md` — append a session entry
- [ ] Logged any new open questions in `notes/99-OPEN-QUESTIONS.md`
- [ ] Wrote a commit using `notes/07-COMMIT-CONVENTION.md`
