> Purpose: Phase 13 plan for apps/dashboard local, read-only SDK analytics dashboard.
> Phase: 13 — SDK analytics dashboard
> Status: DONE-WITH-GAPS
> Depends on: 03, 09
> Blocks: 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/01-MISSION.md` and `project/04-USE-CASES.md` highlight unified cross-tool analytics as a core Cocpit value proposition; a dev-facing, read-only viewer in `apps/dashboard` lets developers inspect collected `CocpitEvent` streams from a local JSONL file without adding a database to `@cocpit/core`.

# In scope (explicit list)
- Build `apps/dashboard` (`@cocpit-dashboard/dashboard`, `"private": true`) with Vite 5, React 18, TypeScript, and Vitest.
- Add append-only JSONL `EventStore` (`src/server/store.ts`), pure aggregators (`src/server/aggregator.ts`), deterministic seeder (`src/server/seeder.ts`), Hono API (`src/server/api.ts`), and Vite plugin (`src/server/vite-plugin.ts`).
- Build 5-panel UI (`SummaryPanel`, `ByToolPanel`, `TimeSeriesPanel` with hand-rolled SVG, `TopErrorsPanel`, `RecentEventsPanel` + `FilterBar`) and `scripts/seed.ts`.
- Add unit & integration tests under `apps/dashboard/tests/` and update docs/notes/changeset.

# Out of scope (explicit rejections)
- Production database, auth, retention policies, alerting, or public deployment.
- Chart libraries (`recharts`, `chart.js`, `d3`, `visx`) or `<iframe>` elements.
- Modifying `packages/*/src/`, `examples/*/src/`, `apps/playground/src/`, or `apps/docs/src/`.

# Packages / files touched
- `apps/dashboard/**` — server, UI, CLI seeder, tests, README
- `README.md`, `project/{00-INDEX,12-EXAMPLES,07-FEATURES}.md`, `.changeset/analytics-dashboard.md`, `notes/`

# Public API surface introduced (if any)
None (`apps/dashboard` private dev app only).

# Acceptance criteria (all must be true before marking DONE)
- [x] `apps/dashboard` server, 5-panel UI, CLI seeder, 4 test files, and README committed on `main`.
- [ ] `pnpm --filter @cocpit-dashboard/dashboard build`, `test`, `typecheck`, `seed`, and `pnpm lint` pass (skipped per user instruction).

# Tests required
- `apps/dashboard/tests/store.test.ts` — JSONL append, `appendMany`, `readAll`, `readTail`, `maxBytes`.
- `apps/dashboard/tests/aggregator.test.ts` — `summarize`, `groupByTool`, `bucketByHour`, `topErrors`, `filterEvents`, `recentEvents`.
- `apps/dashboard/tests/seeder.test.ts` — determinism and 60/20/15/5 distribution.
- `apps/dashboard/tests/api-integration.test.ts` — `/api/collect` -> `/api/dashboard/*` end-to-end.

# Size / performance budget (if applicable)
- `apps/dashboard/dist` `< 250 KB`; `pnpm --filter @cocpit-dashboard/dashboard test` `< 15s`.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Large JSONL file slows tail reads | Low | `readTail` reads backwards in 64 KB chunks; `maxBytes` caps appends at 100 MB |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 5 Phase 13 items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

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
- [ ] Run `pnpm install`, `pnpm --filter @cocpit-dashboard/dashboard build`, `pnpm --filter @cocpit-dashboard/dashboard test`, `pnpm --filter @cocpit-dashboard/dashboard seed --count=100`, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Dashboard tests and browser render passed; seed 100 isolated JSONL events, four exact before/after Toast visual pairs passed first versioned run. Local read-only analytics harness only, no real backend deployment.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
