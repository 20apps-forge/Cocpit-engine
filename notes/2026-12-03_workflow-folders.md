# 2026-12-03 — Workflow documentation folders

## Plan

User requested a documentation workflow structure:

- `notes/` — dev-time notes/planning only; plan before every change; phase logs.
- `project/` — permanent A–Z project details (git-committed): features,
  logs, planning.
- `docs/` — user-facing A–Z guides; accuracy mandatory.
- Every folder gets `README.md` + `MANIFEST.md`.
- `AGENTS.md` holds all rules.

## Steps

1. Created `notes/` (+ `BASELINE/` with freeze rules).
2. Created `project/` with `features/`, `logs/`, `planning/`.
3. Restructured `docs/` into `getting-started/`, `guides/`, `workflows/`,
   `settings/`, `help/`; moved existing docs into matching folders.
4. Wrote `AGENTS.md` with all conventions.
5. Added `README.md` + `MANIFEST.md` to every meaningful folder
   (packages, apps, examples, docker, infrastructure, scripts, root).
6. Fixed `.gitignore`: `logs/` → `/logs/` so `project/logs/` stays tracked.

## Status

Done — pending commit.
