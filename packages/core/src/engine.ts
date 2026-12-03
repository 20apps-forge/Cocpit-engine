import type { CocpitConfig, CocpitEvent } from "@cocpit/types";
import { Hono } from "hono";
import { createCollector } from "./collector";
import { type Logger, noopLogger } from "./middleware/logger";
import { proxyRequest } from "./proxy";
import { rewriteHtml } from "./rewrite/html";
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
    const response = await proxyRequest({ request: c.req.raw, targetUrl });

    const contentType = response.headers.get("content-type") ?? "";
    const isHtml = contentType.toLowerCase().includes("text/html");

    if (resolved.route.rewriteHtml !== false && isHtml && c.req.method === "GET") {
      const mainOrigin = config.mainDomain.replace(/\/+$/, "");
      const canonicalUrl = `${mainOrigin}${url.pathname}${url.search}`;
      return rewriteHtml(response, {
        publicPrefix: resolved.route.path,
        canonicalUrl,
        useNativeRewriter: runtime === "cloudflare-worker",
      });
    }

    return response;
  });

  return app;
}
