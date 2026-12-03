# Cocpit Security Model

This document describes the security guarantees, configuration trade-offs, and threat boundaries of `@cocpit/core` and `@cocpit/sdk`.

## 1. Threat model

Cocpit sits as a reverse-proxy layer in front of independently deployed tools so they serve natively under a single `mainDomain`.

**What Cocpit protects against:**
- Cross-subdomain cookie loss or unintended domain leakage when proxying origin tools under `mainDomain`.
- Silent stripping of security-sensitive HTTP response headers (`Content-Security-Policy`, `X-Frame-Options`, `Strict-Transport-Security`, etc.) during proxy transformations.
- Unauthenticated or cross-origin event flooding against the built-in `createCollector()` endpoint (via `originAllowlist`, `auth`, and HMAC-SHA256 verification).
- Log injection via malformed `X-Request-Id` headers (validated against `^[A-Za-z0-9_-]{1,128}$`).

**What Cocpit does not protect against:**
- Vulnerabilities inside an upstream tool you chose to configure (see Section 6).

## 2. Cookie scoping

When an upstream tool sets a `Set-Cookie` header (for example `Domain=tool.vib.tools`), browsers reject or mis-scope that cookie if served under `vib.tools` without adjustment. `ToolRoute.cookies` supports three modes:

| Mode | Behavior | Works via proxy? | Works via direct subdomain? | Recommendation |
| --- | --- | --- | --- | --- |
| `scoped` (default) | Strips `Domain=` so the cookie becomes host-only at `mainDomain` | Yes | No | Single-domain tools |
| `scoped-parent` | Rewrites `Domain=` to `.parentDomain` (derived from `mainDomain` or configured) | Yes | Yes | Tools shared with direct subdomains |
| `passthrough` | Leaves `Set-Cookie` unchanged | Only if origin matches | Yes | Legacy tools requiring exact origin Domain (explicit risk) |

Additional invariants enforced across all modes:
- `__Host-` prefixed cookies always have `Domain=` stripped (even under `scoped-parent`, down-scoped to `scoped` per RFC 6265bis).
- `scoped-parent` refuses to rewrite a `Domain=` attribute that does not fall under `parentDomain`, returning the header unchanged.
- `Path`, `Expires` (including quoted commas), `Max-Age`, `HttpOnly`, `Secure`, `SameSite`, `Partitioned`, and unknown attributes are preserved in their original order.

## 3. Security headers

`@cocpit/core` unconditionally preserves 10 security-sensitive response headers across proxy transformations (`preserveSecurityHeaders()`):
- `content-security-policy`
- `content-security-policy-report-only`
- `x-frame-options`
- `x-content-type-options`
- `referrer-policy`
- `permissions-policy`
- `strict-transport-security`
- `cross-origin-opener-policy`
- `cross-origin-resource-policy`
- `cross-origin-embedder-policy`

Optional CSP path rewriting (`route.rewriteCsp: true`, **off by default**) prefixes root-relative URL sources (such as `/app.js`) inside `script-src`, `script-src-elem`, `style-src`, `style-src-elem`, `img-src`, `font-src`, `connect-src`, `media-src`, `worker-src`, `frame-src`, and `child-src`. Non-URL directives (`default-src`, `base-uri`, `form-action`, `frame-ancestors`, `report-uri`, `report-to`, `sandbox`, `upgrade-insecure-requests`) and `'self'`, `'unsafe-inline'`, `'unsafe-eval'`, `'none'`, `data:`, `blob:`, `*`, and full URLs are never altered.

## 4. Collector integrity

`createCollector()` verifies incoming requests in strict order, stopping at the first failure:
1. HTTP method must be `POST` (`405 METHOD_NOT_ALLOWED`).
2. `originAllowlist` (if set) requires an exact `Origin` header match (`403 ORIGIN_NOT_ALLOWED`).
3. `auth` callback (if set) must return `true` (`401 UNAUTHORIZED`).
4. `hmac` (if set) requires `X-Cocpit-Signature`, `X-Cocpit-Timestamp`, and `X-Cocpit-Key-Id` matching `v1|<keyId>|<timestamp>|<base64url(sha256(body))>` within `maxAgeSec` (default `300` seconds, max `60` seconds future clock skew), compared in constant time (`403 INVALID_SIGNATURE`).
5. Valid JSON `{ events: [...] }` (`400 INVALID_BODY`).

Rejection warnings log only the error code, origin, and path — never request bodies or headers.

## 5. In-browser HMAC is defense-in-depth, not a boundary

Any secret embedded in `@cocpit/sdk` browser configuration (`init({ hmac: { keyId, secret } })`) is visible to anyone inspecting the page source or network bundle. **In-browser HMAC is defense-in-depth against casual bot scraping, not a cryptographic boundary.**

For strong integrity, use the same-origin server-proxy pattern: have the browser SDK POST to an endpoint on your own backend without an HMAC secret, and have your server-side handler sign the payload before forwarding it to `createCollector()`.

## 6. What Cocpit does NOT protect against

- **DDoS and volumetric flooding:** Rate limiting requires external state (e.g., Cloudflare Rate Limiting, Nginx `limit_req`, or a Redis/KV store).
- **XSS originating from a configured tool:** Cocpit rewrites asset paths; it does not sanitize application HTML or JavaScript logic.
- **SSRF via malformed configuration:** Operators are responsible for validating `cocpit.config.ts` targets.
- **Malicious upstream tools:** A compromised or malicious origin you route to can still serve harmful responses.
- **Leaked secrets or supply-chain attacks:** Protect `COCPIT_*` environment variables and HMAC secrets outside source control.

## 7. Reporting vulnerabilities

If a `SECURITY.md` file exists at the repository root, follow its disclosure instructions; otherwise, open an issue in the repository without posting exploit payloads or live secrets publicly.
