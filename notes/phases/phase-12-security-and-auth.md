> Purpose: Phase 12 plan for cookie domain scoping, CSP-safe headers, and collector HMAC/validation.
> Phase: 12 — Security and auth
> Status: PLANNED
> Depends on: 11
> Blocks: 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/05-WHERE-WHEN.md`, `project/17-ROADMAP.md` (security review), and `project/19-OPEN-QUESTIONS.md` identify cookie domain scoping across main/subdomains, SSRF/header guards, CSP-safe header handling, and collector authentication/validation as required hardening before v0.1 freeze.

# In scope (explicit list)
- Add `Set-Cookie` domain rewriting/scoping option for proxied responses (`route.target` -> `mainDomain`).
- Add SSRF guard on `target` URLs (reject private/loopback IPs in production mode) and header allowlist/strip controls.
- Add CSP-safe header handling on proxied HTML responses.
- Add optional HMAC signature verification and stricter event schema validation in `createCollector()`.

# Out of scope (explicit rejections)
- Building a user login/session database or OAuth provider.
- Adding PII storage or user profile persistence (`project/13-NON-GOALS.md`).
- Adding iframe workarounds for cross-domain cookies.

# Packages / files touched
- `packages/core/src/{proxy.ts,collector.ts,security.test.ts}` — cookie scoping, SSRF/CSP guards, collector HMAC + schema validation
- `packages/types/src/config.ts` & `packages/config/src/schema.ts` — optional security/header options if approved
- `project/19-OPEN-QUESTIONS.md` — resolve cookie scoping and collector validation items

# Public API surface introduced (if any)
```ts
// CollectorOptions gains optional `hmacSecret?: string`
// ProxyOptions gains optional SSRF/cookie scoping controls
```

# Acceptance criteria (all must be true before marking DONE)
- [ ] `Set-Cookie` `Domain` attributes matching upstream rewrite cleanly to `mainDomain` when enabled.
- [ ] Collector validates full `CocpitEvent` union shape and rejects invalid HMAC signatures with `401`.
- [ ] SSRF guard blocks private/metadata IP targets when enabled.
- [ ] All security unit tests pass; `pnpm lint` and `pnpm typecheck` clean.

# Tests required
- `packages/core/src/security.test.ts` — cookie domain rewriting, SSRF target rejection, collector HMAC + schema validation.

# Size / performance budget (if applicable)
- `@cocpit/core` main entry remains `< 25 KB` gzipped using Web Crypto (`crypto.subtle`) only.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Web Crypto API differences between Node and CF Workers | Low | Use standard `globalThis.crypto.subtle` available in Node 20+ and Workers |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-3`, cookie domain scoping, server-side event validation, rate limiting in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Implement cookie scoping, SSRF/CSP header guards, and collector HMAC/validation in `@cocpit/core`.
- DELIVERABLES: `packages/core` security & collector updates, `security.test.ts`, `.changeset/*.md`.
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
