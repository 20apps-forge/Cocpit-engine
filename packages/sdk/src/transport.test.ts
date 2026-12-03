import { describe, expect, it, vi } from "vitest";
import { signHmac } from "../../core/src/collector/hmac";
import { sendEvents } from "./transport";

describe("sendEvents", () => {
  it("prefers sendBeacon when available and returns true", async () => {
    const sendBeaconImpl = vi.fn().mockReturnValue(true);
    const fetchImpl = vi.fn();

    const ok = await sendEvents([{ id: "1" }], {
      endpoint: "/api/collect",
      sendBeaconImpl,
      fetchImpl,
    });

    expect(ok).toBe(true);
    expect(sendBeaconImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("falls through to fetch when sendBeacon returns false", async () => {
    const sendBeaconImpl = vi.fn().mockReturnValue(false);
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));

    const ok = await sendEvents([{ id: "1" }], {
      endpoint: "/api/collect",
      sendBeaconImpl,
      fetchImpl,
    });

    expect(ok).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0]?.[1]).toMatchObject({ keepalive: true });
  });

  it("retries without keepalive when keepalive fetch fails and returns false if both fail", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("network"));

    const ok = await sendEvents([{ id: "1" }], {
      endpoint: "/api/collect",
      sendBeaconImpl: () => false,
      fetchImpl,
    });

    expect(ok).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[0]?.[1]).toMatchObject({ keepalive: true });
    expect(fetchImpl.mock.calls[1]?.[1]).toMatchObject({ keepalive: false });
  });

  it("sends { events } JSON envelope with application/json content-type", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));

    await sendEvents([{ id: "1", type: "pageview" }], {
      endpoint: "/api/collect",
      sendBeaconImpl: () => false,
      fetchImpl,
    });

    const init = fetchImpl.mock.calls[0]?.[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "content-type": "application/json" });
    expect(init.body).toBe(JSON.stringify({ events: [{ id: "1", type: "pageview" }] }));
  });

  it("aborts fetch on timeout", async () => {
    const fetchImpl = vi.fn((_url: string | URL | Request, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new Error("aborted"));
        });
      });
    }) as unknown as typeof fetch;

    const ok = await sendEvents([{ id: "1" }], {
      endpoint: "/api/collect",
      timeoutMs: 10,
      sendBeaconImpl: () => false,
      fetchImpl,
    });

    expect(ok).toBe(false);
  });

  it("signs with HMAC headers and skips sendBeacon when hmac is configured", async () => {
    const sendBeaconImpl = vi.fn().mockReturnValue(true);
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const hmac = { keyId: "k1", secret: "super-secret-key-at-least-16-bytes" };

    const ok = await sendEvents([{ id: "1" }], {
      endpoint: "/api/collect",
      sendBeaconImpl,
      fetchImpl,
      hmac,
    });

    expect(ok).toBe(true);
    expect(sendBeaconImpl).not.toHaveBeenCalled();
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const init = fetchImpl.mock.calls[0]?.[1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers["x-cocpit-key-id"]).toBe("k1");
    expect(headers["x-cocpit-timestamp"]).toMatch(/^\d+$/);
    expect(headers["x-cocpit-signature"]).toMatch(/^[0-9a-f]{64}$/);

    const coreSig = await signHmac({
      config: hmac,
      body: String(init.body),
      timestamp: Number(headers["x-cocpit-timestamp"]),
    });
    expect(headers["x-cocpit-signature"]).toBe(coreSig.signature);
  });
});
