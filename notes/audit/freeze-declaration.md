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


## Phase 02 / PATCH-02 execution checkpoint — 2026-12-04

Entry 294a7badec5488a8349bd1d048fa0e8b9e46eaa0 / bc98f98ceb639b38c41c3ec04c76291abb9c44ee; approved prior CI 47222965398. Current exact qualification candidate e1339703fdf0fb6cae000d7afddd3d125565f5a3 / 6413f07b2a7d9ffbbfa00613766deee65062a88c; [CI 47229103832](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229103832) in progress at checkpoint. Candidate qualification remains OPEN until terminal evidence; do not merge, publish, deploy or freeze as accepted prematurely.

- R17 implementation: six public manifests and SDK export prepared at 0.1.0; package metadata comparison proves only version changes, dependency lock identical. 15 historical changesets consumed into changelogs; manual exact preparation, no tag and no version command, private workspace versions unchanged. Packed version and Changesets plan passed CI 47228301668.
- R15 evidence: baseline reference from verified Phase 01 archive, existing tolerance unchanged; real benchmark and report gates. First versioned sample cold p50 40.257 ms passes; second 42.065 ms fails threshold 41.0904 ms. All other measured latency and size thresholds pass second run; no claim that cold failure is conclusively harmless. Eight exact Chromium Toast visual pairs, dashboard seed 100, local runtime gates pass on both versioned runs. Latest CI must qualify again.
- R16: all 16 original phase records reconciled with evidence and remaining scope conflicts. 114 direct directory/root README/MANIFEST pairs plus one Astro content-root inventory embedded in parent README (Astro rejects root Markdown files). Verified 30 generated documentation pages. Unpublished-version guide correction, actual local fixture, no registry/live claim. Existing test files unchanged. Original conflicting requirements (automatic SDK/custom injection, general auth/CORS, deploy vs prepare-only, SSRF vs operator-owned targets) remain recorded; no unapproved implementation.
- CI 47226537276 and 47226718283 invalid workflow before job scheduling (oversized shell block/duplicate YAML tail); both corrected without removing gates. CI 47226923519: 29/35 gates, 278/279 regression, Docker 3/3, verified check ZIP 15784920737 SHA256 8e71a2d15cc8fdd486ec0b1de9bccad98a99a14d7e78dc56ac336cd08c20ea86 and Docker ZIP 15784142933 SHA256 5ec16b86fe16f86c10637ef6d2bc3c45c176ab76f60da83167e8bdf4aaa452eb. CI 47228301668: 32/35, 277/279, Docker 3/3, check ZIP 15785401391 SHA256 7af9ef1dbf68625cd9684d86aadb536b28ee5f72f573faddeae95d9c84009e62 and Docker ZIP 15785466481 SHA256 acffa7a9e1ece560d50dac1a10fc8d5711c163fc2254f9acb0475426378a7808. All four ZIPs downloaded and checkout identities verified. Docs content/links corrected without altering tests; full exact rerun required.
- Scope audit: 265 changed paths vs entry, zero outside 289-path allowlist, 43 original test paths/blob identities unchanged, dependency lock unchanged, 15 intentional historical changeset removals only. 644 tracked blobs/758 entries. Main remains 529d3c6e15d2e089429655be146a248603b7990a; no external changes.

Final local qualification and R18 accepted freeze pending. External live qualification, independent human review and unresolved product scope decisions remain separate gates; production NO-GO. Main synchronization requires separate approval.
