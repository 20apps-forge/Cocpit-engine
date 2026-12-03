import { describe, expect, it } from "vitest";
import { rewriteCss, rewriteCssInlineInHtml } from "./css";
import type { RewriteContext } from "./html";

const ctx: RewriteContext = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
};

function cssResponse(css: string, headers: Record<string, string> = {}): Response {
  return new Response(css, {
    status: 200,
    headers: { "content-type": "text/css; charset=utf-8", "content-length": "99", ...headers },
  });
}

describe("rewriteCss", () => {
  it("rewrites unquoted, double-quoted, and single-quoted root-relative url()", async () => {
    const res = await rewriteCss(
      cssResponse(
        "a{background:url(/img/a.png)}b{background:url(\"/img/b.png\")}c{background:url('/img/c.png')}",
      ),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain("url(/tools/grouper/img/a.png)");
    expect(body).toContain('url("/tools/grouper/img/b.png")');
    expect(body).toContain("url('/tools/grouper/img/c.png')");
  });

  it("leaves external, protocol-relative, data:, relative, and already-prefixed URLs untouched", async () => {
    const input = [
      "a{background:url(https://cdn.example.com/a.png)}",
      "b{background:url(//cdn.example.com/a.png)}",
      "c{background:url(data:image/svg+xml,<svg></svg>)}",
      "d{background:url(foo.png)}",
      "e{background:url(../foo.png)}",
      "f{background:url(/tools/grouper/img/a.png)}",
    ].join("\n");
    const res = await rewriteCss(cssResponse(input), ctx);
    expect(await res.text()).toBe(input);
  });

  it("rewrites @import string and @import url() forms", async () => {
    const res = await rewriteCss(
      cssResponse('@import "/reset.css";\n@import url("/theme.css");'),
      ctx,
    );
    const body = await res.text();
    expect(body).toContain('@import "/tools/grouper/reset.css";');
    expect(body).toContain('@import url("/tools/grouper/theme.css");');
  });

  it("rewrites multiple url() references in one declaration", async () => {
    const res = await rewriteCss(
      cssResponse("a{background:url(/a.png), url(/b.png);}"),
      ctx,
    );
    expect(await res.text()).toBe(
      "a{background:url(/tools/grouper/a.png), url(/tools/grouper/b.png);}",
    );
  });

  it("preserves cache-control, etag, last-modified and removes content-length", async () => {
    const res = await rewriteCss(
      cssResponse("a{background:url(/a.png)}", {
        "cache-control": "public, max-age=300",
        etag: '"abc"',
        "last-modified": "Wed, 21 Oct 2015 07:28:00 GMT",
      }),
      ctx,
    );
    expect(res.headers.get("cache-control")).toBe("public, max-age=300");
    expect(res.headers.get("etag")).toBe('"abc"');
    expect(res.headers.get("last-modified")).toBe("Wed, 21 Oct 2015 07:28:00 GMT");
    expect(res.headers.has("content-length")).toBe(false);
  });

  it("returns non-CSS and encoded responses untouched", async () => {
    const plain = new Response("body{}", { headers: { "content-type": "text/plain" } });
    expect(await rewriteCss(plain, ctx)).toBe(plain);

    const gz = cssResponse("a{background:url(/a.png)}", { "content-encoding": "gzip" });
    expect(await rewriteCss(gz, ctx)).toBe(gz);
  });
});

describe("rewriteCssInlineInHtml", () => {
  it("rewrites multiple <style> blocks and preserves CSS comments", () => {
    const html =
      "<html><head><style>/* url(/x.png) */ body{background:url(/bg.png)}</style></head><template><style>.k{src:url(/f.woff2)}</style></template></html>";
    const out = rewriteCssInlineInHtml(html, ctx);
    expect(out).toContain("/* url(/x.png) */");
    expect(out).toContain("url(/tools/grouper/bg.png)");
    expect(out).toContain("url(/tools/grouper/f.woff2)");
  });
});
