import { rewriteAssetToken } from "./css";
import type { RewriteContext } from "./html";

const SOURCE_MAP_REGEX =
  /(\/\/[#@]\s*sourceMappingURL=|\/\*#\s*sourceMappingURL=)([^\s*]+)(\s*\*\/)?/g;

function isTextResponse(contentType: string): boolean {
  const ct = contentType.toLowerCase();
  return (
    ct.includes("text/css") ||
    ct.includes("application/javascript") ||
    ct.includes("text/javascript") ||
    ct.includes("text/plain")
  );
}

/**
 * Rewrite `sourceMappingURL` comments in CSS or JS responses.
 * Applies to `//# sourceMappingURL=<path>`, `//@ sourceMappingURL=<path>`, and
 * `/*# sourceMappingURL=<path> *\/`.
 * Only rewrites the last occurrence if multiple exist.
 *
 * Known limitation: regex matching may match inside JS string literals.
 *
 * @param response - Upstream `Response`.
 * @param ctx - Rewriting context.
 * @returns Rewritten `Response`, or original `Response` untouched if non-text or encoded.
 */
export async function rewriteSourcemapComment(
  response: Response,
  ctx: RewriteContext,
): Promise<Response> {
  const ct = response.headers.get("content-type") ?? "";
  if (!isTextResponse(ct) || response.body === null) {
    return response;
  }

  const enc = (response.headers.get("content-encoding") ?? "identity").toLowerCase();
  if (enc !== "identity" && enc !== "") {
    ctx.debug?.(`skip-sourcemap-rewrite: encoded body (${enc})`);
    return response;
  }

  const text = await response.text();
  const matches = Array.from(text.matchAll(SOURCE_MAP_REGEX));
  if (matches.length === 0) {
    return new Response(text, {
      status: response.status,
      statusText: response.statusText,
      headers: new Headers(response.headers),
    });
  }

  const last = matches[matches.length - 1];
  if (!last || last.index === undefined) {
    return new Response(text, {
      status: response.status,
      statusText: response.statusText,
      headers: new Headers(response.headers),
    });
  }

  const prefix = last[1] ?? "";
  const rawUrl = last[2] ?? "";
  const suffix = last[3] ?? "";
  const nextUrl = rewriteAssetToken(rawUrl, ctx.publicPrefix);

  if (nextUrl === rawUrl) {
    return new Response(text, {
      status: response.status,
      statusText: response.statusText,
      headers: new Headers(response.headers),
    });
  }

  const replacement = `${prefix}${nextUrl}${suffix}`;
  const updated =
    text.slice(0, last.index) + replacement + text.slice(last.index + last[0].length);

  const headers = new Headers(response.headers);
  headers.delete("content-length");

  return new Response(updated, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
