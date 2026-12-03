import { describe, expect, it } from "vitest";
import { generateRequestId, resolveRequestId, stampResponse } from "./request-id";

describe("request-id", () => {
  it("generates a valid URL-safe id when header is missing", () => {
    const req = new Request("https://vib.tools/tools/grouper");
    const id = resolveRequestId(req);
    expect(id).toMatch(/^[A-Za-z0-9_-]{1,128}$/);
  });

  it("preserves a valid incoming X-Request-Id header", () => {
    const req = new Request("https://vib.tools/tools/grouper", {
      headers: { "x-request-id": "req_abc-123_XYZ" },
    });
    expect(resolveRequestId(req)).toBe("req_abc-123_XYZ");
  });

  it("replaces incoming header containing invalid characters", () => {
    const req = new Request("https://vib.tools/tools/grouper", {
      headers: { "x-request-id": "bad<script> id" },
    });
    const id = resolveRequestId(req);
    expect(id).not.toContain("<");
    expect(id).toMatch(/^[A-Za-z0-9_-]{1,128}$/);
  });

  it("replaces incoming header longer than 128 characters", () => {
    const tooLong = "a".repeat(129);
    const req = new Request("https://vib.tools/tools/grouper", {
      headers: { "x-request-id": tooLong },
    });
    const id = resolveRequestId(req);
    expect(id).not.toBe(tooLong);
    expect(id.length).toBeLessThanOrEqual(128);
  });

  it("replaces empty incoming X-Request-Id header", () => {
    const req = new Request("https://vib.tools/tools/grouper", {
      headers: { "x-request-id": "" },
    });
    const id = resolveRequestId(req);
    expect(id.length).toBeGreaterThan(0);
  });

  it("stampResponse returns a new Response with X-Request-Id set", () => {
    const orig = new Response("ok", { status: 200 });
    const stamped = stampResponse(orig, "req-123");
    expect(stamped.headers.get("x-request-id")).toBe("req-123");
  });

  it("stampResponse does not mutate the original Response headers", () => {
    const orig = new Response("ok", { status: 200 });
    const stamped = stampResponse(orig, "req-123");
    expect(orig.headers.has("x-request-id")).toBe(false);
    expect(stamped).not.toBe(orig);
  });

  it("generateRequestId produces distinct values", () => {
    expect(generateRequestId()).not.toBe(generateRequestId());
  });
});
