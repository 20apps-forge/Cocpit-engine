import { describe, expect, it } from "vitest";
import { constantTimeEqual, decodeSecret, signHmac, verifyHmac } from "./hmac";

const config = {
  keyId: "k1",
  secret: "super-secret-key-at-least-16-bytes",
  maxAgeSec: 300,
};

describe("collector/hmac", () => {
  it("signHmac + verifyHmac round-trips to true", async () => {
    const ts = 1_700_000_000;
    const body = JSON.stringify({ events: [{ id: "1" }] });
    const signed = await signHmac({ config, body, timestamp: ts });

    const ok = await verifyHmac({
      config,
      body,
      signature: signed.signature,
      timestamp: ts,
      keyId: signed.keyId,
      now: ts + 10,
    });
    expect(ok).toBe(true);
  });

  it("returns false for tampered body", async () => {
    const ts = 1_700_000_000;
    const signed = await signHmac({ config, body: '{"events":[]}', timestamp: ts });
    const ok = await verifyHmac({
      config,
      body: '{"events":[{"id":"evil"}]}',
      signature: signed.signature,
      timestamp: ts,
      keyId: signed.keyId,
      now: ts,
    });
    expect(ok).toBe(false);
  });

  it("returns false for wrong secret", async () => {
    const ts = 1_700_000_000;
    const body = '{"events":[]}';
    const signed = await signHmac({ config, body, timestamp: ts });
    const ok = await verifyHmac({
      config: { ...config, secret: "wrong-secret-key-at-least-16-bytes" },
      body,
      signature: signed.signature,
      timestamp: ts,
      keyId: signed.keyId,
      now: ts,
    });
    expect(ok).toBe(false);
  });

  it("returns false when timestamp is older than maxAgeSec", async () => {
    const ts = 1_700_000_000;
    const body = '{"events":[]}';
    const signed = await signHmac({ config, body, timestamp: ts });
    const ok = await verifyHmac({
      config,
      body,
      signature: signed.signature,
      timestamp: ts,
      keyId: signed.keyId,
      now: ts + 301,
    });
    expect(ok).toBe(false);
  });

  it("returns false when timestamp is more than 60s in the future", async () => {
    const ts = 1_700_000_000;
    const body = '{"events":[]}';
    const signed = await signHmac({ config, body, timestamp: ts });
    const ok = await verifyHmac({
      config,
      body,
      signature: signed.signature,
      timestamp: ts,
      keyId: signed.keyId,
      now: ts - 61,
    });
    expect(ok).toBe(false);
  });

  it("decodeSecret handles 0x, base64:, base64url:, and UTF-8", () => {
    expect(decodeSecret("0xdeadbeef")).toEqual(new Uint8Array([0xde, 0xad, 0xbe, 0xef]));
    expect(decodeSecret("base64:aGVsbG8=")).toEqual(new TextEncoder().encode("hello"));
    expect(decodeSecret("base64url:aGVsbG8")).toEqual(new TextEncoder().encode("hello"));
    expect(decodeSecret("plain-utf8")).toEqual(new TextEncoder().encode("plain-utf8"));
  });

  it("constantTimeEqual compares full arrays", () => {
    const a = new Uint8Array(32).fill(1);
    const b = new Uint8Array(32).fill(1);
    const c = new Uint8Array(32).fill(1);
    c[31] = 2;
    expect(constantTimeEqual(a, b)).toBe(true);
    expect(constantTimeEqual(a, c)).toBe(false);
  });
});
