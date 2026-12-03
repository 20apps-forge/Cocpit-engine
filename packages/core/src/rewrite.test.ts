import { describe, expect, it } from "vitest";
import { type RewriteContext, rewriteHtml } from "./rewrite/html";

const ctx: RewriteContext = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
};

function htmlResponse(html: string, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "content-length": "999", ...headers },
  });
}

describe("rewriteHtml (Node cheerio path)", () => {
  it("injects canonical link when none exists", async () => {
    const res = await rewriteHtml(
      htmlResponse("<html><head><title>Hi</title></head></html>"),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('<link rel="canonical" href="https://vib.tools/tools/grouper">');
  });

  it("replaces existing canonical link", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><head><link rel="canonical" href="https://old.example/"></head></html>',
      ),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('href="https://vib.tools/tools/grouper"');
    expect(body).not.toContain("https://old.example/");
  });

  it("rewrites root-relative href to publicPrefix", async () => {
    const res = await rewriteHtml(
      htmlResponse('<html><head><link rel="stylesheet" href="/styles.css"></head></html>'),
      ctx,
    );
    expect(await res.text()).toContain('href="/tools/grouper/styles.css"');
  });

  it("does not rewrite absolute https URLs", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><head><link rel="stylesheet" href="https://cdn.com/x.css"></head></html>',
      ),
      ctx,
    );
    expect(await res.text()).toContain('href="https://cdn.com/x.css"');
  });

  it("does not rewrite protocol-relative URLs", async () => {
    const res = await rewriteHtml(
      htmlResponse('<html><head><link rel="stylesheet" href="//cdn.com/x.css"></head></html>'),
      ctx,
    );
    expect(await res.text()).toContain('href="//cdn.com/x.css"');
  });

  it("does not double-prefix already prefixed paths", async () => {
    const res = await rewriteHtml(
      htmlResponse(
        '<html><head><link rel="stylesheet" href="/tools/grouper/x.css"></head></html>',
      ),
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

  it("returns untouched response for non-HTML content-type", async () => {
    const orig = new Response('{"ok":true}', {
      status: 200,
      headers: { "content-type": "application/json", "content-length": "11" },
    });
    const res = await rewriteHtml(orig, ctx);
    expect(res).toBe(orig);
  });

  it("preserves status and headers except content-length", async () => {
    const res = await rewriteHtml(
      htmlResponse("<html><head></head></html>", 201, { "x-custom": "yes" }),
      ctx,
    );
    expect(res.status).toBe(201);
    expect(res.headers.get("x-custom")).toBe("yes");
    expect(res.headers.has("content-length")).toBe(false);
  });
});
