import { rewriteCss, rewriteHtml, rewriteSourcemapComment } from "../../dist/index.worker.js";

export default {
  async fetch(request) {
    const { kind, body, contentType, ctx, streaming } = await request.json();
    let offset = 0;
    let sourceChunks = 0;
    const source = streaming
      ? new ReadableStream({
          pull(controller) {
            if (offset >= body.length) {
              controller.close();
              return;
            }
            const chunk = body.slice(offset, offset + 4096);
            offset += chunk.length;
            sourceChunks += 1;
            controller.enqueue(new TextEncoder().encode(chunk));
          },
        })
      : body;
    const res = new Response(source, { headers: { "content-type": contentType } });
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

    let outBody;
    let beforeFirstOutput = 0;
    if (streaming) {
      const reader = out.body.getReader();
      const decoder = new TextDecoder();
      const first = await reader.read();
      beforeFirstOutput = sourceChunks;
      outBody = first.done ? "" : decoder.decode(first.value, { stream: true });
      for (;;) {
        const next = await reader.read();
        if (next.done) break;
        outBody += decoder.decode(next.value, { stream: true });
      }
      outBody += decoder.decode();
    } else {
      outBody = await out.text();
    }
    const headers = {};
    out.headers.forEach((value, key) => {
      if (key !== "content-length") headers[key] = value;
    });

    return new Response(outBody, {
      status: out.status,
      headers: {
        "content-type": out.headers.get("content-type") ?? contentType,
        "x-rewritten-headers": JSON.stringify(headers),
        ...(streaming
          ? {
              "x-source-before-first-output": String(beforeFirstOutput),
              "x-source-total-chunks": String(sourceChunks),
            }
          : {}),
      },
    });
  },
};
