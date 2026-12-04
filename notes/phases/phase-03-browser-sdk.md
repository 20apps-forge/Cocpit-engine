> Purpose: Phase 03 record for @cocpit/sdk, createCollector() in @cocpit/core, and examples/php-site.
> Phase: 03 — Browser SDK
> Status: DONE-WITH-GAPS
> Depends on: 01, 02
> Blocks: 04, 05, 08, 13, 14
> Estimated size: L
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/04-USE-CASES.md`, `project/07-FEATURES.md` (F9-F11), and `project/11-SDK-REFERENCE.md` require a dependency-free browser SDK (ESM/CJS/IIFE `< 15 KB` gz) and a same-origin collector endpoint on the engine.

# In scope (explicit list)
- Implement `@cocpit/sdk`: `CocpitClient`, singleton API (`init`, `track`, `identify`, `pageview`, `flush`, `destroy`), `Queue`, `sendEvents`, `getSession`, `resolveConfig`, auto-trackers (`pageview`, `click`, `error`), `auto.ts` IIFE entry.
- Add `createCollector()` and `onEvents` hook in `@cocpit/core`.
- Add `examples/php-site` (`index.php`, `collect.php`, `README.md`).
- Add `size-limit` configuration, unit tests, `project/11-SDK-REFERENCE.md`, and `packages/sdk/README.md`.

# Out of scope (explicit rejections)
- `@cocpit/react` bindings (Phase 04) or `@cocpit/cli` (Phase 05).
- Database persistence or user profile storage on the engine (non-goal).
- Fingerprinting, geolocation, or PII capture.

# Packages / files touched
- `packages/sdk/**` — SDK client, queue, transport, events, tests, `tsup.config.ts`, `size-limit`, README
- `packages/core/src/{collector.ts,collector.test.ts,engine.ts,index.ts}`, `packages/core/README.md`
- `examples/php-site/**` — PHP IIFE demo
- `project/{07-FEATURES,11-SDK-REFERENCE,19-OPEN-QUESTIONS}.md`

# Public API surface introduced (if any)
```ts
// @cocpit/sdk: CocpitClient, init, track, identify, pageview, flush, destroy, version
// @cocpit/core: createCollector(opts: CollectorOptions): Hono
```

# Acceptance criteria (all must be true before marking DONE)
- [x] Source code, tests, PHP example, docs, and `.changeset/sdk-collector.md` committed on `feat/sdk` (PR #2).
- [ ] `pnpm install` updates `pnpm-lock.yaml` and `pnpm --filter @cocpit/sdk build` emits `.js`, `.cjs`, `.iife.js`, `.d.ts`.
- [ ] `pnpm --filter @cocpit/sdk size` passes (`< 15 KB` IIFE gz, `< 12 KB` ESM gz).
- [ ] `grep -r "process\." packages/sdk/dist/cocpit-sdk.iife.js` and `grep -r "node:" ...` return empty.
- [ ] `pnpm test`, `pnpm lint`, and `pnpm typecheck` pass across workspace.

# Tests required
- `packages/sdk/src/config.test.ts` — priority, `autoTrack` merge, missing endpoint, `sampleRate` bounds.
- `packages/sdk/src/queue.test.ts` — batching, forced flush, re-queue on failure, overflow drop, `destroy`.
- `packages/sdk/src/transport.test.ts` — `sendBeacon`, keepalive `fetch`, fallback `fetch`, envelope, timeout.
- `packages/core/src/collector.test.ts` — 204 valid batch, 400 malformed, shallow drop, `maxBatch`, 500 error, 405 method.

# Size / performance budget (if applicable)
- `@cocpit/sdk` IIFE: `< 15 KB` gzipped (hard limit, `project/14-CONSTRAINTS.md`).
- `@cocpit/sdk` ESM: `< 12 KB` gzipped.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Bundle exceeds 15 KB gz | Low | Zero external runtime deps, `esbuild` minification, `size-limit` gate |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] Retry with backoff, cross-tab session continuity, server-side event validation, rate limiting ([`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md)).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [x] README updated
- [x] `project/` docs updated where drift occurred
- [x] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`

# Gaps carried forward
- [ ] Run `pnpm install` in an online environment to update `pnpm-lock.yaml` for `size-limit` and `@size-limit/preset-small-lib`.
- [ ] Verify `pnpm --filter @cocpit/sdk build`, `pnpm --filter @cocpit/sdk size`, `dist/cocpit-sdk.iife.js` grep checks, `pnpm test`, `pnpm lint`, and `pnpm typecheck`.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Existing browser SDK ESM/CJS/IIFE event delivery verified in both Phase 01 and first versioned run 47226923519, with password/ignored field exclusions and actual gzip budget. No blanket browser compatibility, automated SPA navigation or deferred feature claims.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
