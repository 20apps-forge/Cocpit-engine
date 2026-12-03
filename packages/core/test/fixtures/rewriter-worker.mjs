import { rewriteCss, rewriteHtml, rewriteSourcemapComment } from "../../dist/index.worker.js";

export default {
  async fetch(request) {
    const { kind, body, contentType, ctx } = await request.json();
    const res = new Response(body, { headers: { "content-type": contentType } });
    const fullCtx = {
      ...ctx,
      useNativeRewriter: true,
      runtime: "cloudflare-worker",
    };

    let out = res;
    if (kind === "html") {
      out = await rewriteHtml(res, fullCtx);
    } else if (kind === "css") {
      out = await rewriteCss(res, fullCtx);
      out = await rewriteSourcemapComment(out, fullCtx);
    } else if (kind === "js") {
      out = await rewriteSourcemapComment(res, fullCtx);
    }

    const outBody = await out.text();
    const headers = {};
    out.headers.forEach((value, key) => {
      if (key !== "content-length") headers[key] = value;
    });

    return new Response(outBody, {
      status: out.status,
      headers: {
        "content-type": out.headers.get("content-type") ?? contentType,
        "x-rewritten-headers": JSON.stringify(headers),
      },
    });
  },
};
