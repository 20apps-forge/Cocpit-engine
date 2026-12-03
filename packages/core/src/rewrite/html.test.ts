import { describe, expect, it } from "vitest";
import { type RewriteContext, rewriteHtml } from "./html";

const ctx: RewriteContext = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
  runtime: "node",
};

function htmlResponse(html: string, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "content-length": "999", ...headers },
  });
}

describe("rewriteHtml", () => {
  it("injects canonical link when none exists", async () => {
    const res = await rewriteHtml(htmlResponse("<html><head><title>Hi</title></head></html>"), ctx);
    expect(await res.text()).toContain(
      '<link rel="canonical" href="https://vib.tools/tools/grouper">',
    );
  });

  it("replaces existing canonical link", async () => {
    const res = await rewriteHtml(
      htmlResponse('<html><head><link rel="canonical" href="https://old.example/"></head></html>'),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('href="https://vib.tools/tools/grouper"');
    expect(body).not.toContain("https://old.example/");
  });

  it("rewrites root-relative stylesheet href to publicPrefix", async () => {
    const res = await rewriteHtml(
      htmlResponse('<html><head><link rel="stylesheet" href="/styles.css"></head></html>'),
      ctx,
    );
    expect(await res.text()).toContain('href="/tools/grouper/styles.css"');
  });

  it("does not rewrite absolute or protocol-relative URLs", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><head><link rel="stylesheet" href="https://cdn.com/x.css"><link rel="stylesheet" href="//cdn.com/y.css"></head></html>',
      ),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('href="https://cdn.com/x.css"');
    expect(body).toContain('href="//cdn.com/y.css"');
  });

  it("does not double-prefix already prefixed paths", async () => {
    const res = await rewriteHtml(
      htmlResponse('<html><head><link rel="stylesheet" href="/tools/grouper/x.css"></head></html>'),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('href="/tools/grouper/x.css"');
    expect(body).not.toContain("/tools/grouper/tools/grouper");
  });

  it("rewrites src on img and script", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><body><img src="/logo.png"><script src="/app.js"></script></body></html>',
      ),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('src="/tools/grouper/logo.png"');
    expect(body).toContain('src="/tools/grouper/app.js"');
  });

  it("rewrites srcset preserving descriptors and data URLs with commas", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><body><img srcset="/a.png 1x, /b.png 2x"><img srcset="data:image/svg+xml,<svg>,x 1x, /c.png 2x"></body></html>',
      ),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('srcset="/tools/grouper/a.png 1x, /tools/grouper/b.png 2x"');
    expect(body).toContain('srcset="data:image/svg+xml,<svg>,x 1x, /tools/grouper/c.png 2x"');
  });

  it("rewrites link rel=preload and rel=modulepreload but skips rel=alternate", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><head><link rel="preload" href="/font.woff2"><link rel="modulepreload" href="/app.js"><link rel="alternate" href="/rss"></head></html>',
      ),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('href="/tools/grouper/font.woff2"');
    expect(body).toContain('href="/tools/grouper/app.js"');
    expect(body).toContain('href="/rss"');
  });

  it("rewrites inline <style> url() on Node path", async () => {
    const res = await rewriteHtml(
      htmlResponse("<html><head><style>body{background:url(/bg.png)}</style></head></html>"),
      ctx,
    );
    expect(await res.text()).toContain("url(/tools/grouper/bg.png)");
  });

  it("returns untouched response for non-HTML or encoded responses", async () => {
    const jsonRes = new Response('{"ok":true}', {
      headers: { "content-type": "application/json", "content-length": "11" },
    });
    expect(await rewriteHtml(jsonRes, ctx)).toBe(jsonRes);

    const gzRes = htmlResponse("<html></html>", 200, { "content-encoding": "gzip" });
    expect(await rewriteHtml(gzRes, ctx)).toBe(gzRes);
  });

  it("preserves whitespace inside body and after the explicit html end tag", async () => {
    const input = "<html><head></head><body>Hi \n</body></html>\r\n ";
    const res = await rewriteHtml(htmlResponse(input), ctx);
    expect(await res.text()).toBe(
      '<html><head><link rel="canonical" href="https://vib.tools/tools/grouper"></head><body>Hi \n</body></html>\r\n ',
    );
  });

  it("preserves status and headers except content-length", async () => {
    const res = await rewriteHtml(
      htmlResponse("<html><head></head></html>", 201, {
        "x-custom": "yes",
        "cache-control": "max-age=60",
      }),
      ctx,
    );
    expect(res.status).toBe(201);
    expect(res.headers.get("x-custom")).toBe("yes");
    expect(res.headers.get("cache-control")).toBe("max-age=60");
    expect(res.headers.has("content-length")).toBe(false);
  });
});
