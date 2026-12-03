import { describe, expect, it } from "vitest";
import { resolveCookiePolicy, rewriteSetCookie } from "./cookies";

describe("cookies", () => {
  it("scoped mode strips Domain=", () => {
    const out = rewriteSetCookie(
      "session=abc; Path=/; Domain=grouper.vib.tools; HttpOnly",
      { mode: "scoped" },
    );
    expect(out).toBe("session=abc; Path=/; HttpOnly");
  });

  it("scoped mode with __Host- prefix keeps cookie without Domain", () => {
    const out = rewriteSetCookie(
      "__Host-sid=xyz; Path=/; Domain=grouper.vib.tools; Secure",
      { mode: "scoped-parent", parentDomain: ".vib.tools" },
    );
    expect(out).toBe("__Host-sid=xyz; Path=/; Secure");
  });

  it("scoped-parent mode rewrites Domain= to .vib.tools", () => {
    const policy = resolveCookiePolicy({ mode: "scoped-parent" }, "https://vib.tools");
    expect(policy).toEqual({ mode: "scoped-parent", parentDomain: ".vib.tools" });

    const out = rewriteSetCookie(
      "session=abc; Domain=grouper.vib.tools; Path=/; HttpOnly",
      policy,
    );
    expect(out).toBe("session=abc; Domain=.vib.tools; Path=/; HttpOnly");
  });

  it("scoped-parent refuses to set Domain=.other.com when parentDomain is .vib.tools", () => {
    const raw = "session=abc; Domain=.other.com; Path=/";
    const out = rewriteSetCookie(raw, { mode: "scoped-parent", parentDomain: ".vib.tools" });
    expect(out).toBe(raw);
  });

  it("passthrough mode returns input unchanged", () => {
    const raw = "session=abc; Domain=grouper.vib.tools; Path=/";
    expect(rewriteSetCookie(raw, { mode: "passthrough" })).toBe(raw);
  });

  it("preserves SameSite=None, Secure, HttpOnly, and Partitioned verbatim", () => {
    const raw =
      "session=abc; Domain=grouper.vib.tools; Path=/; Secure; HttpOnly; SameSite=None; Partitioned";
    expect(rewriteSetCookie(raw, { mode: "scoped" })).toBe(
      "session=abc; Path=/; Secure; HttpOnly; SameSite=None; Partitioned",
    );
  });

  it("preserves Expires with comma inside a quoted value", () => {
    const raw =
      'session=abc; Expires="Wed, 21 Oct 2025 07:28:00 GMT"; Domain=grouper.vib.tools; Path=/';
    expect(rewriteSetCookie(raw, { mode: "scoped" })).toBe(
      'session=abc; Expires="Wed, 21 Oct 2025 07:28:00 GMT"; Path=/',
    );
  });

  it("returns empty value unchanged (passthrough)", () => {
    expect(rewriteSetCookie("", { mode: "scoped" })).toBe("");
  });

  it("returns value unchanged when Domain= appears more than once", () => {
    const raw = "session=abc; Domain=a.vib.tools; Domain=b.vib.tools; Path=/";
    expect(rewriteSetCookie(raw, { mode: "scoped" })).toBe(raw);
  });

  it("resolveCookiePolicy defaults to scoped mode", () => {
    expect(resolveCookiePolicy(undefined, "https://vib.tools")).toEqual({ mode: "scoped" });
  });
});
