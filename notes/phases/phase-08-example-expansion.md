> Purpose: Phase 08 plan for updating examples/nextjs-app, examples/docker-vps, and examples/coolify.
> Phase: 08 — Example expansion
> Status: PLANNED
> Depends on: 02, 03, 04, 05
> Blocks: 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/12-EXAMPLES.md` and `project/17-ROADMAP.md` require runnable examples for Next.js (`@cocpit/react`), Docker/VPS, and Coolify alongside the existing Cloudflare Worker, Node, and PHP examples.

# In scope (explicit list)
- Update `examples/nextjs-app` to use `@cocpit/react` (`CocpitProvider`, `useTrack`) and restore scripts.
- Update `examples/docker-vps` (`cocpit.config.ts`, `package.json`, `docker/Dockerfile` entrypoint) to match `@cocpit/config` and `@cocpit/core/node`.
- Update `examples/coolify` documentation and compose template to use `COCPIT_MAIN_DOMAIN` / `COCPIT_SDK_ENDPOINT`.
- Verify `window.Cocpit` global and Next.js App Router pageview tracking (`OQ-8`, `OQ-9`).

# Out of scope (explicit rejections)
- Creating new examples outside `examples/`.
- Modifying `@cocpit/core`, `@cocpit/sdk`, or `@cocpit/react` runtime APIs.
- Deploying live infrastructure or publishing Docker images to a registry.

# Packages / files touched
- `examples/nextjs-app/**` — Next.js App Router + `@cocpit/react`
- `examples/docker-vps/**` and `docker/Dockerfile` — Node server + Docker config
- `examples/coolify/**` and `infrastructure/coolify/deployment.md` — Coolify setup

# Public API surface introduced (if any)
None (example applications only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] `examples/nextjs-app` builds and typechecks cleanly with `@cocpit/react`.
- [ ] `examples/docker-vps` config validates against `CocpitConfigSchema` and starts via `serveNode()`.
- [ ] `examples/coolify` docs reflect current `COCPIT_*` env vars.
- [ ] `pnpm lint`, `pnpm typecheck`, and `pnpm build` pass.

# Tests required
- Build/typecheck verification for each updated example (`tsc --noEmit` / `next build`).

# Size / performance budget (if applicable)
- Not applicable.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Next.js App Router `pushState` misses route transitions | Medium | Test navigation events in `examples/nextjs-app` (`OQ-8`) |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-8` SPA framework coverage, `OQ-9` IIFE global name in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Align `examples/nextjs-app`, `examples/docker-vps`, and `examples/coolify` with v0.1 packages.
- DELIVERABLES: Updated example configs, code, READMEs, and `docker/Dockerfile` entrypoint.
- ACCEPTANCE CRITERIA: Above 4 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added (not required for `examples/*`)
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
