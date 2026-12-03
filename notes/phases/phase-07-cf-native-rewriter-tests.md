> Purpose: Phase 07 plan for Cloudflare-native HTMLRewriter tests using miniflare.
> Phase: 07 — CF-native rewriter tests
> Status: DONE-WITH-GAPS
> Depends on: 02, 06
> Blocks: 14, 15
> Estimated size: S
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
Phase 02 and Phase 06 tested only the Node `cheerio` path of `rewriteHtml()`. `project/05-WHERE-WHEN.md` and `notes/09-RISK-REGISTER.md` (R-05) require verifying that Cloudflare's native streaming `HTMLRewriter` produces identical results.

# In scope (explicit list)
- Add `miniflare` (`^3.20240909.0`) devDependency to `packages/core/package.json`.
- Add 13 input-only fixtures + `index.json` under `packages/core/test/fixtures/rewrite/` and `rewriter-worker.mjs`.
- Add `packages/core/test/helpers/{miniflare,node-rewrite}.ts` and `packages/core/src/rewrite/parity.test.ts`.
- Add `packages/core/PARITY.md`, update `packages/core/README.md`, `.changeset/cf-parity.md`, and `notes/`.

# Out of scope (explicit rejections)
- Adding runtime dependencies to `@cocpit/core`.
- Deploying to live Cloudflare accounts in CI.
- Changing the public API of `rewriteHtml()` or `rewriteCss()`.

# Packages / files touched
- `packages/core/{package.json,tsconfig.json,PARITY.md,README.md}`
- `packages/core/test/fixtures/rewrite/*` and `packages/core/test/fixtures/rewriter-worker.mjs`
- `packages/core/test/helpers/{miniflare,node-rewrite}.ts`
- `packages/core/src/rewrite/parity.test.ts`, `.changeset/cf-parity.md`, `project/07-FEATURES.md`

# Public API surface introduced (if any)
None (test suite and documentation only).

# Acceptance criteria (all must be true before marking DONE)
- [x] `miniflare.ts`, `node-rewrite.ts`, `rewriter-worker.mjs`, 13 fixtures + `index.json`, `parity.test.ts`, and `PARITY.md` committed on `main`.
- [ ] `.github/workflows/ci.yml` `parity` job added by maintainer (blocked by MCP token lacking `workflow` scope).
- [ ] `pnpm --filter @cocpit/core build && pnpm --filter @cocpit/core test -- parity` passes in `< 20s` (skipped per user instruction).

# Tests required
- `packages/core/src/rewrite/parity.test.ts` — Worker-runtime `HTMLRewriter` vs Node `cheerio` parity across 13 fixtures.

# Size / performance budget (if applicable)
- Zero impact on `@cocpit/core` runtime bundle size (`devDependencies` only); parity suite target `< 20s`.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| `HTMLRewriter` and `cheerio` diverge on edge-case HTML | Medium | Document in `packages/core/PARITY.md` and fix bugs in `html.ts` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 4 Phase 07 items + `.github/workflows/ci.yml` `parity` job note in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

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
- [ ] Add `parity` job to `.github/workflows/ci.yml` (requires `workflow` token scope).
- [ ] Run `pnpm install`, `pnpm --filter @cocpit/core build`, and `pnpm --filter @cocpit/core test -- parity` to populate final verified counts in `packages/core/PARITY.md`.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Real native Miniflare Worker vs Node parity and streaming 40/40 in both runs; prior 39 strict fixture assertions unchanged. CI gate is within check job, not a separate named parity job. No external deployed Worker proof.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
