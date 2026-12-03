import type { CocpitConfig, CocpitEvent } from "@cocpit/types";
import { Hono } from "hono";
import { createCollector } from "./collector";
import { type Logger, noopLogger } from "./middleware/logger";
import { proxyRequest } from "./proxy";
import { rewriteCss } from "./rewrite/css";
import { type RewriteContext, rewriteHtml } from "./rewrite/html";
import { rewriteSourcemapComment } from "./rewrite/sourcemap";
import { resolveRoute } from "./router";
import { joinUrl } from "./utils/url";

/**
 * Options passed to {@link createEngine}.
 */
export interface EngineOptions {
  /** Config object, or a function returning one (for lazy-loading). */
  config: CocpitConfig | (() => CocpitConfig | Promise<CocpitConfig>);
  /** Optional logger. Default: {@link noopLogger}. */
  logger?: Logger;
  /** Optional request-level timeout in ms. Default: none. */
  timeoutMs?: number;
  /** Runtime hint. Auto-detected if omitted. */
  runtime?: "cloudflare-worker" | "node" | "bun" | "deno";
  /** Optional callback to handle SDK events posted to `config.sdk.endpoint`. */
  onEvents?: (event: CocpitEvent) => void | Promise<void>;
}

function detectRuntime(): "cloudflare-worker" | "node" | "bun" | "deno" {
  const g = globalThis as Record<string, unknown>;
  if (typeof g.WebSocketPair !== "undefined") {
    return "cloudflare-worker";
  }
  if (typeof g.Bun !== "undefined") {
    return "bun";
  }
  if (typeof g.Deno !== "undefined") {
    return "deno";
  }
  return "node";
}

/**
 * Pure dispatch helper applying the appropriate rewriter chain based on `Content-Type`.
 * Skips rewriting when `content-encoding` is present and not `identity`.
 *
 * @param response - Proxied upstream `Response`.
 * @param ctx - Rewriting context.
 * @param contentType - Normalized lowercase `content-type` header value.
 * @param logger - Optional logger for encoded-body skip notices.
 * @returns Rewritten or untouched `Response`.
 */
export async function applyRewriters(
  response: Response,
  ctx: RewriteContext,
  contentType: string,
  logger?: Logger,
): Promise<Response> {
  const ct = contentType.toLowerCase();
  const enc = (response.headers.get("content-encoding") ?? "identity").toLowerCase();

  if (enc !== "identity" && enc !== "") {
    logger?.info("skip-rewrite: encoded body", { enc, ct });
    return response;
  }

  if (ct.startsWith("text/html")) {
    return rewriteHtml(response, ctx);
  }
  if (ct.startsWith("text/css")) {
    const cssRewritten = await rewriteCss(response, ctx);
    return rewriteSourcemapComment(cssRewritten, ctx);
  }
  if (ct.startsWith("application/javascript") || ct.startsWith("text/javascript")) {
    return rewriteSourcemapComment(response, ctx);
  }

  return response;
}

/**
 * Create a Cocpit engine as a Hono app.
 * The returned app exposes `.fetch(request)` — usable directly in Cloudflare Workers.
 * For Node.js, use `serveNode()` from `@cocpit/core/node`.
 *
 * @param opts - Engine configuration and runtime options.
 * @returns Configured Hono application instance.
 */
export function createEngine(opts: EngineOptions): Hono {
  const app = new Hono();
  const logger = opts.logger ?? noopLogger;
  const runtime = opts.runtime ?? detectRuntime();
  const collector = opts.onEvents ? createCollector({ onEvent: opts.onEvents }) : null;

  app.onError((err, c) => {
    logger.error("Engine error", {
      path: new URL(c.req.url).pathname,
      message: err.message,
    });
    return c.json({ error: "INTERNAL", message: err.message }, 500);
  });

  app.all("*", async (c) => {
    const config = typeof opts.config === "function" ? await opts.config() : opts.config;
    const url = new URL(c.req.url);

    if (collector && config.sdk?.endpoint && url.pathname === config.sdk.endpoint) {
      const collectUrl = new URL("/", url.origin);
      const collectInit: RequestInit = {
        method: c.req.method,
        headers: c.req.raw.headers,
      };
      if (c.req.method !== "GET" && c.req.method !== "HEAD" && c.req.raw.body !== null) {
        collectInit.body = c.req.raw.body;
        (collectInit as RequestInit & { duplex?: string }).duplex = "half";
      }
      return collector.fetch(new Request(collectUrl, collectInit));
    }

    const resolved = resolveRoute(url.pathname, config.routes);
    if (!resolved) {
      return c.json({ error: "ROUTE_NOT_FOUND", path: url.pathname }, 404);
    }

    const targetUrl = joinUrl(resolved.route.target, resolved.forwardedPath, url.search);
    const proxied = await proxyRequest({ request: c.req.raw, targetUrl });

    if (c.req.method !== "GET" || resolved.route.rewriteHtml === false) {
      return proxied;
    }

    const mainOrigin = config.mainDomain.replace(/\/+$/, "");
    const canonicalUrl =
      url.pathname === resolved.route.path
        ? `${mainOrigin}${resolved.route.path}`
        : `${mainOrigin}${url.pathname}`;

    const ctx: RewriteContext = {
      publicPrefix: resolved.route.path,
      canonicalUrl,
      useNativeRewriter: runtime === "cloudflare-worker",
      runtime,
    };

    const ct = (proxied.headers.get("content-type") ?? "").toLowerCase();
    return applyRewriters(proxied, ctx, ct, logger);
  });

  return app;
}
