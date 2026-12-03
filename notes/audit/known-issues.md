# Known Issues & Deferred Verification

## Verification deferred per GitHub-only implementation pass

- **Workspace build, tests, lint, typecheck, size-limit, and benchmarks:** Deferred until run in an online environment with npm registry access or updated `.github/workflows/{ci,bench}.yml`.
- **GitHub Actions workflows (`.github/workflows/ci.yml` parity job and `.github/workflows/bench.yml`):** Require a maintainer with `workflow` OAuth token scope to commit.
- **`apps/playground/tests/engine-integration.test.ts`:** Unmatched 404 assertion expects `{ error: "ROUTE_NOT_FOUND", path: "/tools/other" }` which now also includes `message` and `requestId` from Phase 11 (update to `toMatchObject` during final green run).

## Tracked design limitations

- **`packages/core/src/rewrite/sourcemap.ts`:** Regex matching can match `sourceMappingURL` inside JS string literals (documented in `packages/core/README.md`).
- **`packages/sdk/src/hmac.ts`:** Intentional ~35-line Web Crypto HMAC duplication from `packages/core/src/collector/hmac.ts` to keep `@cocpit/sdk` dependency-free, verified by cross-package test in `packages/sdk/src/transport.test.ts`.
- **`packages/core/src/proxy/decompress.ts`:** `DecompressionStream("br")` availability depends on runtime support; falls back to passthrough when unsupported.
