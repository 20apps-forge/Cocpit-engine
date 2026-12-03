import { describe, expect, it } from "vitest";
import type { RewriteContext } from "./html";
import { rewriteSourcemapComment } from "./sourcemap";

const ctx: RewriteContext = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
};

function jsResponse(body: string): Response {
  return new Response(body, {
    headers: { "content-type": "application/javascript; charset=utf-8", "content-length": "99" },
  });
}

describe("rewriteSourcemapComment", () => {
  it("rewrites root-relative JS //# sourceMappingURL", async () => {
    const res = await rewriteSourcemapComment(
      jsResponse("console.log(1);\n//# sourceMappingURL=/app.js.map"),
      ctx,
    );
    expect(await res.text()).toBe(
      "console.log(1);\n//# sourceMappingURL=/tools/grouper/app.js.map",
    );
    expect(res.headers.has("content-length")).toBe(false);
  });

  it("leaves relative and absolute sourcemap URLs untouched", async () => {
    const rel = await rewriteSourcemapComment(jsResponse("//# sourceMappingURL=app.js.map"), ctx);
    expect(await rel.text()).toBe("//# sourceMappingURL=app.js.map");

    const abs = await rewriteSourcemapComment(
      jsResponse("//# sourceMappingURL=https://cdn.example.com/x.map"),
      ctx,
    );
    expect(await abs.text()).toBe("//# sourceMappingURL=https://cdn.example.com/x.map");
  });

  it("rewrites CSS /*# sourceMappingURL=... */ and legacy //@ comments", async () => {
    const css = await rewriteSourcemapComment(
      new Response("body{}\n/*# sourceMappingURL=/app.css.map */", {
        headers: { "content-type": "text/css" },
      }),
      ctx,
    );
    expect(await css.text()).toBe("body{}\n/*# sourceMappingURL=/tools/grouper/app.css.map */");

    const legacy = await rewriteSourcemapComment(
      jsResponse("//@ sourceMappingURL=/legacy.map"),
      ctx,
    );
    expect(await legacy.text()).toBe("//@ sourceMappingURL=/tools/grouper/legacy.map");
  });

  it("leaves body unchanged when no sourcemap comment exists", async () => {
    const res = await rewriteSourcemapComment(jsResponse("const x = 1;"), ctx);
    expect(await res.text()).toBe("const x = 1;");
  });

  it("matches inside string literals (documented known limitation)", async () => {
    const res = await rewriteSourcemapComment(
      jsResponse('const s = "//# sourceMappingURL=/x.map";'),
      ctx,
    );
    expect(await res.text()).toBe('const s = "//# sourceMappingURL=/tools/grouper/x.map";');
  });
});
