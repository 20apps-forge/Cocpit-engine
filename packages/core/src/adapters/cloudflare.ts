import type { RewriteContext } from "@cocpit/types";
import { HTMLRewriter } from "./cloudflare-runtime";

/**
 * Cloudflare adapter: uses the native HTMLRewriter API for streaming
 * HTML rewriting on Workers.
 */
export class CloudflareHtmlRewriter {
  constructor(private context: RewriteContext) {}

  /**
   * Rewrite a Response body using HTMLRewriter element handlers.
   */
  rewrite(response: Response): Response {
    const { options, route } = this.context;
    if (!options.assetBase && !options.injectHead?.length && !options.injectBody?.length) {
      return response;
    }

    const base = options.assetBase?.replace(/\/$/, "");

    class AttrRewriter {
      element(element: Element) {
        const attrs = ["src", "href"];
        for (const attr of attrs) {
          const value = element.getAttribute(attr);
          if (
            value &&
            base &&
            !value.startsWith(base) &&
            (value.startsWith("/") || value.startsWith("http"))
          ) {
            element.setAttribute(attr, `${base}${value}`);
          }
        }
      }
    }

    let rewriter = new HTMLRewriter().on("script[src], link[href], img[src]", new AttrRewriter());

    if (options.injectHead?.length) {
      const tags = options.injectHead.join("");
      rewriter = rewriter.on("head", {
        element(el) {
          el.append(tags, { html: true });
        },
      });
    }

    if (options.injectBody?.length) {
      const tags = options.injectBody.join("");
      rewriter = rewriter.on("body", {
        element(el) {
          el.append(tags, { html: true });
        },
      });
    }

    return rewriter.transform(response);
  }
}
