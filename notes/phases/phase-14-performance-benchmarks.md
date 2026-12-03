> Purpose: Phase 14 plan for cold-start, proxy latency benchmarks, and automated size-regression guards.
> Phase: 14 — Performance benchmarks
> Status: PLANNED
> Depends on: 03, 06, 07, 11
> Blocks: 15
> Estimated size: S
> Owner: shared
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/14-CONSTRAINTS.md` mandates `< 20 ms` p50 added proxy latency on Cloudflare Workers, `< 15 KB` gzipped for `@cocpit/sdk` IIFE, and `< 25 KB` gzipped for `@cocpit/core` main entry.

# In scope (explicit list)
- Add benchmark scripts under `scripts/bench.ts` measuring route matching, HTML rewriting, and mock proxy overhead on Node and `miniflare`.
- Add CI/script size-regression check verifying `@cocpit/sdk` (`< 15 KB` gz IIFE, `< 12 KB` gz ESM) and `@cocpit/core` (`< 25 KB` gz main entry).
- Document measured baseline numbers in `project/logs/`.

# Out of scope (explicit rejections)
- Adding heavy APM or external telemetry agents to `@cocpit/core`.
- Changing the bundler (`tsup` locked) or runtime framework (`Hono` locked).
- Modifying `.github/workflows/release.yml` for package publishing.

# Packages / files touched
- `scripts/bench.ts` and `scripts/check-size.ts` — benchmark and size guard scripts
- `.github/workflows/ci.yml` — run size check in CI
- `project/logs/` — record baseline benchmark results

# Public API surface introduced (if any)
None (verification scripts only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] `@cocpit/sdk` IIFE `< 15 KB` gz and `@cocpit/core` main entry `< 25 KB` gz verified in CI.
- [ ] Measured p50 added overhead on HTML routes is `< 20 ms` in local/miniflare benchmark.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.

# Tests required
- Automated size-guard assertions in `scripts/check-size.ts` and `pnpm --filter @cocpit/sdk size`.

# Size / performance budget (if applicable)
- `@cocpit/sdk` IIFE `< 15 KB` gz; `@cocpit/core` main entry `< 25 KB` gz; HTML proxy overhead `< 20 ms` p50.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| CI runner variance skews latency numbers | Medium | Report median p50/p95 across 100+ local iterations |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] None.

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Add performance benchmarks and enforce bundle size budgets for `@cocpit/core` and `@cocpit/sdk`.
- DELIVERABLES: `scripts/bench.ts`, `scripts/check-size.ts`, CI size step, benchmark log.
- ACCEPTANCE CRITERIA: Above 3 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added (if package code changed)
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
