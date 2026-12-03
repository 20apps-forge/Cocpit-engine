import type { ToolRoute } from "@cocpit/types";
import { describe, expect, it } from "vitest";
import { resolveRoute } from "./router";

const routes: ToolRoute[] = [
  { path: "/tools", target: "https://tools.vib.tools" },
  { path: "/tools/grouper", target: "https://grouper.vib.tools" },
  { path: "/tools/raw", target: "https://raw.vib.tools", stripPrefix: false },
];

describe("resolveRoute", () => {
  it("returns null for unmatched path", () => {
    expect(resolveRoute("/unknown/page", routes)).toBeNull();
  });

  it("matches exact route path", () => {
    const res = resolveRoute("/tools/grouper", routes);
    expect(res?.route.target).toBe("https://grouper.vib.tools");
    expect(res?.publicPath).toBe("/tools/grouper");
  });

  it("matches nested path", () => {
    const res = resolveRoute("/tools/grouper/x", routes);
    expect(res?.route.target).toBe("https://grouper.vib.tools");
    expect(res?.forwardedPath).toBe("/x");
  });

  it("selects longest-prefix-wins when routes overlap", () => {
    const res = resolveRoute("/tools/grouper/app.js", routes);
    expect(res?.route.path).toBe("/tools/grouper");
    expect(res?.forwardedPath).toBe("/app.js");
  });

  it("keeps full path when stripPrefix is false", () => {
    const res = resolveRoute("/tools/raw/docs", routes);
    expect(res?.forwardedPath).toBe("/tools/raw/docs");
  });

  it("sets forwardedPath to / when path equals route", () => {
    const res = resolveRoute("/tools/grouper", routes);
    expect(res?.forwardedPath).toBe("/");
  });

  it("does not mutate input routes array", () => {
    const copy = routes.map((r) => ({ ...r }));
    resolveRoute("/tools/grouper/x", routes);
    expect(routes).toEqual(copy);
  });
});
