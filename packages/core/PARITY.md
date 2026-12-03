# Rewriter parity: Cloudflare Workers vs Node

This document records the parity status between the two rewriter paths.

- Cloudflare Workers path: uses native `HTMLRewriter` + pure CSS/sourcemap string rewriters.
- Node path: uses `cheerio` + pure CSS/sourcemap string rewriters.

Both paths are exercised by `src/rewrite/parity.test.ts` against the fixtures in `test/fixtures/rewrite/`.

## Summary

- Total fixtures: 13
- Existing 13 fixtures: 39/39 strict assertions passed on exact source b91588afbf87673089eca047e846c45d5e525a1a, CI 47219526521.
- Oversized inline style (>1 MiB characters): Worker preserves original style text to bound buffering; Node buffered fallback still rewrites it. This is a deliberate documented size limitation, not a claim of unrestricted byte parity.
- Exact latest source f64e49a871e7771f22e065a386567b0ad0eccc01, CI 47222965398: 40/40 including actual chunk-fed streaming and oversized-style bounded fallback. Original 39 ordinary assertions pass.

## Known divergences

The Worker oversized-style passthrough above is outside the 13 ordinary parity fixtures. No ordinary fixture divergence was observed in run 47219526521.

## Procedure to add a divergence

1. Reproduce in a fixture under `test/fixtures/rewrite/`.
2. Add a `### DIVERGENCE: ...` block here.
3. Fix the diverging path if it is a bug.
4. Rerun `pnpm --filter @cocpit/core test`.

Latest evidence: CI 47222965398, check artifact 15781319393 SHA256 e548e227be944864eef6556d103036ed9bd94d70caf5a7463506217b19c8ec8c. Native Miniflare fixture acceptance only; live deployment not performed.
