# Known Issues & Deferred Verification

## Verification deferred per GitHub-only implementation pass

- **Workspace build, tests, lint, typecheck, size-limit, and benchmarks:** Deferred until run in an online environment with npm registry access or updated `.github/workflows/{ci,bench}.yml`.
- **GitHub Actions workflows (`.github/workflows/ci.yml` parity job and `.github/workflows/bench.yml`):** Require a maintainer with `workflow` OAuth token scope to commit.
- **`apps/playground/tests/engine-integration.test.ts`:** Unmatched 404 assertion expects `{ error: "ROUTE_NOT_FOUND", path: "/tools/other" }` which now also includes `message` and `requestId` from Phase 11 (update to `toMatchObject` during final green run).

## Tracked design limitations

- **`packages/core/src/rewrite/sourcemap.ts`:** Regex matching can match `sourceMappingURL` inside JS string literals (documented in `packages/core/README.md`).
- **`packages/sdk/src/hmac.ts`:** Intentional ~35-line Web Crypto HMAC duplication from `packages/core/src/collector/hmac.ts` to keep `@cocpit/sdk` dependency-free, verified by cross-package test in `packages/sdk/src/transport.test.ts`.
- **`packages/core/src/proxy/decompress.ts`:** `DecompressionStream("br")` availability depends on runtime support; falls back to passthrough when unsupported.

### Phase 01 contract reconciliation — 2026-12-04
Existing F1/F2/F3/F4/F6/F7/F8/F9–F13 behavior is limited to actual verified APIs and fixture coverage, not a claim that every old checklist item is complete. SDK is loaded explicitly by host integration (`@cocpit/sdk`, IIFE, React provider); automatic HTML snippet insertion, arbitrary injectHead/injectBody/stripSelectors, general core CORS/auth middleware, whole JS rewriting, cache, real analytics backend and CLI deployment execution are not implemented. Phase-02-core-engine.md explicitly excludes general auth/CORS; Phase-05 CLI is prepare-only. SDK/custom injection remains an original checklist vs scope discrepancy; not silently closed or implemented here. Current release version remains 0.0.0. Existing fixture-backed behavior, including HMAC/collector policy and strict parity, was verified in run 47219526521; new browser/PHP/CLI and streaming gates are unqualified until current CI. Folder manifest/readme completion and versioned qualification remain planned Phase 02. No live Cloudflare, Coolify, CDN or external production claim.
