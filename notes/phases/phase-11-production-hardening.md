> Purpose: Phase 11 plan for timeouts, SDK retries, redirect rewriting, error boundaries, and request-id tracing.
> Phase: 11 — Production hardening
> Status: PLANNED
> Depends on: 02, 03
> Blocks: 12, 14, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F6), `project/17-ROADMAP.md`, and `project/19-OPEN-QUESTIONS.md` require production resilience: upstream request timeouts, redirect `Location` rewriting to `mainDomain`, SDK retry with exponential backoff, and request-id tracing.

# In scope (explicit list)
- Add per-runtime `AbortController` timeout support to `proxyRequest()` and wire `EngineOptions.timeoutMs`.
- Rewrite upstream `Location` redirect headers from `route.target` origin to `config.mainDomain`.
- Add request-id tracing header (`x-cocpit-request-id`) and structured error boundaries in `createEngine()`.
- Add exponential backoff retry (bounded) for failed `sendEvents()` batches in `@cocpit/sdk`.

# Out of scope (explicit rejections)
- Adding database persistence or external queue brokers.
- WebSocket/SSE proxying (deferred past v0.1).
- Adding auth or cookie rewriting (handled in Phase 12).

# Packages / files touched
- `packages/core/src/{proxy.ts,engine.ts,proxy.test.ts}` — timeouts, redirect `Location` rewriting, request-id
- `packages/sdk/src/{transport.ts,transport.test.ts}` — bounded exponential backoff retry
- `project/{07-FEATURES,19-OPEN-QUESTIONS}.md` — mark F6 and resolved items

# Public API surface introduced (if any)
```ts
// ProxyOptions gains optional `timeoutMs?: number`
// TransportOptions gains optional `maxRetries?: number`
```

# Acceptance criteria (all must be true before marking DONE)
- [ ] Upstream `fetch` aborts cleanly with `ProxyUpstreamError` when `timeoutMs` elapses.
- [ ] Upstream `3xx` `Location` headers pointing to `route.target` rewrite to `mainDomain`.
- [ ] Every engine response carries `x-cocpit-request-id` without leaking stack traces.
- [ ] `sendEvents()` retries failed `fetch` attempts with bounded backoff and unit tests pass.

# Tests required
- `packages/core/src/proxy.test.ts` — timeout abort, hop-by-hop stripping, `Location` header rewriting.
- `packages/sdk/src/transport.test.ts` — exponential backoff retry cases.

# Size / performance budget (if applicable)
- `@cocpit/sdk` IIFE must remain `< 15 KB` gzipped; `@cocpit/core` main entry `< 25 KB` gzipped.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Retry logic increases SDK bundle size | Low | Keep backoff loop minimal; verify via `size-limit` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-2`, `OQ-4`, `proxyRequest` timeout, redirect handling, SDK retry in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Harden `@cocpit/core` (timeouts, `Location` redirect rewriting, request-id) and `@cocpit/sdk` (bounded retries).
- DELIVERABLES: `packages/core` proxy/engine updates + tests, `packages/sdk` transport updates + tests, `.changeset/*.md`.
- ACCEPTANCE CRITERIA: Above 4 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
