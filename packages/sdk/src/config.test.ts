import { describe, expect, it } from "vitest";
import { type ResolvedSdkConfig, resolveConfig } from "./config";

function mockWindow(cocpit?: Partial<ResolvedSdkConfig>) {
  return { __COCPIT__: cocpit } as unknown as Window & {
    __COCPIT__?: Partial<ResolvedSdkConfig>;
  };
}

describe("resolveConfig", () => {
  it("applies defaults when only endpoint is provided", () => {
    const cfg = resolveConfig({ endpoint: "/api/collect" }, mockWindow());
    expect(cfg).toEqual({
      endpoint: "/api/collect",
      sampleRate: 1,
      autoTrack: { pageview: true, click: false, error: false },
      debug: false,
      tool: "unknown",
    });
  });

  it("prioritizes init options over window.__COCPIT__ and defaults", () => {
    const win = mockWindow({
      endpoint: "/global",
      tool: "global-tool",
      sampleRate: 0.5,
      debug: false,
    });
    const cfg = resolveConfig({ endpoint: "/override", debug: true }, win);
    expect(cfg.endpoint).toBe("/override");
    expect(cfg.tool).toBe("global-tool");
    expect(cfg.sampleRate).toBe(0.5);
    expect(cfg.debug).toBe(true);
  });

  it("merges partial autoTrack overrides without resetting other flags", () => {
    const win = mockWindow({
      endpoint: "/collect",
      autoTrack: { pageview: false, click: true, error: false },
    });
    const cfg = resolveConfig({ autoTrack: { pageview: false, click: true, error: true } }, win);
    expect(cfg.autoTrack).toEqual({ pageview: false, click: true, error: true });
  });

  it("accepts partial flags and preserves defaults", () => {
    expect(
      resolveConfig({ endpoint: "/c", autoTrack: { pageview: false } }, mockWindow()).autoTrack,
    ).toEqual({ pageview: false, click: false, error: false });
  });

  it("throws when endpoint is missing after resolution", () => {
    expect(() => resolveConfig({}, mockWindow())).toThrow("'endpoint' is required");
  });

  it("rejects sampleRate values outside 0 to 1", () => {
    expect(() => resolveConfig({ endpoint: "/c", sampleRate: 1.5 }, mockWindow())).toThrow(
      "sampleRate",
    );
    expect(() => resolveConfig({ endpoint: "/c", sampleRate: -0.1 }, mockWindow())).toThrow(
      "sampleRate",
    );
  });
});
