import type { CocpitEvent } from "@cocpit/types";
import { describe, expect, it, vi } from "vitest";
import { createCollector } from "./collector";
import { signHmac } from "./collector/hmac";

const validEvent: CocpitEvent = {
  id: "evt-1",
  type: "pageview",
  ts: "2026-12-03T00:00:00.000Z",
  tool: "grouper",
  url: "https://vib.tools/tools/grouper",
  sessionId: "sess-1",
};

const hmacConfig = {
  keyId: "k1",
  secret: "super-secret-key-at-least-16-bytes",
  maxAgeSec: 300,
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
        events: [validEvent, { ...validEvent, id: "evt-2" }, { ...validEvent, id: "evt-3" }],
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
    expect(await res.json()).toEqual({ error: "INTERNAL", message: "Collector callback failed" });
  });

  it("returns 405 for non-POST methods", async () => {
    const app = createCollector({ onEvent: vi.fn() });
    const res = await app.request("/", { method: "GET" });
    expect(res.status).toBe(405);
  });

  it("accepts valid HMAC signature with 204", async () => {
    const onEvent = vi.fn();
    const app = createCollector({ onEvent, hmac: hmacConfig });
    const body = JSON.stringify({ events: [validEvent] });
    const ts = Math.floor(Date.now() / 1000);
    const signed = await signHmac({ config: hmacConfig, body, timestamp: ts });

    const res = await app.request("/", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cocpit-signature": signed.signature,
        "x-cocpit-timestamp": String(signed.timestamp),
        "x-cocpit-key-id": signed.keyId,
      },
      body,
    });

    expect(res.status).toBe(204);
    expect(onEvent).toHaveBeenCalledTimes(1);
  });

  it("returns 403 when HMAC headers are missing or signature invalid or expired", async () => {
    const onEvent = vi.fn();
    const app = createCollector({ onEvent, hmac: hmacConfig });
    const body = JSON.stringify({ events: [validEvent] });

    const missing = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    expect(missing.status).toBe(403);

    const invalid = await app.request("/", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cocpit-signature": "00".repeat(32),
        "x-cocpit-timestamp": String(Math.floor(Date.now() / 1000)),
        "x-cocpit-key-id": "k1",
      },
      body,
    });
    expect(invalid.status).toBe(403);

    const oldTs = Math.floor(Date.now() / 1000) - 1000;
    const oldSigned = await signHmac({ config: hmacConfig, body, timestamp: oldTs });
    const expired = await app.request("/", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cocpit-signature": oldSigned.signature,
        "x-cocpit-timestamp": String(oldSigned.timestamp),
        "x-cocpit-key-id": oldSigned.keyId,
      },
      body,
    });
    expect(expired.status).toBe(403);
    expect(onEvent).not.toHaveBeenCalled();
  });

  it("never ingests tampered, wrong-key, future, or expired signed requests", async () => {
    const onEvent = vi.fn();
    const app = createCollector({ onEvent, hmac: hmacConfig });
    const body = JSON.stringify({ events: [validEvent] });
    const now = Math.floor(Date.now() / 1000);
    for (const candidate of [
      { timestamp: now, keyId: "k1", body: JSON.stringify({ events: [] }) },
      { timestamp: now, keyId: "wrong-key", body },
      { timestamp: now + 120, keyId: "k1", body },
      { timestamp: now - 600, keyId: "k1", body },
    ]) {
      const signed = await signHmac({ config: hmacConfig, body, timestamp: candidate.timestamp });
      const res = await app.request("/", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-cocpit-signature": signed.signature,
          "x-cocpit-timestamp": String(signed.timestamp),
          "x-cocpit-key-id": candidate.keyId,
        },
        body: candidate.body,
      });
      expect(res.status).toBe(403);
      expect(onEvent).not.toHaveBeenCalled();
    }
  });

  it("enforces originAllowlist (passes allowed, 403 on wrong/missing origin)", async () => {
    const app = createCollector({
      onEvent: vi.fn(),
      originAllowlist: ["https://vib.tools"],
    });
    const body = JSON.stringify({ events: [validEvent] });

    const ok = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://vib.tools" },
      body,
    });
    expect(ok.status).toBe(204);

    const wrong = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.example" },
      body,
    });
    expect(wrong.status).toBe(403);

    const missing = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    expect(missing.status).toBe(403);
  });

  it("checks auth before HMAC and logs rejections without body", async () => {
    const warn = vi.fn();
    const app = createCollector({
      onEvent: vi.fn(),
      auth: () => false,
      hmac: hmacConfig,
      logger: { warn },
    });

    const res = await app.request("/", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://vib.tools" },
      body: JSON.stringify({ events: [validEvent], secretNote: "do-not-log-me" }),
    });

    expect(res.status).toBe(401);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warn.mock.calls[0])).not.toContain("do-not-log-me");
  });
});
