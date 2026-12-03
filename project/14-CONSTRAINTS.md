> Purpose: Hard constraints — size budgets, performance targets, browser support, CI rules.

# 14 — Constraints & Quality Rules

## Size budgets

| Artifact | Budget |
| --- | --- |
| `@cocpit/sdk` IIFE bundle | **< 15 KB gzipped** — hard limit |
| `@cocpit/sdk` ESM/CJS | < 25 KB gzipped (target) |
| `@cocpit/core` | No heavy deps; target < 50 KB gzipped engine-only path |
| `@cocpit/react` | Small; no state library deps |

Measure with `gzip -c dist/cocpit-sdk.iife.js | wc -c` in CI or release checks.

## Runtime constraints

- `@cocpit/core` Workers entry must not touch Node-only APIs (`fs`,
  `node:http`, `Buffer`). Node code lives in `adapters/node.ts`.
- All packages ESM-first; CJS only where required (SDK dual-publish).
- Engine must not buffer unbounded response bodies on Workers — prefer
  streaming rewrites.

## Browser support (SDK)

- Baseline: last 2 versions of Chrome, Firefox, Safari, Edge.
- Must not require transpilation beyond what tsup emits.
- Must degrade silently — analytics never breaks the host page.

## Performance targets

- Added latency per proxied request (excluding upstream): < 20 ms p50 on
  Workers for HTML routes.
- SDK main-thread cost: zero layout/paint work; listeners passive where
  possible.
- Queue flush must not block `pagehide`.

## Testing & CI rules

- Every exported function has ≥1 unit test ([07-FEATURES.md](./07-FEATURES.md)).
- CI (`ci.yml`) must pass: `pnpm lint`, `pnpm typecheck`, `pnpm test`,
  `pnpm build`.
- **Zero Biome lint warnings** — warnings fail CI.
- No secrets in config files — `COCPIT_*` env vars only.
- Breaking changes require a Changeset (`pnpm changeset`) — see
  [20-CHANGELOG-BRIEF.md](./20-CHANGELOG-BRIEF.md).

## Documentation rules (from AGENTS.md)

- Every folder: `README.md` + `MANIFEST.md`.
- Every code change updates `project/`; every feature change updates `docs/`.
