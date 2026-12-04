import { rewriteAssetToken, rewriteCssString } from "./css";

// Defined only by the dedicated Worker build; generic Node output retains Cheerio.
declare const __COCPIT_WORKER_ONLY__: boolean;

/**
 * Context passed to {@link rewriteHtml}, {@link rewriteCss}, and {@link rewriteSourcemapComment}.
 */
export interface RewriteContext {
  /** Public path prefix on the main domain, e.g. `"/tools/grouper"`. */
  publicPrefix: string;
  /** Canonical URL to inject, e.g. `"https://vib.tools/tools/grouper"`. */
  canonicalUrl: string;
  /** True if running in a Cloudflare Worker (`HTMLRewriter` available). */
  useNativeRewriter: boolean;
  /** Runtime hint for logging. */
  runtime?: "cloudflare-worker" | "node" | "bun" | "deno";
  /** Optional debug logger. Never logs bodies, only counts/status. */
  debug?: (msg: string) => void;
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

const NON_LINK_ATTRS = ["src", "action", "poster"] as const;
const REWRITABLE_LINK_RELS = new Set(["stylesheet", "preload", "modulepreload"]);

function shouldRewriteLinkRel(relAttr: string | null | undefined): boolean {
  if (!relAttr) {
    return false;
  }
  const tokens = relAttr.toLowerCase().trim().split(/\s+/);
  return tokens.some((token) => REWRITABLE_LINK_RELS.has(token));
}

/**
 * Parse a `srcset` attribute splitting on commas outside `data:` URIs and parentheses.
 * Preserves width (`w`) and pixel density (`x`) descriptors verbatim.
 */
export function rewriteSrcsetValue(value: string, publicPrefix: string): string {
  const candidates: string[] = [];
  let current = "";
  let parenDepth = 0;
  let inDataUrl = false;

  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    if (ch === undefined) {
      continue;
    }

    const token = current.trimStart();
    if (token.startsWith("data:") && !/\s/.test(token) && !/\s/.test(ch)) {
      inDataUrl = true;
    } else if (/\s/.test(ch)) {
      inDataUrl = false;
    }

    if (ch === "(") {
      parenDepth += 1;
    } else if (ch === ")" && parenDepth > 0) {
      parenDepth -= 1;
    }

    if (ch === "," && parenDepth === 0 && !inDataUrl) {
      candidates.push(current);
      current = "";
    } else {
      current += ch;
    }
  }

  if (current !== "") {
    candidates.push(current);
  }

  return candidates
    .map((candidate) => {
      const trimmed = candidate.trim();
      if (!trimmed) {
        return trimmed;
      }
      const wsIdx = trimmed.search(/\s/);
      if (wsIdx === -1) {
        return rewriteAssetToken(trimmed, publicPrefix);
      }
      const urlPart = trimmed.slice(0, wsIdx);
      const descriptor = trimmed.slice(wsIdx);
      return `${rewriteAssetToken(urlPart, publicPrefix)}${descriptor}`;
    })
    .join(", ");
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

async function rewriteWithNative(response: Response, ctx: RewriteContext): Promise<Response> {
  const globalObj = globalThis as Record<string, unknown>;
  const Rewriter = globalObj.HTMLRewriter as CfHTMLRewriterConstructor;

  // Buffer only one inline style text node, never the whole HTML document.
  const maxStyleChars = 1024 * 1024;
  let styleText = "";
  let styleOverflow = false;

  let hasCanonical = false;
  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(ctx.canonicalUrl)}">`;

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
    .on("link[href]", {
      element(el) {
        try {
          if (!shouldRewriteLinkRel(el.getAttribute("rel"))) {
            return;
          }
          const val = el.getAttribute("href");
          if (val !== null) {
            const nextVal = rewriteAssetToken(val, ctx.publicPrefix);
            if (nextVal !== val) {
              el.setAttribute("href", nextVal);
            }
          }
        } catch {
          // Continue on per-element error
        }
      },
    })
    .on("a[href], area[href]", {
      element(el) {
        try {
          const val = el.getAttribute("href");
          if (val !== null) {
            const nextVal = rewriteAssetToken(val, ctx.publicPrefix);
            if (nextVal !== val) {
              el.setAttribute("href", nextVal);
            }
          }
        } catch {
          // Continue on per-element error
        }
      },
    })
    .on("[src], [srcset], [action], [poster]", {
      element(el) {
        try {
          for (const attr of NON_LINK_ATTRS) {
            const val = el.getAttribute(attr);
            if (val !== null) {
              const nextVal = rewriteAssetToken(val, ctx.publicPrefix);
              if (nextVal !== val) {
                el.setAttribute(attr, nextVal);
              }
            }
          }
          const srcset = el.getAttribute("srcset");
          if (srcset !== null) {
            const nextSrcset = rewriteSrcsetValue(srcset, ctx.publicPrefix);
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
        if (styleOverflow) {
          if (chunk.lastInTextNode) styleOverflow = false;
          return;
        }
        if (styleText.length + chunk.text.length > maxStyleChars) {
          chunk.replace(styleText + chunk.text, { html: true });
          styleText = "";
          styleOverflow = !chunk.lastInTextNode;
          return;
        }
        styleText += chunk.text;
        if (chunk.lastInTextNode) {
          chunk.replace(rewriteCssString(styleText, ctx), { html: true });
          styleText = "";
        } else {
          chunk.replace("", { html: true });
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
  // Parse5 moves whitespace after an explicit document end tag into <body>.
  // Preserve the original outside-document suffix, as the native Worker rewriter does.
  const suffix = html.match(/<\/html\s*>([\t\n\f\r ]+)$/i)?.[1] ?? "";
  const $ = cheerio.load(suffix ? html.slice(0, -suffix.length) : html);

  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(ctx.canonicalUrl)}">`;
  const existingCanonical = $('link[rel="canonical"]');
  if (existingCanonical.length > 0) {
    existingCanonical.first().attr("href", ctx.canonicalUrl);
  } else if ($("head").length > 0) {
    $("head").append(canonicalTag);
  } else {
    $.root().prepend(`<head>${canonicalTag}</head>`);
  }

  $("link[href]").each((_, el) => {
    try {
      const $el = $(el);
      if (!shouldRewriteLinkRel($el.attr("rel"))) {
        return;
      }
      const val = $el.attr("href");
      if (val !== undefined) {
        const nextVal = rewriteAssetToken(val, ctx.publicPrefix);
        if (nextVal !== val) {
          $el.attr("href", nextVal);
        }
      }
    } catch {
      // Continue on per-element error
    }
  });

  $("a[href], area[href]").each((_, el) => {
    try {
      const $el = $(el);
      const val = $el.attr("href");
      if (val !== undefined) {
        const nextVal = rewriteAssetToken(val, ctx.publicPrefix);
        if (nextVal !== val) {
          $el.attr("href", nextVal);
        }
      }
    } catch {
      // Continue on per-element error
    }
  });

  $("[src], [action], [poster]").each((_, el) => {
    try {
      const $el = $(el);
      for (const attr of NON_LINK_ATTRS) {
        const val = $el.attr(attr);
        if (val !== undefined) {
          const nextVal = rewriteAssetToken(val, ctx.publicPrefix);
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
        const nextVal = rewriteSrcsetValue(val, ctx.publicPrefix);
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
      const css = $el.text();
      if (css !== "") {
        $el.text(rewriteCssString(css, ctx));
      }
    } catch {
      // Continue on per-element error
    }
  });

  return new Response($.html() + suffix, {
    status: response.status,
    statusText: response.statusText,
    headers: cleanHeaders(response.headers),
  });
}

/**
 * Rewrite an HTML `Response`:
 * 1. Inject or replace `<link rel="canonical" href={canonicalUrl}>`.
 * 2. Rewrite root-relative `href` on `<link rel="stylesheet|preload|modulepreload">`, `<a>`, `<area>`,
 *    and `src`, `srcset`, `action`, `poster` attributes so they resolve under `publicPrefix`.
 * 3. Rewrite root-relative `url(...)` and `@import` references inside inline `<style>` blocks.
 * 4. Leave absolute/external URLs (`http://`, `https://`, `//`, `data:`, `blob:`, `mailto:`) untouched.
 *
 * Returns the original `Response` untouched if content-type is not `text/html`, body is `null`,
 * or `content-encoding` is non-identity.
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

  const enc = (response.headers.get("content-encoding") ?? "identity").toLowerCase();
  if (enc !== "identity" && enc !== "") {
    ctx.debug?.(`skip-html-rewrite: encoded body (${enc})`);
    return response;
  }

  const globalObj = globalThis as Record<string, unknown>;
  if (ctx.useNativeRewriter && typeof globalObj.HTMLRewriter !== "undefined") {
    return rewriteWithNative(response, ctx);
  }

  if (typeof __COCPIT_WORKER_ONLY__ !== "undefined" && __COCPIT_WORKER_ONLY__) {
    throw new Error("Native HTMLRewriter is required by the Worker build");
  }
  return rewriteWithCheerio(response, ctx);
}
