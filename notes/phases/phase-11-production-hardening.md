> Purpose: Phase 11 plan for timeouts, retries, request-id tracing, decompression, structured errors, and circuit-breaker scaffolding.
> Phase: 11 — Production hardening
> Status: DONE-WITH-GAPS
> Depends on: 02, 03
> Blocks: 12, 14, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md`, `project/17-ROADMAP.md`, and `notes/99-OPEN-QUESTIONS.md` require production resilience in `@cocpit/core`: upstream request timeouts, idempotent GET/HEAD retries with jittered exponential backoff, `X-Request-Id` tracing, structured error responses, `DecompressionStream` decoding before rewriting, and circuit-breaker scaffolding.

# In scope (explicit list)
- Add `packages/core/src/request-id.ts` (`generateRequestId`, `resolveRequestId`, `stampResponse`).
- Add `packages/core/src/proxy/retry.ts` (`RetryPolicy`, `DEFAULT_RETRY`, `withRetries`).
- Add `packages/core/src/proxy/decompress.ts` (`normalizeEncoding`, `canDecode`, `decompressResponse`).
- Add `packages/core/src/circuit-breaker.ts` (`CircuitBreaker`, `noopCircuitBreaker`).
- Extend `packages/core/src/errors.ts` (`ProxyTimeoutError`, `ProxyRetriesExhaustedError`, optional `requestId` on `ProxyUpstreamError`).
- Extend `packages/core/src/proxy.ts` and `packages/core/src/engine.ts` with timeout, retry, request-id, decompression, circuit breaker, and structured JSON errors.
- Add unit tests for all new modules and extended behaviors.
- Update `packages/core/README.md`, `project/07-FEATURES.md`, `.changeset/production-hardening.md`, and `notes/`.

# Out of scope (explicit rejections)
- Stateful circuit-breaker state machine (interface + no-op only).
- Streaming body rewrites for oversized responses (`> 10 MB` cap).
- Redirect `Location` rewriting and cookie/SSRF/HMAC security (Phase 12).
- Modifying `@cocpit/sdk`, `@cocpit/react`, `@cocpit/cli`, `@cocpit/config`, `examples/*`, or `apps/*`.

# Packages / files touched
- `packages/core/src/{request-id.ts,circuit-breaker.ts,errors.ts,proxy.ts,engine.ts,index.ts}`
- `packages/core/src/proxy/{retry.ts,decompress.ts}`
- `packages/core/src/{request-id.test.ts,circuit-breaker.test.ts,proxy.test.ts,engine.test.ts}`
- `packages/core/src/proxy/{retry.test.ts,decompress.test.ts}`
- `packages/core/README.md`, `project/07-FEATURES.md`, `.changeset/production-hardening.md`

# Public API surface introduced (if any)
```ts
// ProxyOptions gains timeoutMs, requestId, retry, circuitBreaker, logger
// EngineOptions gains timeoutMs, retry, circuitBreaker
// Exports: generateRequestId, resolveRequestId, stampResponse, DEFAULT_RETRY, withRetries,
//   canDecode, decompressResponse, normalizeEncoding, noopCircuitBreaker,
//   ProxyTimeoutError, ProxyRetriesExhaustedError
```

# Acceptance criteria (all must be true before marking DONE)
- [x] `request-id.ts`, `proxy/retry.ts`, `proxy/decompress.ts`, `circuit-breaker.ts`, `errors.ts`, `proxy.ts`, and `engine.ts` committed on `main`.
- [x] Unit tests for all new behaviors committed on `main`.
- [ ] `pnpm --filter @cocpit/core build`, `test`, `test -- parity`, `lint`, `typecheck`, and `< 25 KB` gz size check pass (skipped per user instruction).

# Tests required
- `packages/core/src/request-id.test.ts`
- `packages/core/src/proxy/retry.test.ts`
- `packages/core/src/proxy/decompress.test.ts`
- `packages/core/src/circuit-breaker.test.ts`
- `packages/core/src/proxy.test.ts`
- `packages/core/src/engine.test.ts`

# Size / performance budget (if applicable)
- `@cocpit/core` main entry ESM gzipped `< 25 KB` (`25600` bytes).

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| New modules increase `@cocpit/core` main entry size | Low | Zero external deps; verify `gzip -c dist/index.js | wc -c < 25600` in CI |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 5 Phase 11 items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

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
- [ ] Run `pnpm install`, `pnpm --filter @cocpit/core build`, `pnpm --filter @cocpit/core test`, `pnpm --filter @cocpit/core test -- parity`, `gzip -c packages/core/dist/index.js | wc -c`, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Core retry, cancellation, redirect, streaming, decompression, generic upstream error/privacy regression and gzip tests passed on both runs. No real-world latency or operational SLA claim.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
