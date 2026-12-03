import type { RewriteContext } from "@cocpit/types";
import * as cheerio from "cheerio";

/**
 * Node/Bun adapter: cheerio-based HTML rewriting fallback.
 */
export function rewriteHtmlWithCheerio(html: string, context: RewriteContext): string {
  const { options } = context;
  const $ = cheerio.load(html);
  const base = options.assetBase?.replace(/\/$/, "");

  if (base) {
    $("script[src], link[href], img[src], a[href]").each((_, el) => {
      const $el = $(el);
      for (const attr of ["src", "href"]) {
        const value = $el.attr(attr);
        if (
          value &&
          (value.startsWith("/") || value.startsWith("http")) &&
          !value.startsWith(base)
        ) {
          $el.attr(attr, `${base}${value}`);
        }
      }
    });
  }

  if (options.injectHead?.length) {
    $("head").append(options.injectHead.join("\n"));
  }
  if (options.injectBody?.length) {
    $("body").append(options.injectBody.join("\n"));
  }
  if (options.stripSelectors?.length) {
    for (const sel of options.stripSelectors) {
      $(sel).remove();
    }
  }

  return $.html();
}
