import { matchesPath } from "../utils/url";
import type { RewriteContext } from "./html";

/** Compatibility name for the existing CSS rewrite context. */
export type RewriteOptions = RewriteContext;

const SCHEME_REGEX = /^[a-z][a-z0-9+\-.]*:/i;

function normalizePrefix(prefix: string): string {
  return prefix.length > 1 ? prefix.replace(/\/+$/, "") : prefix;
}

/**
 * Apply the 7 Phase 06 URL rewriting rules to a CSS or HTML asset URL.
 */
export function rewriteAssetToken(value: string, publicPrefix: string): string {
  const trimmed = value.trim();
  if (
    trimmed === "" ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("//") ||
    SCHEME_REGEX.test(trimmed)
  ) {
    return value;
  }

  const normalized = normalizePrefix(publicPrefix);
  if (normalized === "/" || !trimmed.startsWith("/")) {
    return value;
  }

  if (matchesPath(trimmed, normalized)) {
    return value;
  }

  return value.replace(trimmed, `${normalized}${trimmed}`);
}

/**
 * Rewrite `url(...)` and `@import "..."` references in a CSS string.
 * CSS comments (`/* ... *\/`) are preserved untouched (known limitation: no comment parsing).
 * Uses regex + string scanning only (no CSS parser library).
 *
 * @param css - Raw CSS text.
 * @param ctx - Rewriting context.
 * @returns Rewritten CSS string.
 */
export function rewriteCssString(css: string, ctx: RewriteContext): string {
  const pattern =
    /(\/\*[\s\S]*?\*\/)|(url\(\s*(['"]?)([^)'"]+)\3\s*\))|(@import\s+(['"])([^'"]+)\6)/gi;

  return css.replace(
    pattern,
    (
      match,
      comment: string | undefined,
      urlFull: string | undefined,
      urlQuote: string | undefined,
      urlInner: string | undefined,
      importFull: string | undefined,
      importQuote: string | undefined,
      importInner: string | undefined,
    ) => {
      if (comment !== undefined) {
        return comment;
      }

      if (urlFull !== undefined && urlInner !== undefined) {
        const nextVal = rewriteAssetToken(urlInner, ctx.publicPrefix);
        if (nextVal === urlInner) {
          return urlFull;
        }
        const q = urlQuote ?? "";
        const prefixIdx = urlFull.indexOf(urlInner);
        if (prefixIdx === -1) {
          return `url(${q}${nextVal}${q})`;
        }
        return `${urlFull.slice(0, prefixIdx)}${nextVal}${urlFull.slice(prefixIdx + urlInner.length)}`;
      }

      if (importFull !== undefined && importInner !== undefined) {
        const nextVal = rewriteAssetToken(importInner, ctx.publicPrefix);
        if (nextVal === importInner) {
          return importFull;
        }
        const q = importQuote ?? '"';
        const idx = importFull.indexOf(`${q}${importInner}${q}`);
        if (idx === -1) {
          return importFull;
        }
        return `${importFull.slice(0, idx)}${q}${nextVal}${q}${importFull.slice(idx + importInner.length + 2)}`;
      }

      return match;
    },
  );
}

/**
 * Pre-pass helper for Cloudflare Workers: rewrite inline `<style>...</style>` blocks
 * inside a raw HTML string before streaming through `HTMLRewriter`.
 *
 * @param html - Raw HTML string.
 * @param ctx - Rewriting context.
 * @returns HTML string with inline `<style>` contents rewritten.
 */
export function rewriteCssInlineInHtml(html: string, ctx: RewriteContext): string {
  return html.replace(
    /(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi,
    (_match, open: string, css: string, close: string) => {
      return `${open}${rewriteCssString(css, ctx)}${close}`;
    },
  );
}

/**
 * Rewrite a `text/css` `Response`:
 * - `url(...)` -> prefix root-relative paths with `ctx.publicPrefix`
 * - `@import "..."` and `@import url(...)` -> same rule
 * - Preserves `cache-control`, `etag`, `last-modified`, `vary`, and status
 * - Removes `content-length`
 * - Skips encoded bodies (`content-encoding` other than `identity`)
 *
 * Returns the original `Response` untouched if content-type is not `text/css` or body is `null`.
 *
 * @param response - Upstream `Response`.
 * @param ctx - Rewriting context.
 * @returns Rewritten `Response`.
 */
export async function rewriteCss(response: Response, ctx: RewriteContext): Promise<Response> {
  const ct = (response.headers.get("content-type") ?? "").toLowerCase();
  if (!ct.includes("text/css") || response.body === null) {
    return response;
  }

  const enc = (response.headers.get("content-encoding") ?? "identity").toLowerCase();
  if (enc !== "identity" && enc !== "") {
    ctx.debug?.(`skip-css-rewrite: encoded body (${enc})`);
    return response;
  }

  const css = await response.text();
  const rewritten = rewriteCssString(css, ctx);
  const headers = new Headers(response.headers);
  headers.delete("content-length");

  return new Response(rewritten, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
