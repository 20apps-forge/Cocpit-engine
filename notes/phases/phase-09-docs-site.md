> Purpose: Phase 09 plan for building apps/docs documentation site with Astro Starlight.
> Phase: 09 — Docs site
> Status: DONE-WITH-GAPS
> Depends on: 02, 03, 04, 05
> Blocks: 13, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/03-AUDIENCE.md`, `project/17-ROADMAP.md`, and `apps/docs/` require a canonical, buildable, link-valid documentation site covering installation, concepts, packages, API references, deployment targets, guides, and limitations.

# In scope (explicit list)
- Replace `apps/docs` Next.js stub with Astro Starlight (`@astrojs/starlight@^0.28.0`) and 30 documentation pages.
- Add `apps/docs/scripts/generate-config-reference.ts` to auto-generate `reference/config-reference.md` from `@cocpit/config` Zod schemas.
- Add `apps/docs/tests/{link-integrity,content-presence}.test.ts` and wire into root `vitest.config.ts`.
- Update `README.md`, `project/00-INDEX.md`, `project/12-EXAMPLES.md`, `.changeset/docs-site.md`, and `notes/`.

# Out of scope (explicit rejections)
- Deploying `apps/docs` to Cloudflare Pages, Vercel, Netlify, or GitHub Pages.
- Adding analytics, custom domains, i18n, or external search backends beyond Pagefind.
- Modifying `packages/*/src/` or `examples/*/src/`.

# Packages / files touched
- `apps/docs/**` — Astro Starlight config, 30 pages, generator script, tests, README
- `vitest.config.ts`, `README.md`, `project/{00-INDEX,12-EXAMPLES}.md`, `.changeset/docs-site.md`

# Public API surface introduced (if any)
None (`apps/docs` web application only).

# Acceptance criteria (all must be true before marking DONE)
- [x] `apps/docs/` exists with all 30 pages, generator script, and tests committed on `main`.
- [ ] `pnpm --filter @cocpit-docs/docs build` and `test` pass (skipped per user instruction).

# Tests required
- `apps/docs/tests/link-integrity.test.ts` — verifies every internal `href`/`src` in `dist/` resolves.
- `apps/docs/tests/content-presence.test.ts` — verifies all 30 pages exist, `>= 20` lines, generated header, and no placeholders.

# Size / performance budget (if applicable)
- `apps/docs/dist/` under 15 MB; build under 60 seconds.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Docs drift from implemented config/SDK schemas | Medium | Auto-generate `config-reference.md` directly from `@cocpit/config` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 5 Phase 09 items + missing `.describe()` fields in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [x] README updated
- [x] `project/` docs updated where drift occurred
- [x] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`

# Gaps carried forward
- [ ] Run `pnpm install`, `pnpm --filter @cocpit-docs/docs build`, `pnpm --filter @cocpit-docs/docs test`, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Phase 01 docs build/typecheck/link/browser passed. First versioned run identified Astro content-root inventory incompatibility; corrected explicit embedded exception, 30 generated real pages required on current candidate. Do not claim this residual closed before current CI.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
