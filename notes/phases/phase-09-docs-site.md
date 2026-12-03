> Purpose: Phase 09 plan for building apps/docs documentation site.
> Phase: 09 — Docs site
> Status: PLANNED
> Depends on: 02, 03, 04, 05
> Blocks: 13, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/03-AUDIENCE.md`, `project/17-ROADMAP.md`, and `docs/` call for a developer-facing documentation site in `apps/docs` covering getting-started, config reference, SDK reference, and deployment guides.

# In scope (explicit list)
- Restore `apps/docs/package.json` scripts (`dev`, `build`, `start`, `typecheck`).
- Build Next.js pages in `apps/docs` rendering getting-started, `cocpit.config.ts` reference, `@cocpit/sdk` reference, and deployment guides (`cloudflare`, `docker`, `vps`, `coolify`).
- Keep `docs/` markdown files in sync with `project/10-CONFIG-REFERENCE.md` and `project/11-SDK-REFERENCE.md`.

# Out of scope (explicit rejections)
- Publishing `apps/docs` to a public domain or configuring hosting DNS.
- Adding a CMS or database backend to `apps/docs`.
- Adding marketing copy or unverified claims (`project/02-IDENTITY.md`).

# Packages / files touched
- `apps/docs/**` — Next.js docs app pages and layout
- `docs/**` — user-facing markdown documentation

# Public API surface introduced (if any)
None (`apps/docs` web application only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] `pnpm --filter @cocpit/docs build` and `typecheck` pass.
- [ ] All four guide sections (getting-started, config, SDK, deployment) render cleanly.
- [ ] `pnpm lint` passes with zero Biome warnings.

# Tests required
- Build and typecheck verification of `apps/docs`.

# Size / performance budget (if applicable)
- Static export / clean Next.js production build with zero runtime errors.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Docs drift from implemented config/SDK schemas | Medium | Source examples directly from `project/10` and `project/11` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] None beyond `project/19-OPEN-QUESTIONS.md`.

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Implement `apps/docs` rendering getting-started, config, SDK, and deployment guides.
- DELIVERABLES: `apps/docs/**`, `docs/**` sync.
- ACCEPTANCE CRITERIA: Above 3 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added (not required for `apps/*`)
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
