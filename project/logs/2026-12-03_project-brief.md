# 2026-12-03 — A–Z project brief written

**Type:** docs
**Packages touched:** none (documentation only)

## What changed

- Created the complete project brief under `project/`:
  `00-INDEX` through `20-CHANGELOG-BRIEF` — mission, identity, audience,
  use cases, deployment matrix, request lifecycle, features with acceptance
  criteria, architecture, locked tech stack, config & SDK references,
  runnable examples, non-goals, constraints, coding standards, AI-agent
  rules, roadmap v0.1–v1.0, glossary, open questions, changelog template.
- Rewrote root `README.md`: badges, pitch, "What is Cocpit", quick start
  (Worker + Docker), package table, links to brief and docs.
- Updated `project/MANIFEST.md` and `notes/MANIFEST.md`.

## Decisions

- Hono is the locked runtime framework per brief; the existing scaffold
  (plain fetch-based engine) predates it — flagged as OQ-10, alignment is a
  v0.1 task, not done in this docs pass.
- `mainDomain`, SDK `identify`, and canonical injection documented per brief
  but flagged as open questions where the scaffold diverges.

## Verification

- Docs-only change; no code touched. `pnpm` checks unaffected.
