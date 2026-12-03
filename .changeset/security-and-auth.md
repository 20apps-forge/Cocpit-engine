---
"@cocpit/core": minor
"@cocpit/config": minor
"@cocpit/types": minor
"@cocpit/sdk": minor
---

Phase 12: security and auth.
- Cookie domain scoping with 3 modes (`scoped`, `scoped-parent`, `passthrough`).
- Guaranteed preservation of security-sensitive response headers.
- Optional CSP rewriting with `route.rewriteCsp: true`.
- HMAC-SHA256 verification on the collector endpoint.
- Origin allowlist on the collector endpoint.
- Optional HMAC signing in the SDK transport.
- Added `packages/core/SECURITY.md` documenting the threat model.
