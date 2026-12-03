import type { CocpitEvent } from "@cocpit/types";
import { describe, expect, it, vi } from "vitest";
import { createCollector } from "./collector";

const validEvent: CocpitEvent = {
  id: "evt-1",
  type: "pageview",
  ts: "2026-12-03T00:00:00.000Z",
  tool: "grouper",
  url: "https://vib.tools/tools/grouper",
  sessionId: "sess-1",
};

describe("createCollector", () => {
  it("returns 204 and calls onEvent for each valid event", async () => {
    const onEvent = vi.fn();
    const app = createCollector({ onEvent });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ events: [validEvent, { ...validEvent, id: "evt-2" }] }),
    });

    expect(res.status).toBe(204);
    expect(onEvent).toHaveBeenCalledTimes(2);
  });

  it("returns 400 on malformed JSON", async () => {
    const app = createCollector({ onEvent: vi.fn() });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{bad-json",
    });

    expect(res.status).toBe(400);
  });

  it("returns 400 when events array is missing", async () => {
    const app = createCollector({ onEvent: vi.fn() });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nope: true }),
    });

    expect(res.status).toBe(400);
  });

  it("silently drops events missing id", async () => {
    const onEvent = vi.fn();
    const app = createCollector({ onEvent });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        events: [validEvent, { type: "pageview", ts: "2026-12-03T00:00:00.000Z" }],
      }),
    });

    expect(res.status).toBe(204);
    expect(onEvent).toHaveBeenCalledTimes(1);
  });

  it("ignores events beyond maxBatch", async () => {
    const onEvent = vi.fn();
    const app = createCollector({ maxBatch: 2, onEvent });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        events: [
          validEvent,
          { ...validEvent, id: "evt-2" },
          { ...validEvent, id: "evt-3" },
        ],
      }),
    });

    expect(res.status).toBe(204);
    expect(onEvent).toHaveBeenCalledTimes(2);
  });

  it("returns 500 when onEvent throws", async () => {
    const app = createCollector({
      onEvent: () => {
        throw new Error("boom");
      },
    });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ events: [validEvent] }),
    });

    expect(res.status).toBe(500);
  });

  it("returns 405 for non-POST methods", async () => {
    const app = createCollector({ onEvent: vi.fn() });
    const res = await app.request("/", { method: "GET" });
    expect(res.status).toBe(405);
  });
});
