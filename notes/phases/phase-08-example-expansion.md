> Purpose: Phase 08 plan for updating examples/nextjs-app, examples/docker-vps, and examples/coolify.
> Phase: 08 — Example expansion
> Status: DONE-WITH-GAPS
> Depends on: 02, 03, 04, 05
> Blocks: 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/12-EXAMPLES.md` and `project/17-ROADMAP.md` require runnable examples for Next.js (`@cocpit/react`), Docker/VPS, and Coolify alongside the existing Cloudflare Worker, Node, and PHP examples.

# In scope (explicit list)
- Implement `examples/nextjs-app` with `createEngine` catch-all route, `createCollector` route, `@cocpit/react`, and proxy integration test.
- Implement `examples/docker-vps` with multi-stage `Dockerfile`, `docker-compose.yml`, `nginx/cocpit.conf`, `src/server.ts`, and structure test.
- Implement `examples/coolify` with `Dockerfile`, `docker-compose.yml`, `coolify.yml` (`keep_paths_as_is: true`), and structure test.
- Update root `vitest.config.ts` to include `examples/*/__tests__/**/*.test.ts`.

# Out of scope (explicit rejections)
- Modifying any `packages/*` source code.
- Running `docker build` / `docker push` in automated unit tests.
- Real Coolify/Traefik live deployment verification.

# Packages / files touched
- `examples/nextjs-app/**`, `examples/docker-vps/**`, `examples/coolify/**`
- `vitest.config.ts`, `.changeset/example-expansion.md`
- `project/{07-FEATURES,12-EXAMPLES}.md`

# Public API surface introduced (if any)
None (example applications only).

# Acceptance criteria (all must be true before marking DONE)
- [x] `examples/nextjs-app`, `examples/docker-vps`, and `examples/coolify` files, READMEs, and tests committed on `main`.
- [ ] `pnpm install`, `pnpm test`, `pnpm lint`, `pnpm typecheck`, and `docker compose config` pass (skipped per user instruction).

# Tests required
- `examples/nextjs-app/__tests__/engine-route.test.ts` — proxy + canonical injection against local origin.
- `examples/docker-vps/__tests__/structure.test.ts` — Dockerfile, Compose, Nginx config structure.
- `examples/coolify/__tests__/structure.test.ts` — `coolify.yml`, Traefik Compose labels, `Keep paths as-is` docs.

# Size / performance budget (if applicable)
- Whole `pnpm test` suite target `< 60s`.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Coolify Traefik strips path prefixes | High | Document `Keep paths as-is` prominently in `README.md` and `coolify.yml` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 4 Phase 08 items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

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
- [ ] Run `pnpm install`, `pnpm --filter @cocpit-examples/nextjs-app test`, `pnpm --filter @cocpit-examples/docker-vps test`, `pnpm --filter @cocpit-examples/coolify test`, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Node, Next, Docker/VPS, Coolify test gates, PHP built SDK browser smoke and three actual local containers qualified. No external platform deployment or credential use.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
