# Rewriter parity: Cloudflare Workers vs Node

This document records the parity status between the two rewriter paths.

- Cloudflare Workers path: uses native `HTMLRewriter` + pure CSS/sourcemap string rewriters.
- Node path: uses `cheerio` + pure CSS/sourcemap string rewriters.

Both paths are exercised by `src/rewrite/parity.test.ts` against the fixtures in `test/fixtures/rewrite/`.

## Summary

- Total fixtures: 13
- Identical: Pending CI/miniflare execution (see `notes/99-OPEN-QUESTIONS.md`)
- Documented divergences: 0

## Known divergences

None as of 2026-12-03 (pending initial `miniflare` execution in CI).

## Procedure to add a divergence

1. Reproduce in a fixture under `test/fixtures/rewrite/`.
2. Add a `### DIVERGENCE: ...` block here.
3. Fix the diverging path if it is a bug.
4. Rerun `pnpm --filter @cocpit/core test`.
