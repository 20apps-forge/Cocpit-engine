import type { CocpitEvent } from "@cocpit/types";
import { describe, expect, it } from "vitest";
import {
  bucketByHour,
  filterEvents,
  groupByTool,
  recentEvents,
  summarize,
  topErrors,
} from "../src/server/aggregator";

const now = Date.parse("2026-12-03T12:00:00.000Z");

const fixtures: CocpitEvent[] = [
  {
    id: "1",
    ts: "2026-12-03T10:15:00.000Z",
    tool: "grouper",
    url: "https://vib.tools/tools/grouper",
    sessionId: "s1",
    type: "pageview",
    title: "Grouper",
  },
  {
    id: "2",
    ts: "2026-12-03T11:20:00.000Z",
    tool: "grouper",
    url: "https://vib.tools/tools/grouper",
    sessionId: "s1",
    type: "custom",
    name: "signup",
  },
  {
    id: "3",
    ts: "2026-12-03T11:30:00.000Z",
    tool: "seo",
    url: "https://vib.tools/tools/seo",
    sessionId: "s2",
    type: "error",
    message: "Boom",
    stack: "x".repeat(250),
  },
  {
    id: "4",
    ts: "2026-12-03T11:45:00.000Z",
    tool: "seo",
    url: "https://vib.tools/tools/seo",
    sessionId: "s2",
    type: "error",
    message: "Boom",
    stack: "y".repeat(250),
  },
];

describe("aggregator", () => {
  it("summarize returns correct totals and timeRange", () => {
    expect(summarize(fixtures)).toEqual({
      totalEvents: 4,
      uniqueTools: 2,
      uniqueSessions: 2,
      timeRange: {
        from: "2026-12-03T10:15:00.000Z",
        to: "2026-12-03T11:45:00.000Z",
      },
    });
  });

  it("summarize returns timeRange: null for empty events", () => {
    expect(summarize([])).toEqual({
      totalEvents: 0,
      uniqueTools: 0,
      uniqueSessions: 0,
      timeRange: null,
    });
  });

  it("groupByTool produces one row per tool sorted by total desc", () => {
    const rows = groupByTool(fixtures);
    expect(rows).toHaveLength(2);
    expect(rows[0]?.tool).toBe("grouper");
    expect(rows[0]?.total).toBe(2);
  });

  it("bucketByHour produces exact hours count and zero-filled buckets when empty", () => {
    const empty = bucketByHour([], { now, hours: 6 });
    expect(empty).toHaveLength(6);
    expect(empty.every((b) => b.counts.pageview === 0)).toBe(true);
  });

  it("bucketByHour places events in the right hour bucket", () => {
    const buckets = bucketByHour(fixtures, { now, hours: 3 });
    expect(buckets).toHaveLength(3);
    expect(buckets[0]?.counts.pageview).toBe(1); // 10:00
    expect(buckets[1]?.counts.custom).toBe(1); // 11:00
    expect(buckets[1]?.counts.error).toBe(2); // 11:00
  });

  it("topErrors sorts by count desc and truncates lastStack to 200 chars", () => {
    const errs = topErrors(fixtures, 10);
    expect(errs).toHaveLength(1);
    expect(errs[0]?.message).toBe("Boom");
    expect(errs[0]?.count).toBe(2);
    expect(errs[0]?.lastStack?.length).toBe(200);
  });

  it("filterEvents filters by tool, type, and q", () => {
    expect(filterEvents(fixtures, { tool: "seo" })).toHaveLength(2);
    expect(filterEvents(fixtures, { type: "custom" })).toHaveLength(1);
    expect(filterEvents(fixtures, { q: "signup" })).toHaveLength(1);
  });

  it("recentEvents returns newest first sliced to limit", () => {
    const recent = recentEvents(fixtures, 2);
    expect(recent.map((e) => e.id)).toEqual(["4", "3"]);
  });
});
