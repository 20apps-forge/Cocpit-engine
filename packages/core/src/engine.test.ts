import type { CocpitConfig } from "@cocpit/types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyRewriters, createEngine } from "./engine";
import { ProxyRetriesExhaustedError, ProxyTimeoutError, ProxyUpstreamError } from "./errors";
import * as proxyMod from "./proxy";
import * as cssMod from "./rewrite/css";
import * as htmlMod from "./rewrite/html";
import * as sourcemapMod from "./rewrite/sourcemap";

const ctx: htmlMod.RewriteContext = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
  runtime: "node",
};

const baseConfig: CocpitConfig = {
  mainDomain: "https://vib.tools",
  routes: [{ path: "/tools/grouper", target: "https://grouper.vib.tools" }],
};

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("applyRewriters", () => {
  it("dispatches HTML to rewriteHtml", async () => {
    const spy = vi.spyOn(htmlMod, "rewriteHtml");
    const res = new Response("<html><head></head></html>", {
      headers: { "content-type": "text/html" },
    });
    await applyRewriters(res, ctx, "text/html");
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it("dispatches CSS to rewriteCss then rewriteSourcemapComment", async () => {
    const order: string[] = [];
    const cssSpy = vi.spyOn(cssMod, "rewriteCss").mockImplementation(async (r) => {
      order.push("css");
      return r;
    });
    const mapSpy = vi
      .spyOn(sourcemapMod, "rewriteSourcemapComment")
      .mockImplementation(async (r) => {
        order.push("sourcemap");
        return r;
      });

    const res = new Response("body{}", { headers: { "content-type": "text/css" } });
    await applyRewriters(res, ctx, "text/css");
    expect(order).toEqual(["css", "sourcemap"]);

    cssSpy.mockRestore();
    mapSpy.mockRestore();
  });

  it("dispatches JS to rewriteSourcemapComment only", async () => {
    const cssSpy = vi.spyOn(cssMod, "rewriteCss");
    const mapSpy = vi.spyOn(sourcemapMod, "rewriteSourcemapComment");
    const res = new Response("console.log(1)", {
      headers: { "content-type": "application/javascript" },
    });
    await applyRewriters(res, ctx, "application/javascript");
    expect(cssSpy).not.toHaveBeenCalled();
    expect(mapSpy).toHaveBeenCalledTimes(1);
    cssSpy.mockRestore();
    mapSpy.mockRestore();
  });

  it("passes through binary image/png untouched", async () => {
    const res = new Response("png-bytes", { headers: { "content-type": "image/png" } });
    expect(await applyRewriters(res, ctx, "image/png")).toBe(res);
  });

  it("skips rewriting gzip-encoded responses and logs skip-rewrite", async () => {
    const info = vi.fn();
    const res = new Response("gz", {
      headers: { "content-type": "text/html", "content-encoding": "gzip" },
    });
    const out = await applyRewriters(res, ctx, "text/html", { info, error: vi.fn() });
    expect(out).toBe(res);
    expect(info).toHaveBeenCalledWith("skip-rewrite: encoded body", {
      enc: "gzip",
      ct: "text/html",
    });
  });
});

describe("createEngine hardening", () => {
  it("disables timeout when timeoutMs is 0", async () => {
    globalThis.fetch = vi.fn().mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 25));
      return new Response("<html><head></head></html>", {
        headers: { "content-type": "text/html" },
      });
    });

    const engine = createEngine({ config: baseConfig, timeoutMs: 0, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.status).toBe(200);
  });

  it("disables retries when retry is null", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("down"));
    globalThis.fetch = fetchMock;

    const engine = createEngine({ config: baseConfig, retry: null, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns 404 JSON with requestId when no route matches", async () => {
    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/missing"));
    expect(res.status).toBe(404);
    expect(res.headers.get("x-request-id")).toBeTruthy();
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.error).toBe("ROUTE_NOT_FOUND");
    expect(body.requestId).toBe(res.headers.get("x-request-id"));
  });

  it("returns 504 JSON with requestId on ProxyTimeoutError", async () => {
    vi.spyOn(proxyMod, "proxyRequest").mockRejectedValue(
      new ProxyTimeoutError("https://grouper.vib.tools/", "req-504"),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(
      new Request("https://vib.tools/tools/grouper", { headers: { "x-request-id": "req-504" } }),
    );
    expect(res.status).toBe(504);
    expect(res.headers.get("x-request-id")).toBe("req-504");
    expect(await res.json()).toMatchObject({ error: "PROXY_TIMEOUT", requestId: "req-504" });
  });

  it("returns 502 JSON with requestId on ProxyUpstreamError", async () => {
    vi.spyOn(proxyMod, "proxyRequest").mockRejectedValue(
      new ProxyUpstreamError("https://grouper.vib.tools/", new Error("conn refused"), "req-502"),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(
      new Request("https://vib.tools/tools/grouper", { headers: { "x-request-id": "req-502" } }),
    );
    expect(res.status).toBe(502);
    expect(res.headers.get("x-request-id")).toBe("req-502");
    expect(await res.json()).toMatchObject({
      error: "PROXY_UPSTREAM_ERROR",
      requestId: "req-502",
    });
  });

  it("returns 503 JSON with requestId and attempts on ProxyRetriesExhaustedError", async () => {
    vi.spyOn(proxyMod, "proxyRequest").mockRejectedValue(
      new ProxyRetriesExhaustedError("https://grouper.vib.tools/", "req-503", 3),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(
      new Request("https://vib.tools/tools/grouper", { headers: { "x-request-id": "req-503" } }),
    );
    expect(res.status).toBe(503);
    expect(res.headers.get("x-request-id")).toBe("req-503");
    expect(await res.json()).toMatchObject({
      error: "PROXY_RETRIES_EXHAUSTED",
      requestId: "req-503",
      attempts: 3,
    });
  });

  it("returns 500 JSON without stack traces on unknown error", async () => {
    vi.spyOn(proxyMod, "proxyRequest").mockRejectedValue(new Error("secret internal stack"));

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.status).toBe(500);
    expect(res.headers.get("x-request-id")).toBeTruthy();
    const text = await res.text();
    expect(text).not.toContain("secret internal stack");
    expect(JSON.parse(text)).toMatchObject({ error: "INTERNAL", message: "Internal error" });
  });

  it("does not expose upstream query or raw exception in proxy error responses or logs", async () => {
    const error = vi.fn();
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("private-exception-marker"));
    const engine = createEngine({
      config: baseConfig,
      retry: null,
      runtime: "node",
      logger: { info: vi.fn(), error },
    });
    const res = await engine.fetch(
      new Request("https://vib.tools/tools/grouper?token=private-query-marker", {
        headers: { "x-request-id": "req-private" },
      }),
    );
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({
      error: "PROXY_UPSTREAM_ERROR",
      message: "Upstream request failed",
      requestId: "req-private",
    });
    expect(error).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(error.mock.calls)).not.toContain("private-query-marker");
    expect(JSON.stringify(error.mock.calls)).not.toContain("private-exception-marker");
  });

  it("decompresses gzip origin before rewriting HTML and removes content-encoding", async () => {
    const html = '<html><head><link rel="stylesheet" href="/a.css"></head></html>';
    const gzStream = new Blob([html]).stream().pipeThrough(new CompressionStream("gzip"));
    const gzBytes = new Uint8Array(await new Response(gzStream).arrayBuffer());

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(gzBytes, {
        status: 200,
        headers: { "content-type": "text/html", "content-encoding": "gzip" },
      }),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.status).toBe(200);
    expect(res.headers.has("content-encoding")).toBe(false);
    expect(await res.text()).toContain("/tools/grouper/a.css");
  });

  it("passes through unrecognized/unsupported encoded body untouched", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("encoded-bytes", {
        status: 200,
        headers: { "content-type": "text/html", "content-encoding": "x-custom-br" },
      }),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-encoding")).toBe("x-custom-br");
    expect(await res.text()).toBe("encoded-bytes");
  });

  it("works with createEngine({ config }) backward-compatibly", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("<html><head></head></html>", {
        headers: { "content-type": "text/html" },
      }),
    );

    const engine = createEngine({ config: baseConfig });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-request-id")).toBeTruthy();
  });
});

describe("createEngine security & cookies", () => {
  it("strips Domain from Set-Cookie in default scoped mode", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("ok", {
        status: 200,
        headers: {
          "content-type": "text/plain",
          "set-cookie": "session=abc; Domain=grouper.vib.tools; Path=/",
        },
      }),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.headers.get("set-cookie")).toBe("session=abc; Path=/");
  });

  it("rewrites Set-Cookie Domain to .vib.tools in scoped-parent mode", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("ok", {
        status: 200,
        headers: {
          "content-type": "text/plain",
          "set-cookie": "session=abc; Domain=grouper.vib.tools; Path=/",
        },
      }),
    );

    const engine = createEngine({
      config: {
        mainDomain: "https://vib.tools",
        routes: [
          {
            path: "/tools/grouper",
            target: "https://grouper.vib.tools",
            cookies: { mode: "scoped-parent" },
          },
        ],
      },
      runtime: "node",
    });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.headers.get("set-cookie")).toBe("session=abc; Domain=.vib.tools; Path=/");
  });

  it("preserves X-Frame-Options: DENY from origin", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("ok", {
        status: 200,
        headers: { "content-type": "text/plain", "x-frame-options": "DENY" },
      }),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.headers.get("x-frame-options")).toBe("DENY");
  });

  it("rewrites CSP script-src when route.rewriteCsp is true", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("ok", {
        status: 200,
        headers: {
          "content-type": "text/plain",
          "content-security-policy": "script-src 'self' /app.js",
        },
      }),
    );

    const engine = createEngine({
      config: {
        mainDomain: "https://vib.tools",
        routes: [
          {
            path: "/tools/grouper",
            target: "https://grouper.vib.tools",
            rewriteCsp: true,
          },
        ],
      },
      runtime: "node",
    });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.headers.get("content-security-policy")).toBe(
      "script-src 'self' /tools/grouper/app.js",
    );
  });

  it("leaves CSP untouched when route.rewriteCsp is omitted", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response("ok", {
        status: 200,
        headers: {
          "content-type": "text/plain",
          "content-security-policy": "script-src 'self' /app.js",
        },
      }),
    );

    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const res = await engine.fetch(new Request("https://vib.tools/tools/grouper"));
    expect(res.headers.get("content-security-policy")).toBe("script-src 'self' /app.js");
  });
});

describe("existing redirect and collector integration contracts", () => {
  it.each([
    ["/login?next=1#form", "https://vib.tools/tools/grouper/login?next=1#form"],
    ["https://grouper.vib.tools/login", "https://vib.tools/tools/grouper/login"],
    ["login", "https://vib.tools/tools/grouper/login"],
    ["https://external.example/login", "https://external.example/login"],
  ])("maps upstream redirect %s", async (location, expected) => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 302, headers: { location } }));
    const engine = createEngine({ config: baseConfig, runtime: "node" });
    const response = await engine.fetch(new Request("https://vib.tools/tools/grouper/"));
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(expected);
  });

  it("enforces collector origin and authentication before delivering an event", async () => {
    const onEvents = vi.fn();
    const engine = createEngine({
      config: { ...baseConfig, sdk: { endpoint: "/_cocpit/collect" } },
      onEvents,
      collector: {
        originAllowlist: ["https://vib.tools"],
        auth: (c) => c.req.header("authorization") === "Bearer fixture",
      },
    });
    const request = (origin: string, authorization?: string) =>
      new Request("https://vib.tools/_cocpit/collect", {
        method: "POST",
        headers: {
          origin,
          "content-type": "application/json",
          ...(authorization ? { authorization } : {}),
        },
        body: JSON.stringify({ events: [{ id: "fixture", type: "custom", ts: "2026-12-04" }] }),
      });
    expect((await engine.fetch(request("https://other.example"))).status).toBe(403);
    expect((await engine.fetch(request("https://vib.tools"))).status).toBe(401);
    expect(onEvents).not.toHaveBeenCalled();
    expect((await engine.fetch(request("https://vib.tools", "Bearer fixture"))).ok).toBe(true);
    expect(onEvents).toHaveBeenCalledTimes(1);
  });
});

describe("partial and bodyless response integrity", () => {
  it("does not rewrite partial HTML byte ranges", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response('<img src="/logo.png">', {
        status: 206,
        headers: {
          "content-type": "text/html",
          "content-range": "bytes 0-20/100",
          "content-length": "21",
        },
      }),
    );
    const res = await createEngine({ config: baseConfig }).fetch(
      new Request("https://vib.tools/tools/grouper", { headers: { range: "bytes=0-20" } }),
    );
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 0-20/100");
    expect(res.headers.get("content-length")).toBe("21");
    expect(await res.text()).toBe('<img src="/logo.png">');
  });

  it("does not synthesize a body for 304 with compressed representation metadata", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(null, {
        status: 304,
        headers: { "content-type": "text/html", "content-encoding": "gzip", etag: '"fixture"' },
      }),
    );
    const res = await createEngine({ config: baseConfig }).fetch(
      new Request("https://vib.tools/tools/grouper"),
    );
    expect(res.status).toBe(304);
    expect(res.body).toBeNull();
    expect(res.headers.get("etag")).toBe('"fixture"');
  });
});
