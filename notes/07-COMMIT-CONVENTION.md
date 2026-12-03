> Purpose: Branch naming and Conventional Commits rules for all Cocpit phases.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Commit Convention

## Branch naming

- Format: `phase-XX/<short-slug>` (e.g., `phase-04/react-bindings`, `phase-05/cli`).
- One phase per branch. Merge to `main` only after the phase's post-session checklist in [`06-SESSION-CHECKLIST.md`](./06-SESSION-CHECKLIST.md) is complete.

## Commit message format

Use Conventional Commits: `<type>(<scope>): <subject>`

- **Allowed types:** `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`
- **Allowed scopes:**
  - Package names: `core`, `sdk`, `react`, `cli`, `config`, `types`
  - Repo folders: `workspace`, `notes`, `examples`, `docs`
- Reject any commit message that references a phase not defined in `notes/phases/`.

## Examples

- `feat(react): implement CocpitProvider, useTrack, and useToolRoute`
- `test(core): add miniflare parity tests for HTMLRewriter`
- `docs(notes): update phase-04 status to DONE`
