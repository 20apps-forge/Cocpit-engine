> Purpose: Phase 07 plan for Cloudflare-native HTMLRewriter tests using miniflare.
> Phase: 07 — CF-native rewriter tests
> Status: PLANNED
> Depends on: 02, 06
> Blocks: 14, 15
> Estimated size: S
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
Phase 02 tested only the Node `cheerio` path of `rewriteHtml()`. `project/05-WHERE-WHEN.md` and `project/19-OPEN-QUESTIONS.md` require verifying that Cloudflare's native streaming `HTMLRewriter` produces identical results.

# In scope (explicit list)
- Add `miniflare` devDependency to `packages/core` (or root test harness) for Worker runtime tests.
- Add `packages/core/src/rewrite.cf.test.ts` testing `rewriteHtml(..., { useNativeRewriter: true })` and `createWorkerHandler()`.
- Verify parity between `HTMLRewriter` and `cheerio` outputs for canonical tags, `href`/`src`/`srcset`/`action`/`poster`, and inline `<style>` blocks.

# Out of scope (explicit rejections)
- Adding runtime dependencies to `@cocpit/core`.
- Deploying to live Cloudflare accounts in CI.
- Changing the public API of `rewriteHtml()`.

# Packages / files touched
- `packages/core/package.json` — `miniflare` devDependency
- `packages/core/src/rewrite.cf.test.ts` — CF `HTMLRewriter` parity test suite
- `project/19-OPEN-QUESTIONS.md` — check off CF-native `HTMLRewriter` test item

# Public API surface introduced (if any)
None (test suite only).

# Acceptance criteria (all must be true before marking DONE)
- [ ] All 9+ `rewriteHtml` scenarios pass under `miniflare` with `useNativeRewriter: true`.
- [ ] `srcset` rewriting parity verified between CF `HTMLRewriter` and `cheerio`.
- [ ] `pnpm test`, `pnpm lint`, and `pnpm typecheck` pass.

# Tests required
- `packages/core/src/rewrite.cf.test.ts` — Worker-runtime `HTMLRewriter` + `createWorkerHandler` end-to-end parity tests.

# Size / performance budget (if applicable)
- Zero impact on `@cocpit/core` runtime bundle size (`devDependencies` only).

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| `HTMLRewriter` and `cheerio` diverge on edge-case HTML | Medium | Fix discrepancies directly in `packages/core/src/rewrite/html.ts` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-6` `srcset` rewriting, CF-native `HTMLRewriter` tests in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Add `miniflare`-based Cloudflare `HTMLRewriter` parity tests for `@cocpit/core`.
- DELIVERABLES: `packages/core/src/rewrite.cf.test.ts`, `miniflare` devDependency, `19-OPEN-QUESTIONS.md` update.
- ACCEPTANCE CRITERIA: Above 3 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added (if `rewrite/html.ts` modified)
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
