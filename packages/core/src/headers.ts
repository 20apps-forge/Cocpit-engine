/** Security-sensitive response headers that must never be silently stripped. */
export const SECURITY_HEADERS: readonly string[] = [
  "content-security-policy",
  "content-security-policy-report-only",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "strict-transport-security",
  "cross-origin-opener-policy",
  "cross-origin-resource-policy",
  "cross-origin-embedder-policy",
];

const REWRITABLE_CSP_DIRECTIVES = new Set([
  "script-src",
  "script-src-elem",
  "style-src",
  "style-src-elem",
  "img-src",
  "font-src",
  "connect-src",
  "media-src",
  "worker-src",
  "frame-src",
  "child-src",
]);

function normalizePrefix(prefix: string): string {
  return prefix.length > 1 ? prefix.replace(/\/+$/, "") : prefix;
}

function shouldRewriteCspSource(token: string, prefix: string): boolean {
  if (!token.startsWith("/") || token.startsWith("//")) {
    return false;
  }
  if (prefix === "/") {
    return false;
  }
  return token !== prefix && !token.startsWith(`${prefix}/`);
}

/**
 * Copy all {@link SECURITY_HEADERS} present on `from` into `into`
 * so security headers survive any header filtering.
 * Does not copy `set-cookie` (callers handle cookies separately).
 *
 * @param from - Source headers.
 * @param into - Destination headers.
 */
export function preserveSecurityHeaders(from: Headers, into: Headers): void {
  for (const name of SECURITY_HEADERS) {
    const val = from.get(name);
    if (val !== null) {
      into.set(name, val);
    }
  }
}

/**
 * Rewrite a `Content-Security-Policy` header value so root-relative path
 * source expressions in URL-source directives are prefixed with `publicPrefix`.
 * Leaves quoted keywords, `data:`, `blob:`, `*`, scheme URLs, and non-URL directives untouched.
 * Never throws.
 *
 * @param csp - Raw CSP header value.
 * @param publicPrefix - Route public prefix (e.g. `"/tools/grouper"`).
 * @returns Rewritten CSP string.
 */
export function rewriteCspForPrefix(csp: string, publicPrefix: string): string {
  const prefix = normalizePrefix(publicPrefix);
  if (!csp || prefix === "/") {
    return csp;
  }

  return csp
    .split(";")
    .map((rawDirective) => {
      const trimmed = rawDirective.trim();
      if (!trimmed) {
        return "";
      }
      const tokens = trimmed.split(/\s+/);
      const name = tokens[0];
      if (!name || !REWRITABLE_CSP_DIRECTIVES.has(name.toLowerCase())) {
        return trimmed;
      }
      const rewrittenTokens = tokens.slice(1).map((tok) => {
        if (shouldRewriteCspSource(tok, prefix)) {
          return `${prefix}${tok}`;
        }
        return tok;
      });
      return [name, ...rewrittenTokens].join(" ");
    })
    .filter((d) => d !== "")
    .join("; ");
}

/**
 * Rewrite `Content-Security-Policy` and `Content-Security-Policy-Report-Only`
 * headers on a `Response` for `publicPrefix`. Returns the original `Response`
 * untouched if no CSP headers are present.
 *
 * @param response - Upstream `Response`.
 * @param publicPrefix - Route public prefix.
 * @returns New `Response` with rewritten CSP headers, or original `Response`.
 */
export function rewriteCspHeaders(response: Response, publicPrefix: string): Response {
  const csp = response.headers.get("content-security-policy");
  const cspRo = response.headers.get("content-security-policy-report-only");

  if (csp === null && cspRo === null) {
    return response;
  }

  const headers = new Headers(response.headers);
  if (csp !== null) {
    headers.set("content-security-policy", rewriteCspForPrefix(csp, publicPrefix));
  }
  if (cspRo !== null) {
    headers.set("content-security-policy-report-only", rewriteCspForPrefix(cspRo, publicPrefix));
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
