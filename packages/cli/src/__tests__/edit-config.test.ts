import { describe, expect, it } from "vitest";
import { insertRouteIntoTS } from "../lib/edit-config";

describe("insertRouteIntoTS", () => {
  it("inserts into inline empty routes: []", () => {
    const src = 'export default defineConfig({ mainDomain: "https://vib.tools", routes: [] });';
    const res = insertRouteIntoTS(src, { path: "/tools/a", target: "https://a.vib.tools" });
    expect(res.ok).toBe(true);
    expect(res.source).toContain('{ path: "/tools/a", target: "https://a.vib.tools" }');
  });

  it("inserts into multi-line empty routes array", () => {
    const src =
      'export default defineConfig({\n  mainDomain: "https://vib.tools",\n  routes: [\n  ],\n});\n';
    const res = insertRouteIntoTS(src, { path: "/tools/a", target: "https://a.vib.tools" });
    expect(res.ok).toBe(true);
    expect(res.source).toContain('    { path: "/tools/a", target: "https://a.vib.tools" },\n  ]');
  });

  it("appends to non-empty routes array", () => {
    const src =
      'export default defineConfig({\n  routes: [\n    { path: "/a", target: "https://a" },\n  ],\n});\n';
    const res = insertRouteIntoTS(src, { path: "/b", target: "https://b" });
    expect(res.ok).toBe(true);
    expect(res.source).toContain('{ path: "/b", target: "https://b" },');
  });

  it("renders optional label", () => {
    const src = "export default defineConfig({\n  routes: [\n  ],\n});\n";
    const res = insertRouteIntoTS(src, { path: "/b", target: "https://b", label: "B" });
    expect(res.ok).toBe(true);
    expect(res.source).toContain('{ path: "/b", target: "https://b", label: "B" }');
  });

  it("returns ok: false when routes: is missing", () => {
    const res = insertRouteIntoTS('export default { mainDomain: "https://vib.tools" };', {
      path: "/a",
      target: "https://a",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain("routes");
  });

  it("returns ok: false when brackets are unbalanced", () => {
    const res = insertRouteIntoTS("export default { routes: [ { path: '/a' } };", {
      path: "/b",
      target: "https://b",
    });
    expect(res.ok).toBe(false);
  });

  it("ignores routes: [ inside string literals", () => {
    const src = 'const note = "routes: [";\nexport default { mainDomain: "https://x.com" };';
    const res = insertRouteIntoTS(src, { path: "/a", target: "https://a" });
    expect(res.ok).toBe(false);
  });

  it("inserts twice without deduplicating when called twice", () => {
    const src = "export default {\n  routes: [\n  ],\n};\n";
    const first = insertRouteIntoTS(src, { path: "/a", target: "https://a" });
    const second = insertRouteIntoTS(first.source, { path: "/a", target: "https://a" });
    expect(second.ok).toBe(true);
    expect(second.source.match(/path: "\/a"/g)?.length).toBe(2);
    expect(second.source.match(/target: "https:\/\/a"/g)?.length).toBe(2);
  });

  it("handles multi-line route objects", () => {
    const src =
      'export default {\n  routes: [\n    {\n      path: "/a",\n      target: "https://a",\n    }\n  ],\n};\n';
    const res = insertRouteIntoTS(src, { path: "/b", target: "https://b" });
    expect(res.ok).toBe(true);
    expect(res.source).toContain('},\n    { path: "/b", target: "https://b" },');
  });

  it("preserves CRLF line endings", () => {
    const src = "export default {\r\n  routes: [\r\n  ],\r\n};\r\n";
    const res = insertRouteIntoTS(src, { path: "/a", target: "https://a" });
    expect(res.ok).toBe(true);
    expect(res.source).toContain("\r\n");
  });
});
