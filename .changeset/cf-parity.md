---
"@cocpit/core": patch
---

Phase 07: CF-native vs Node rewriter parity test suite.
- Added `miniflare`-based test harness under `test/helpers/miniflare.ts`.
- Added 13 fixture-driven parity tests under `src/rewrite/parity.test.ts`.
- Introduced `PARITY.md` as the divergence log.

No public API changes. Test- and docs-only.
