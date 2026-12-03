# AGENTS.md — Cocpit Project Rules

Rules for any AI agent or developer working in this repository. Follow these
strictly on every task.

## Repository layout

This is a pnpm + turbo monorepo. Packages live in `packages/`, apps in `apps/`,
examples in `examples/`.

## Documentation folders (mandatory conventions)

### `notes/` — development-time scratch notes

- `notes/` is **only** for development-time notes, planning, and markdown
  scratch work. Nothing here is user-facing documentation.
- **Before starting any update, change, or new work**, write the plan/report
  in `notes/` first.
- Keep step/phase logs of every update/fix here.
- Record *what* was implemented, *when*, and *why*.
- `notes/BASELINE/` holds frozen baseline snapshots — do not modify existing
  baseline files; add new dated snapshots instead.

### `project/` — permanent project knowledge base (committed to git)

- `project/` stores **all** project details A–Z: development history, planning,
  feature specs, and update/fix logs. It is committed to git.
- Every feature/page/module gets a detailed markdown file under
  `project/features/`.
- **On every code change** (add/update/fix), you MUST update `project/` in the
  same commit:
  - What changed, which files, which logic moved where.
  - Which functions exist, what each does, and where it lives.
  - How things are set up, which modules are used and why.
  - Step/phase logs of the update.
  - Timestamp of when each update/fix was implemented.
- `project/logs/` holds chronological phase logs; `project/planning/` holds
  plans and decisions.

### `docs/` — user-facing documentation (committed to git)

- `docs/` contains **all** A–Z user guidelines: every feature — what it does,
  why, where, when it works, and how to use it.
- No detail may be omitted. Apps usage, pages, buttons — everything a user
  needs must be documented.
- **Accuracy is mandatory**: all details must be real and exact. Never guess,
  assume, or write incorrect information. Verify against the actual code
  before documenting.
- Keep `docs/MANIFEST.md` and each folder's `MANIFEST.md` up to date.

## Folder convention (applies to EVERY folder)

- Every folder MUST contain a `README.md` explaining: what the folder is for,
  why it exists, when to use it, and how.
- Every folder MUST contain a `MANIFEST.md` listing every file/subfolder inside
  it with its name, phase/status, and a one-line description.
- When adding files/folders, update the parent folder's `MANIFEST.md`.

## Code style

- TypeScript strict mode, ESM. Follow `biome.json` for lint/format.
- Verify with `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` before
  considering work done.
