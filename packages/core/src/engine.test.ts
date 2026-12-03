import { describe, expect, it, vi } from "vitest";
import { applyRewriters } from "./engine";
import * as cssMod from "./rewrite/css";
import * as htmlMod from "./rewrite/html";
import * as sourcemapMod from "./rewrite/sourcemap";

const ctx: htmlMod.RewriteContext = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
  useNativeRewriter: false,
  runtime: "node",
};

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
    const mapSpy = vi.spyOn(sourcemapMod, "rewriteSourcemapComment").mockImplementation(async (r) => {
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
