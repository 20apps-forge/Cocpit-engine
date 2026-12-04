> Purpose: Phase 14 plan for cold-start, proxy latency benchmarks, and automated size-regression guards.
> Phase: 14 — Performance benchmarks
> Status: DONE-WITH-GAPS
> Depends on: 03, 06, 07, 11
> Blocks: 15
> Estimated size: S
> Owner: shared
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/14-CONSTRAINTS.md` mandates `< 20 ms` p50 added proxy latency on Cloudflare Workers and strict gzipped bundle budgets for all `@cocpit/*` packages.

# In scope (explicit list)
- Add `scripts/bench/` (`size-limit.config.json`, `bundle-size.ts`, `cold-start.node.ts`, `latency.node.ts`, `latency.cf.ts`, `run-all.ts`, `report.ts`, `baselines.json`, `README.md`, and `fixtures/*`).
- Add `notes/benchmarks/{README.md,.gitkeep}` and `docs/BENCHMARKS.md`.
- Add `bench`, `bench:report`, `bench:update-baseline` scripts and `"tsx": "^4.19.0"` devDependency to root `package.json`.
- Update `project/07-FEATURES.md`, `.changeset/performance-benchmarks.md`, and `notes/`.

# Out of scope (explicit rejections)
- Modifying `packages/*/src/` or `examples/*/src/`.
- Micro-optimizing code during the benchmarking pass.
- Adding `benchmark.js`, `tinybench`, or external charting libraries.

# Packages / files touched
- `scripts/bench/**`, `docs/BENCHMARKS.md`, `notes/benchmarks/**`, `package.json`
- `project/07-FEATURES.md`, `.changeset/performance-benchmarks.md`, `notes/`

# Public API surface introduced (if any)
None (verification scripts only).

# Acceptance criteria (all must be true before marking DONE)
- [x] `scripts/bench/`, `docs/BENCHMARKS.md`, `notes/benchmarks/`, and root `package.json` scripts committed on `main`.
- [ ] `.github/workflows/bench.yml` added by maintainer (blocked by MCP token lacking `workflow` scope).
- [ ] `pnpm build && pnpm bench:update-baseline && pnpm bench:report` executed in CI/online environment to populate measured `baselines.json` and `docs/BENCHMARKS.md` (skipped per user instruction).

# Tests required
- `pnpm bench` and `pnpm bench:report` verification in CI.

# Size / performance budget (if applicable)
- All targets in `scripts/bench/size-limit.config.json`.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| CI runner variance skews latency numbers | Medium | Generous `1.30x`/`1.40x` tolerance multipliers in `baselines.json` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 5 Phase 14 items + `.github/workflows/bench.yml` maintainer note in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [x] README updated (`scripts/bench/README.md`)
- [x] `project/` docs updated where drift occurred
- [x] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`

# Gaps carried forward
- [ ] Add `.github/workflows/bench.yml` (requires `workflow` token scope).
- [ ] Run `pnpm install`, `pnpm build`, `pnpm bench:update-baseline`, `pnpm bench:report`, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Verified Phase 01 measured benchmark data captured as frozen reference with original tolerances. First versioned run baseline regeneration and fresh benchmark/report gates passed. Hosted fixture measurements only; final versioned sample belongs to exact accepted run. Separate bench workflow not necessary; CI carries the gates.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
