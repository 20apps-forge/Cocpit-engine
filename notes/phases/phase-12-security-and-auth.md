> Purpose: Phase 12 plan for cookie domain scoping, security header preservation, CSP rewriting, and collector HMAC/origin verification.
> Phase: 12 — Security and auth
> Status: DONE-WITH-GAPS
> Depends on: 11
> Blocks: 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/05-WHERE-WHEN.md`, `project/17-ROADMAP.md` (security review), and `notes/09-RISK-REGISTER.md` (R-06) identify cookie domain scoping across main/subdomains, security header integrity, optional CSP path rewriting, and collector HMAC/origin verification as required hardening before v0.1 freeze.

# In scope (explicit list)
- Add `packages/core/src/cookies.ts` (`resolveCookiePolicy`, `rewriteSetCookie`).
- Add `packages/core/src/headers.ts` (`SECURITY_HEADERS`, `preserveSecurityHeaders`, `rewriteCspForPrefix`, `rewriteCspHeaders`).
- Add `packages/core/src/collector/hmac.ts` (`decodeSecret`, `signHmac`, `verifyHmac`, `constantTimeEqual`) using Web Crypto `crypto.subtle`.
- Extend `packages/core/src/collector.ts` with `hmac`, `originAllowlist`, and `logger`.
- Wire cookie and security header policies into `packages/core/src/engine.ts`.
- Extend `packages/config/src/schema.ts` and `packages/types/src/config.ts` with `ToolCookiePolicy`, `cookies`, `rewriteCsp`, and `CollectorHmacSchema`.
- Extend `packages/sdk/src/{hmac.ts,transport.ts,config.ts,client.ts}` with optional `hmac` signing.
- Add `packages/core/SECURITY.md`, unit/integration/cross-consistency tests, README updates, and `.changeset/security-and-auth.md`.

# Out of scope (explicit rejections)
- Rate limiting implementation (requires state backend).
- CSP nonce generation or full CSP policy generation.
- Server-side `CocpitEvent` zod schema beyond shallow validation.
- User OAuth/JWT/session database or modifying `@cocpit/react`, `@cocpit/cli`, `examples/*`, or `apps/*`.

# Packages / files touched
- `packages/core/src/{cookies.ts,headers.ts,collector.ts,engine.ts,index.ts}` and `packages/core/src/collector/hmac.ts`
- `packages/core/src/{cookies.test.ts,headers.test.ts,collector.test.ts,engine.test.ts}` and `packages/core/src/collector/hmac.test.ts`
- `packages/core/{SECURITY.md,README.md}`
- `packages/types/src/config.ts`, `packages/config/src/{schema.ts,index.ts}`
- `packages/sdk/src/{hmac.ts,transport.ts,config.ts,client.ts,transport.test.ts}`, `packages/sdk/README.md`
- `project/{07-FEATURES,08-ARCHITECTURE}.md`, `.changeset/security-and-auth.md`

# Public API surface introduced (if any)
```ts
// @cocpit/core: resolveCookiePolicy, rewriteSetCookie, SECURITY_HEADERS,
//   preserveSecurityHeaders, rewriteCspForPrefix, rewriteCspHeaders,
//   signHmac, verifyHmac, decodeSecret, constantTimeEqual
// @cocpit/config: CollectorHmacSchema; ToolRouteSchema gains cookies & rewriteCsp
// @cocpit/sdk: TransportOptions/ClientInitOptions gains optional hmac
```

# Acceptance criteria (all must be true before marking DONE)
- [x] `cookies.ts`, `headers.ts`, `collector/hmac.ts`, `SECURITY.md`, config/types/SDK extensions, and tests committed on `main`.
- [ ] `pnpm --filter @cocpit/core test`, `pnpm --filter @cocpit/sdk test`, `pnpm lint`, `pnpm typecheck`, and size budgets (`core < 30720` B, `sdk < 18432` B) pass (skipped per user instruction).

# Tests required
- `packages/core/src/cookies.test.ts`
- `packages/core/src/headers.test.ts`
- `packages/core/src/collector/hmac.test.ts`
- `packages/core/src/collector.test.ts`
- `packages/core/src/engine.test.ts`
- `packages/sdk/src/transport.test.ts` (including cross-package HMAC consistency test)

# Size / performance budget (if applicable)
- `@cocpit/core` main entry `< 30 KB` (`30720` B) gzipped; `@cocpit/sdk` IIFE `< 18 KB` (`18432` B) gzipped.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Web Crypto API differences between Node and CF Workers | Low | Use standard `globalThis.crypto.subtle` available in Node 20+ and Workers |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 6 Phase 12 items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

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
- [ ] Run `pnpm install`, `pnpm --filter @cocpit/core test`, `pnpm --filter @cocpit/sdk test`, `pnpm --filter @cocpit/core test -- parity`, `gzip` size checks, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Core/SDK HMAC, collector denial, cookie/CSP and callback safety regression gates passed. General auth/CORS and target ownership/SSRF product scope decisions remain open; not an external penetration test.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
