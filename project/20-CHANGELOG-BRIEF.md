> Purpose: Template for how every future change must be logged.

# 20 — Changelog Brief (How Changes Must Be Logged)

Every change to Cocpit must leave a trace in **three** places:

1. **`project/logs/YYYY-MM-DD_<topic>.md`** — what was done, files touched,
   commit hash, phase/step breakdown.
2. **`project/features/<feature>.md`** — updated truth about the feature
   (functions, files, behavior).
3. **`docs/`** — user-facing docs updated in the same commit when behavior
   changes.

Plus a **Changeset** (`pnpm changeset`) for any publishable package change.

## Log entry template

```md
# YYYY-MM-DD — <topic>

**Commit:** `<hash>` — `<message>`
**Type:** feat | fix | chore | docs | refactor
**Packages touched:** @cocpit/core, ...

## What changed
- <bullet per change>

## Files affected
- `path/to/file` — <why>

## Decisions
- <any deviation from brief/plans, with rationale>

## Verification
- `pnpm lint` ✅ / `pnpm typecheck` ✅ / `pnpm test` ✅ / `pnpm build` ✅
```

## Rules

- Never rewrite history — append new log files.
- If a change contradicts this brief, update the brief file **and** record
  the decision in `project/planning/`.
- Ambiguities discovered mid-work go to
  [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md) — not into guesses.
