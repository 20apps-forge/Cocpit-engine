import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { constants, brotliCompressSync, createGzip, deflateSync, gzipSync } from "node:zlib";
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

describe("native Node HTTP transport representation integrity", () => {
  const plain = Buffer.from("S06-F12 actual HTTP body");
  const variants = [
    { coding: "gzip", bytes: gzipSync(plain), decoded: true },
    { coding: "GZIP", bytes: gzipSync(plain), decoded: true },
    { coding: "x-gzip", bytes: gzipSync(plain), decoded: true },
    { coding: "deflate", bytes: deflateSync(plain), decoded: true },
    { coding: "br", bytes: brotliCompressSync(plain), decoded: true },
    { coding: "gzip, br", bytes: brotliCompressSync(gzipSync(plain)), decoded: true },
    { coding: "x-deflate", bytes: deflateSync(plain), decoded: false },
    { coding: "gzip, unknown", bytes: gzipSync(plain), decoded: false },
    { coding: "identity, gzip", bytes: gzipSync(plain), decoded: false },
    { coding: "gzip,", bytes: gzipSync(plain), decoded: false },
    { coding: "identity", bytes: plain, decoded: false },
  ];

  it.each(variants)(
    "preserves body/header agreement for $coding",
    async ({ coding, bytes, decoded }) => {
      const server = createServer((_req, res) => {
        res.writeHead(200, {
          "content-type": "application/octet-stream",
          "content-encoding": coding,
          "content-length": bytes.length,
          etag: '"encoded-version"',
          "content-digest": "sha-256=:fixture:",
          "cache-control": "no-store",
        });
        res.end(bytes);
      });
      await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
      try {
        const response = await proxyRequest({
          request: new Request("https://vib.tools/tools/grouper", {
            headers: { "accept-encoding": "identity" },
          }),
          targetUrl: new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`),
        });
        expect(response.headers.get("content-encoding")).toBe(decoded ? null : coding);
        expect(response.headers.get("content-length")).toBe(decoded ? null : String(bytes.length));
        expect(response.headers.get("etag")).toBe(decoded ? null : '"encoded-version"');
        expect(response.headers.get("content-digest")).toBe(decoded ? null : "sha-256=:fixture:");
        expect(response.headers.get("cache-control")).toBe("no-store");
        expect(Buffer.from(await response.arrayBuffer())).toEqual(decoded ? plain : bytes);
      } finally {
        server.closeAllConnections();
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    },
  );

  it("preserves HEAD metadata and identity ranges, rejects decoded encoded ranges", async () => {
    const encoded = gzipSync(plain);
    const server = createServer((req, res) => {
      if (req.method === "HEAD") {
        res.writeHead(200, { "content-encoding": "gzip", "content-length": encoded.length });
        res.end();
      } else if (req.url === "/encoded") {
        res.writeHead(206, {
          "content-encoding": "gzip",
          "content-length": encoded.length,
          "content-range": `bytes 0-${encoded.length - 1}/${encoded.length}`,
        });
        res.end(encoded);
      } else {
        res.writeHead(206, { "content-length": 3, "content-range": "bytes 0-2/5" });
        res.end("abc");
      }
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    try {
      const head = await proxyRequest({
        request: new Request("https://vib.tools/tools/grouper", { method: "HEAD" }),
        targetUrl: new URL(origin),
      });
      expect(head.body).toBeNull();
      expect(head.headers.get("content-encoding")).toBe("gzip");
      expect(head.headers.get("content-length")).toBe(String(encoded.length));
      const range = await proxyRequest({
        request: new Request("https://vib.tools/tools/grouper", {
          headers: { range: "bytes=0-2" },
        }),
        targetUrl: new URL(origin),
      });
      expect(range.status).toBe(206);
      expect(range.headers.get("content-range")).toBe("bytes 0-2/5");
      expect(await range.text()).toBe("abc");
      await expect(
        proxyRequest({
          request: new Request("https://vib.tools/tools/grouper", {
            headers: { range: "bytes=0-" },
          }),
          targetUrl: new URL(`${origin}/encoded`),
        }),
      ).rejects.toMatchObject({ code: "PROXY_UPSTREAM_ERROR" });
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it("leaves a replacement transport's raw compressed bytes untouched", async () => {
    const bytes = gzipSync(plain);
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(new Uint8Array(bytes), {
        headers: { "content-encoding": "gzip", "content-length": String(bytes.length) },
      }),
    );
    const response = await proxyRequest({
      request: new Request("https://vib.tools/tools/grouper"),
      targetUrl: new URL("https://grouper.vib.tools"),
    });
    expect(response.headers.get("content-encoding")).toBe("gzip");
    expect(response.headers.get("content-length")).toBe(String(bytes.length));
    expect(Buffer.from(await response.arrayBuffer())).toEqual(bytes);
  });
});

describe("native HTTP stream and bodyless edge cases", () => {
  it("forwards decoded binary chunks before the upstream finishes", async () => {
    const first = Buffer.from([0, 255, 127, 42, 1]);
    const second = Buffer.from([11, 9, 13, 0, 254]);
    let finish = () => {};
    const server = createServer((_req, res) => {
      res.writeHead(200, {
        "content-type": "application/octet-stream",
        "content-encoding": "gzip",
      });
      const gzip = createGzip();
      gzip.pipe(res);
      gzip.write(first);
      gzip.flush(constants.Z_SYNC_FLUSH);
      finish = () => gzip.end(second);
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const response = await proxyRequest({
        request: new Request("https://vib.tools/tools/grouper"),
        targetUrl: new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`),
      });
      expect(response.headers.get("content-encoding")).toBeNull();
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Missing streamed body");
      // Completion requires releasing the second chunk; eager buffering cannot pass.
      const chunk = await reader.read();
      expect(chunk.done).toBe(false);
      expect(Buffer.from(chunk.value ?? [])).toEqual(first);
      finish();
      const parts = [Buffer.from(chunk.value ?? [])];
      while (true) {
        const next = await reader.read();
        if (next.done) break;
        parts.push(Buffer.from(next.value));
      }
      expect(Buffer.concat(parts)).toEqual(Buffer.concat([first, second]));
    } finally {
      finish();
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it.each([204, 304])("preserves bodyless HTTP %s representation metadata", async (status) => {
    const server = createServer((_req, res) => {
      res.writeHead(status, { "content-encoding": "gzip", etag: '"fixture"' });
      res.end();
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const response = await proxyRequest({
        request: new Request("https://vib.tools/tools/grouper"),
        targetUrl: new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`),
      });
      expect(response.status).toBe(status);
      expect(response.body).toBeNull();
      expect(response.headers.get("content-encoding")).toBe("gzip");
      expect(response.headers.get("etag")).toBe('"fixture"');
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
