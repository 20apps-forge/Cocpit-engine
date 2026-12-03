import { describe, expect, it } from "vitest";
import { generateEvents } from "../src/server/seeder";

describe("seeder", () => {
  it("is deterministic for identical (count, tools, seed, now)", () => {
    const a = generateEvents({ count: 100, seed: 42, now: 1_700_000_000_000, tools: ["a", "b"] });
    const b = generateEvents({ count: 100, seed: 42, now: 1_700_000_000_000, tools: ["a", "b"] });
    expect(a).toEqual(b);
  });

  it("produces exact count and uses input tools", () => {
    const events = generateEvents({
      count: 50,
      seed: 7,
      now: 1_700_000_000_000,
      tools: ["alpha", "beta"],
    });
    expect(events).toHaveLength(50);
    for (const ev of events) {
      expect(["alpha", "beta"]).toContain(ev.tool);
      expect(typeof ev.id).toBe("string");
      expect(typeof ev.sessionId).toBe("string");
      expect(typeof ev.ts).toBe("string");
    }
  });

  it("matches approximate 60/20/15/5 distribution for count=1000", () => {
    const now = 1_700_000_000_000;
    const events = generateEvents({ count: 1000, seed: 123, now, tools: ["a"] });
    const counts = { pageview: 0, custom: 0, click: 0, error: 0 };
    for (const ev of events) {
      counts[ev.type] += 1;
      const ms = Date.parse(ev.ts);
      expect(ms).toBeGreaterThanOrEqual(now - 24 * 3_600_000);
      expect(ms).toBeLessThanOrEqual(now);
    }
    expect(counts.pageview).toBeGreaterThan(550);
    expect(counts.pageview).toBeLessThan(650);
    expect(counts.custom).toBeGreaterThan(150);
    expect(counts.custom).toBeLessThan(250);
    expect(counts.click).toBeGreaterThan(100);
    expect(counts.click).toBeLessThan(200);
    expect(counts.error).toBeGreaterThan(15);
    expect(counts.error).toBeLessThan(85);
  });
});
