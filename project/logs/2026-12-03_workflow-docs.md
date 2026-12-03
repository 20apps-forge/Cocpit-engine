# 2026-12-03 — Workflow documentation structure

**Type:** chore (docs/tooling only — no runtime code changed)

## What was done

- Added `notes/` dev-notes folder with `BASELINE/` freeze rules.
- Added `project/` permanent knowledge base: `features/`, `logs/`, `planning/`.
- Restructured `docs/` into `getting-started/`, `guides/`, `workflows/`,
  `settings/`, `help/`; relocated existing markdown docs into them.
- Created `AGENTS.md` codifying: notes-before-work rule, project/ update-on-
  every-change rule, docs accuracy rule, README+MANIFEST folder convention.
- Added `README.md` + `MANIFEST.md` to root and all top-level/package/app/
  example/infra folders.
- `.gitignore`: narrowed `logs/` to `/logs/` so `project/logs/` remains tracked.

## Files affected

- New: `AGENTS.md`, `MANIFEST.md`, `notes/**`, `project/**`, `docs/**` additions.
- Moved: `docs/getting-started.md` → `docs/getting-started/index.md`,
  `docs/config-reference.md` → `docs/guides/config-reference.md`,
  `docs/sdk-reference.md` → `docs/guides/sdk-reference.md`,
  `docs/deployment/README.md` → `docs/guides/deployment.md`.

## Notes

- Code under `packages/`, `apps/`, `examples/` untouched.
