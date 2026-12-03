# Cocpit v0.1 Freeze Declaration (Candidate — Pending Final Green Run)

**Date:** 2026-12-03
**Status:** Candidate (all code and docs for Phases 00-15 committed on `main`; awaiting execution of `notes/audit/final-green-run.md`, `pnpm changeset version`, and `git tag v0.1.0` in an online environment).

## Package versions (target `0.1.0` via `.changeset/v0-1-0.md`)

| Package | Frozen Version Target |
| --- | --- |
| `@cocpit/types` | `0.1.0` |
| `@cocpit/config` | `0.1.0` |
| `@cocpit/core` | `0.1.0` |
| `@cocpit/sdk` | `0.1.0` |
| `@cocpit/react` | `0.1.0` |
| `@cocpit/cli` | `0.1.0` |

## What is frozen (once final green run passes)

- All public APIs of `@cocpit/{core, config, sdk, react, cli, types}` at semver `0.1.0`.
- The config schema version (`CocpitConfigSchema`).
- The SDK event schema version (`CocpitEvent`).
- The rewriter behavior defined by `packages/core/PARITY.md`.
- The benchmark baselines in `scripts/bench/baselines.json` (once captured).

## What is NOT frozen

- Internal implementation details (file layout, private functions).
- CLI output wording (exit codes are frozen, strings are not).
- Dev dependencies and documentation wording.
- Items explicitly listed in `notes/99-OPEN-QUESTIONS.md`.

## Change policy after freeze

To change any frozen item, a new phase must be opened with an ADR explaining the change, its impact, and its migration path. Deprecations require a minor version bump; removals require a major.

## What v0.1 is not

Per `project/13-NON-GOALS.md`:
- Not a CMS or page builder.
- Not a plugin marketplace.
- Not a build tool or build-pipeline merger.
- No business-logic changes to proxied tools.
- No PII storage or user profile database by default.
- No iframe-based embedding in runtime packages.
- No package publishing or automated release execution.

## What happens next

v0.1 is code-complete and unpublished. Once `notes/audit/final-green-run.md` and `pnpm changeset version` are executed, to publish, a new phase (Phase 16 — Publishing) must be opened separately, with registry setup, version bump review, and release workflow. Phase 16 is not planned by this document.
