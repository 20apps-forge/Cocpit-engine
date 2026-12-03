# Rewriter parity: Cloudflare Workers vs Node

This document records the parity status between the two rewriter paths.

- Cloudflare Workers path: uses native `HTMLRewriter` + pure CSS/sourcemap string rewriters.
- Node path: uses `cheerio` + pure CSS/sourcemap string rewriters.

Both paths are exercised by `src/rewrite/parity.test.ts` against the fixtures in `test/fixtures/rewrite/`.

## Summary

- Total fixtures: 13
- Existing 13 fixtures: 39/39 strict assertions passed on exact source b91588afbf87673089eca047e846c45d5e525a1a, CI 47219526521.
- Oversized inline style (>1 MiB characters): Worker preserves original style text to bound buffering; Node buffered fallback still rewrites it. This is a deliberate documented size limitation, not a claim of unrestricted byte parity.
- New chunk-fed streaming acceptance pending hosted CI.

## Known divergences

The Worker oversized-style passthrough above is outside the 13 ordinary parity fixtures. No ordinary fixture divergence was observed in run 47219526521.

## Procedure to add a divergence

1. Reproduce in a fixture under `test/fixtures/rewrite/`.
2. Add a `### DIVERGENCE: ...` block here.
3. Fix the diverging path if it is a bug.
4. Rerun `pnpm --filter @cocpit/core test`.
