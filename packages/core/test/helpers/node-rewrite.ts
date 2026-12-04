import { rewriteCss, rewriteHtml, rewriteSourcemapComment } from "../../src/index";

/**
 * Invoke the same rewriters as `cfRewrite` on Node.js
 * with `useNativeRewriter: false` and `runtime: "node"`.
 *
 * @param input - Fixture input payload and rewrite context.
 * @returns Rewritten body string and normalized headers map (excluding `content-length`).
 */
export async function nodeRewrite(input: {
  kind: "html" | "css" | "js";
  body: string;
  contentType: string;
  ctx: { publicPrefix: string; canonicalUrl: string };
}): Promise<{ body: string; headers: Record<string, string> }> {
  const res = new Response(input.body, { headers: { "content-type": input.contentType } });
  const fullCtx = {
    ...input.ctx,
    useNativeRewriter: false,
    runtime: "node" as const,
  };

  let out = res;
  if (input.kind === "html") {
    out = await rewriteHtml(res, fullCtx);
  } else if (input.kind === "css") {
    out = await rewriteCss(res, fullCtx);
    out = await rewriteSourcemapComment(out, fullCtx);
  } else if (input.kind === "js") {
    out = await rewriteSourcemapComment(res, fullCtx);
  }

  const body = await out.text();
  const headers: Record<string, string> = {};
  out.headers.forEach((value, key) => {
    if (key !== "content-length") headers[key] = value;
  });

  return { body, headers };
}
