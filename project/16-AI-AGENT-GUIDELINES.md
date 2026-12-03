> Purpose: Mandatory rules for ANY AI agent working on Cocpit.

# 16 — AI Agent Guidelines

These rules are mandatory for every AI agent (Devin, Copilot, etc.) and apply
on top of `AGENTS.md`.

## Prime directives

1. **When in doubt, read this folder.** `project/` is the source of truth —
   especially [00-INDEX.md](./00-INDEX.md) and
   [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md).
2. **Never invent features.** If it is not in
   [07-FEATURES.md](./07-FEATURES.md), do not build it.
3. **Never change the tech stack.** Locked list:
   [09-TECH-STACK.md](./09-TECH-STACK.md). Disagree → open question, not code.
4. **Never add scope** from [13-NON-GOALS.md](./13-NON-GOALS.md).

## Workflow rules

- **Before starting work:** write the plan in `notes/` (per `AGENTS.md`).
- **Always add a Changeset** when touching publishable packages.
- **Always update related docs** in the same commit:
  - `project/features/<feature>.md` for the feature touched.
  - `project/logs/YYYY-MM-DD_<topic>.md` for the work done.
  - `docs/` when user-facing behavior changes.
  - Parent `MANIFEST.md` when files/folders are added.
- **Verify before done:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
- **Accuracy over speed:** if docs and code disagree, fix the docs to match
  verified code behavior — or flag the discrepancy in
  [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md).

## Code rules

- Follow [15-CODING-STANDARDS.md](./15-CODING-STANDARDS.md) exactly.
- Respect [14-CONSTRAINTS.md](./14-CONSTRAINTS.md): size budgets, no Node APIs
  in Workers entry, zero lint warnings.
- Every new exported function gets TSDoc + ≥1 unit test.
- Prefer editing existing files; do not create files unless required.

## Communication rules

- Report what you changed, which files, and which rules you followed.
- If blocked by ambiguity: stop, write it to `19-OPEN-QUESTIONS.md`, ask.
- Never claim done without running verification commands.
