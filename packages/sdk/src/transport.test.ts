import { describe, expect, it, vi } from "vitest";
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
});
