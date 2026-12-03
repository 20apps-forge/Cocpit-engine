import { describe, expect, it } from "vitest";
import {
  preserveSecurityHeaders,
  rewriteCspForPrefix,
  rewriteCspHeaders,
  SECURITY_HEADERS,
} from "./headers";

describe("headers", () => {
  it("preserveSecurityHeaders copies all 10 security headers", () => {
    const from = new Headers();
    for (const h of SECURITY_HEADERS) {
      from.set(h, `val-${h}`);
    }
    const into = new Headers();
    preserveSecurityHeaders(from, into);

    expect(SECURITY_HEADERS).toHaveLength(10);
    for (const h of SECURITY_HEADERS) {
      expect(into.get(h)).toBe(`val-${h}`);
    }
  });

  it("preserveSecurityHeaders does not copy set-cookie", () => {
    const from = new Headers({
      "set-cookie": "session=abc",
      "x-frame-options": "DENY",
    });
    const into = new Headers();
    preserveSecurityHeaders(from, into);
    expect(into.has("set-cookie")).toBe(false);
    expect(into.get("x-frame-options")).toBe("DENY");
  });

  it("rewriteCspForPrefix prefixes root-relative sources in script-src", () => {
    const out = rewriteCspForPrefix("script-src 'self' /app.js", "/tools/grouper");
    expect(out).toBe("script-src 'self' /tools/grouper/app.js");
  });

  it("leaves keywords, data:, blob:, external URLs, and * untouched", () => {
    const csp =
      "script-src 'self' 'unsafe-inline' data: blob: https://cdn.example/x.js * /main.js";
    const out = rewriteCspForPrefix(csp, "/tools/grouper");
    expect(out).toBe(
      "script-src 'self' 'unsafe-inline' data: blob: https://cdn.example/x.js * /tools/grouper/main.js",
    );
  });

  it("leaves non-URL directives untouched", () => {
    const csp =
      "default-src /a; base-uri /b; form-action /c; frame-ancestors 'none'; report-uri /rep; sandbox; upgrade-insecure-requests";
    expect(rewriteCspForPrefix(csp, "/tools/grouper")).toBe(csp);
  });

  it("does not double-prefix already prefixed paths", () => {
    const csp = "script-src 'self' /tools/grouper/app.js";
    expect(rewriteCspForPrefix(csp, "/tools/grouper")).toBe(csp);
  });

  it("rewrites multi-directive CSP correctly", () => {
    const csp = "script-src /a.js; style-src /b.css; img-src /c.png; default-src 'self'";
    expect(rewriteCspForPrefix(csp, "/tools/grouper")).toBe(
      "script-src /tools/grouper/a.js; style-src /tools/grouper/b.css; img-src /tools/grouper/c.png; default-src 'self'",
    );
  });

  it("rewriteCspHeaders preserves status, content-type, and non-CSP headers", async () => {
    const res = new Response("ok", {
      status: 201,
      headers: {
        "content-type": "text/html",
        "x-custom": "keep",
        "content-security-policy": "script-src /app.js",
        "content-security-policy-report-only": "style-src /styles.css",
      },
    });
    const out = rewriteCspHeaders(res, "/tools/grouper");
    expect(out.status).toBe(201);
    expect(out.headers.get("content-type")).toBe("text/html");
    expect(out.headers.get("x-custom")).toBe("keep");
    expect(out.headers.get("content-security-policy")).toBe(
      "script-src /tools/grouper/app.js",
    );
    expect(out.headers.get("content-security-policy-report-only")).toBe(
      "style-src /tools/grouper/styles.css",
    );
  });
});
