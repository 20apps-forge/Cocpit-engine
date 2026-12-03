import { matchesPath } from "../utils/url";

/**
 * Context passed to {@link rewriteHtml}.
 */
export interface RewriteContext {
  /** Public path prefix on the main domain, e.g. `"/tools/grouper"`. */
  publicPrefix: string;
  /** Canonical URL to inject, e.g. `"https://vib.tools/tools/grouper"`. */
  canonicalUrl: string;
  /** True if running in a Cloudflare Worker (`HTMLRewriter` available). */
  useNativeRewriter: boolean;
}

interface CfEndTag {
  before(content: string, options?: { html?: boolean }): void;
}

interface CfElement {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  append(content: string, options?: { html?: boolean }): void;
  onEndTag(handler: (endTag: CfEndTag) => void): void;
}

interface CfTextChunk {
  text: string;
  lastInTextNode: boolean;
  replace(content: string, options?: { html?: boolean }): void;
}

interface CfHTMLRewriterInstance {
  on(
    selector: string,
    handlers: {
      element?: (el: CfElement) => void;
      text?: (chunk: CfTextChunk) => void;
    },
  ): CfHTMLRewriterInstance;
  transform(response: Response): Response;
}

type CfHTMLRewriterConstructor = new () => CfHTMLRewriterInstance;

const REWRITABLE_ATTRS = ["href", "src", "action", "poster"] as const;

function normalizePrefix(prefix: string): string {
  return prefix.length > 1 ? prefix.replace(/\/+$/, "") : prefix;
}

function shouldSkipUrl(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed === "" ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("#")
  );
}

function rewriteAssetUrl(value: string, publicPrefix: string): string {
  if (shouldSkipUrl(value)) {
    return value;
  }
  const normalized = normalizePrefix(publicPrefix);
  if (normalized === "/" || !value.startsWith("/")) {
    return value;
  }
  if (matchesPath(value, normalized)) {
    return value;
  }
  return `${normalized}${value}`;
}

function rewriteSrcset(value: string, publicPrefix: string): string {
  return value
    .split(",")
    .map((candidate) => {
      const trimmed = candidate.trim();
      if (!trimmed) {
        return trimmed;
      }
      const parts = trimmed.split(/\s+/);
      const urlPart = parts[0];
      if (!urlPart) {
        return trimmed;
      }
      const rewritten = rewriteAssetUrl(urlPart, publicPrefix);
      return [rewritten, ...parts.slice(1)].join(" ");
    })
    .join(", ");
}

function rewriteInlineCss(css: string, publicPrefix: string): string {
  const normalized = normalizePrefix(publicPrefix);
  if (normalized === "/") {
    return css;
  }
  return css.replace(
    /url\(\s*(['"]?)(\/[^'")]+)\1\s*\)/g,
    (match, quote: string, path: string) => {
      if (path.startsWith("//") || matchesPath(path, normalized)) {
        return match;
      }
      return `url(${quote}${normalized}${path}${quote})`;
    },
  );
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function cleanHeaders(headers: Headers): Headers {
  const next = new Headers(headers);
  next.delete("content-length");
  return next;
}

function rewriteWithNative(response: Response, ctx: RewriteContext): Response {
  const globalObj = globalThis as Record<string, unknown>;
  const Rewriter = globalObj.HTMLRewriter as CfHTMLRewriterConstructor;

  let hasCanonical = false;
  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(ctx.canonicalUrl)}">`;

  let styleBuffer = "";

  const rewriter = new Rewriter()
    .on('link[rel="canonical"]', {
      element(el) {
        try {
          hasCanonical = true;
          el.setAttribute("href", ctx.canonicalUrl);
        } catch {
          // Continue on per-element error
        }
      },
    })
    .on("head", {
      element(el) {
        try {
          el.onEndTag((endTag) => {
            if (!hasCanonical) {
              endTag.before(canonicalTag, { html: true });
            }
          });
        } catch {
          // Continue on per-element error
        }
      },
    })
    .on("[href], [src], [srcset], [action], [poster]", {
      element(el) {
        try {
          for (const attr of REWRITABLE_ATTRS) {
            const val = el.getAttribute(attr);
            if (val !== null) {
              const nextVal = rewriteAssetUrl(val, ctx.publicPrefix);
              if (nextVal !== val) {
                el.setAttribute(attr, nextVal);
              }
            }
          }
          const srcset = el.getAttribute("srcset");
          if (srcset !== null) {
            const nextSrcset = rewriteSrcset(srcset, ctx.publicPrefix);
            if (nextSrcset !== srcset) {
              el.setAttribute("srcset", nextSrcset);
            }
          }
        } catch {
          // Continue on per-element error
        }
      },
    })
    .on("style", {
      text(chunk) {
        styleBuffer += chunk.text;
        if (chunk.lastInTextNode) {
          const rewritten = rewriteInlineCss(styleBuffer, ctx.publicPrefix);
          styleBuffer = "";
          chunk.replace(rewritten, { html: false });
        } else {
          chunk.replace("", { html: false });
        }
      },
    });

  const cleanRes = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: cleanHeaders(response.headers),
  });

  return rewriter.transform(cleanRes);
}

async function rewriteWithCheerio(response: Response, ctx: RewriteContext): Promise<Response> {
  const cheerio = await import("cheerio");
  const html = await response.text();
  const $ = cheerio.load(html);

  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(ctx.canonicalUrl)}">`;
  const existingCanonical = $('link[rel="canonical"]');
  if (existingCanonical.length > 0) {
    existingCanonical.first().attr("href", ctx.canonicalUrl);
  } else if ($("head").length > 0) {
    $("head").append(canonicalTag);
  } else {
    $.root().prepend(`<head>${canonicalTag}</head>`);
  }

  $("[href], [src], [action], [poster]").each((_, el) => {
    try {
      const $el = $(el);
      for (const attr of REWRITABLE_ATTRS) {
        const val = $el.attr(attr);
        if (val !== undefined) {
          const nextVal = rewriteAssetUrl(val, ctx.publicPrefix);
          if (nextVal !== val) {
            $el.attr(attr, nextVal);
          }
        }
      }
    } catch {
      // Continue on per-element error
    }
  });

  $("[srcset]").each((_, el) => {
    try {
      const $el = $(el);
      const val = $el.attr("srcset");
      if (val !== undefined) {
        const nextVal = rewriteSrcset(val, ctx.publicPrefix);
        if (nextVal !== val) {
          $el.attr("srcset", nextVal);
        }
      }
    } catch {
      // Continue on per-element error
    }
  });

  $("style").each((_, el) => {
    try {
      const $el = $(el);
      const css = $el.html();
      if (css !== null && css !== "") {
        $el.html(rewriteInlineCss(css, ctx.publicPrefix));
      }
    } catch {
      // Continue on per-element error
    }
  });

  return new Response($.html(), {
    status: response.status,
    statusText: response.statusText,
    headers: cleanHeaders(response.headers),
  });
}

/**
 * Rewrite an HTML `Response`:
 * 1. Inject or replace `<link rel="canonical" href={canonicalUrl}>`.
 * 2. Rewrite root-relative `href`, `src`, `srcset`, `action`, and `poster` attributes
 *    so they resolve under `publicPrefix`.
 * 3. Rewrite root-relative `url(...)` references inside inline `<style>` blocks.
 * 4. Leave absolute/external URLs (`http://`, `https://`, `//`, `data:`, `blob:`, `mailto:`) untouched.
 *
 * Returns the original `Response` untouched if content-type is not `text/html` or body is `null`.
 *
 * @param response - Upstream `Response`.
 * @param ctx - Rewriting context.
 * @returns Rewritten `Response` with updated headers (`content-length` removed).
 */
export async function rewriteHtml(response: Response, ctx: RewriteContext): Promise<Response> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("text/html") || response.body === null) {
    return response;
  }

  const globalObj = globalThis as Record<string, unknown>;
  if (ctx.useNativeRewriter && typeof globalObj.HTMLRewriter !== "undefined") {
    return rewriteWithNative(response, ctx);
  }

  return rewriteWithCheerio(response, ctx);
}
