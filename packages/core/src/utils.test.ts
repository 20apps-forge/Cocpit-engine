import { describe, expect, it } from "vitest";
import { joinUrl, matchesPath, stripPrefix } from "./utils/url";

describe("matchesPath", () => {
  it("matches exact prefix", () => {
    expect(matchesPath("/tools/grouper", "/tools/grouper")).toBe(true);
  });

  it("matches nested path under prefix", () => {
    expect(matchesPath("/tools/grouper/x", "/tools/grouper")).toBe(true);
  });

  it("rejects partial segment prefix bleed", () => {
    expect(matchesPath("/tools/grouper-x", "/tools/grouper")).toBe(false);
  });
});

describe("stripPrefix", () => {
  it("strips prefix from nested path", () => {
    expect(stripPrefix("/tools/grouper/x", "/tools/grouper")).toBe("/x");
  });

  it("returns / when pathname equals prefix", () => {
    expect(stripPrefix("/tools/grouper", "/tools/grouper")).toBe("/");
  });

  it("returns pathname unchanged when prefix does not match", () => {
    expect(stripPrefix("/other/path", "/tools/grouper")).toBe("/other/path");
  });
});

describe("joinUrl", () => {
  it("joins base and path without query", () => {
    const url = joinUrl("https://grouper.vib.tools", "/x");
    expect(url.href).toBe("https://grouper.vib.tools/x");
  });

  it("joins base, path, and query string", () => {
    const url = joinUrl("https://grouper.vib.tools", "/x", "?a=1");
    expect(url.href).toBe("https://grouper.vib.tools/x?a=1");
  });
});
