import { afterEach, describe, expect, it, vi } from "vitest";
import { ProxyTimeoutError } from "./errors";
import { proxyRequest } from "./proxy";
import type { RetryPolicy } from "./proxy/retry";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("proxyRequest", () => {
  it("throws ProxyTimeoutError with requestId when fetch exceeds timeoutMs", async () => {
    globalThis.fetch = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(init.signal?.reason ?? new Error("Aborted"));
        });
      });
    });

    await expect(
      proxyRequest({
        request: new Request("https://vib.tools/tools/grouper"),
        targetUrl: new URL("https://grouper.vib.tools/"),
        timeoutMs: 20,
        requestId: "req-timeout-1",
      }),
    ).rejects.toMatchObject({
      name: "ProxyTimeoutError",
      code: "PROXY_TIMEOUT",
      requestId: "req-timeout-1",
    });
  });

  it("applies default 10s timeout when timeoutMs is omitted", async () => {
    const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout");
    globalThis.fetch = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));

    await proxyRequest({
      request: new Request("https://vib.tools/tools/grouper"),
      targetUrl: new URL("https://grouper.vib.tools/"),
    });

    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 10_000);
  });

  it("retries GET requests on network error when retry policy is provided", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("network fail"))
      .mockResolvedValueOnce(new Response("ok", { status: 200 }));
    globalThis.fetch = fetchMock;

    const policy: RetryPolicy = {
      maxRetries: 2,
      initialBackoffMs: 1,
      backoffFactor: 1,
      totalBudgetMs: 1000,
      retryStatuses: [502, 503, 504],
    };

    const res = await proxyRequest({
      request: new Request("https://vib.tools/tools/grouper"),
      targetUrl: new URL("https://grouper.vib.tools/"),
      retry: policy,
    });

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry POST requests even when retry policy is provided", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network fail"));
    globalThis.fetch = fetchMock;

    const policy: RetryPolicy = {
      maxRetries: 2,
      initialBackoffMs: 1,
      backoffFactor: 1,
      totalBudgetMs: 1000,
      retryStatuses: [502, 503, 504],
    };

    await expect(
      proxyRequest({
        request: new Request("https://vib.tools/tools/grouper", {
          method: "POST",
          body: JSON.stringify({ ok: true }),
        }),
        targetUrl: new URL("https://grouper.vib.tools/"),
        retry: policy,
      }),
    ).rejects.toThrow();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("propagates incoming abort to fetch and does not retry a cancelled request", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), {
          once: true,
        });
        controller.abort(new Error("request cancelled"));
      });
    });
    globalThis.fetch = fetchMock;

    await expect(
      proxyRequest({
        request: new Request("https://vib.tools/tools/grouper", { signal: controller.signal }),
        targetUrl: new URL("https://grouper.vib.tools/"),
        retry: {
          maxRetries: 2,
          initialBackoffMs: 1,
          backoffFactor: 1,
          totalBudgetMs: 1000,
          retryStatuses: [502, 503, 504],
        },
      }),
    ).rejects.toMatchObject({ code: "PROXY_UPSTREAM_ERROR" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("forwards X-Request-Id on the upstream request", async () => {
    let forwardedId: string | null = null;
    globalThis.fetch = vi.fn().mockImplementation(async (_url: string, init?: RequestInit) => {
      forwardedId = new Headers(init?.headers).get("x-request-id");
      return new Response("ok", { status: 200 });
    });

    await proxyRequest({
      request: new Request("https://vib.tools/tools/grouper"),
      targetUrl: new URL("https://grouper.vib.tools/"),
      requestId: "req-fwd-1",
    });

    expect(forwardedId).toBe("req-fwd-1");
  });

  it("stamps X-Request-Id on the returned response", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));

    const res = await proxyRequest({
      request: new Request("https://vib.tools/tools/grouper"),
      targetUrl: new URL("https://grouper.vib.tools/"),
      requestId: "req-stamp-1",
    });

    expect(res.headers.get("x-request-id")).toBe("req-stamp-1");
  });

  it("clears the timeout timer in finally", async () => {
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    globalThis.fetch = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));

    await proxyRequest({
      request: new Request("https://vib.tools/tools/grouper"),
      targetUrl: new URL("https://grouper.vib.tools/"),
      timeoutMs: 5000,
    });

    expect(clearSpy).toHaveBeenCalled();
  });

  it("ProxyTimeoutError has expected code", () => {
    const err = new ProxyTimeoutError("https://example.com", "req-1");
    expect(err.code).toBe("PROXY_TIMEOUT");
  });
});
