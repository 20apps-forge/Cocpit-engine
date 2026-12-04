import type { CocpitConfig, CocpitEvent } from "@cocpit/types";
import { Hono } from "hono";
import { type CircuitBreaker, noopCircuitBreaker } from "./circuit-breaker";
import { type CollectorOptions, createCollector } from "./collector";
import { resolveCookiePolicy, rewriteSetCookie } from "./cookies";
import { ProxyRetriesExhaustedError, ProxyTimeoutError, ProxyUpstreamError } from "./errors";
import { preserveSecurityHeaders, rewriteCspHeaders } from "./headers";
import { type Logger, noopLogger } from "./middleware/logger";
import { proxyRequest } from "./proxy";
import { decompressResponse } from "./proxy/decompress";
import { DEFAULT_RETRY, type RetryPolicy } from "./proxy/retry";
import { resolveRequestId, stampResponse } from "./request-id";
import { rewriteCss } from "./rewrite/css";
import { type RewriteContext, rewriteHtml } from "./rewrite/html";
import { rewriteSourcemapComment } from "./rewrite/sourcemap";
import { resolveRoute } from "./router";
import { joinUrl, matchesPath, stripPrefix } from "./utils/url";

/**
 * Options passed to {@link createEngine}.
 */
export interface EngineOptions {
  /** Config object, or a function returning one (for lazy-loading). */
  config: CocpitConfig | (() => CocpitConfig | Promise<CocpitConfig>);
  /** Optional logger. Default: {@link noopLogger}. */
  logger?: Logger;
  /** Per-attempt request timeout in ms. Default: `10000`. Set to `0` to disable. */
  timeoutMs?: number;
  /** Retry policy for GET/HEAD requests. Default: {@link DEFAULT_RETRY}. Set to `null` to disable. */
  retry?: RetryPolicy | null;
  /** Circuit breaker. Default: {@link noopCircuitBreaker}. */
  circuitBreaker?: CircuitBreaker;
  /** Runtime hint. Auto-detected if omitted. */
  runtime?: "cloudflare-worker" | "node" | "bun" | "deno";
  /** Optional callback to handle SDK events posted to `config.sdk.endpoint`. */
  onEvents?: (event: CocpitEvent) => void | Promise<void>;
  /** Optional existing collector security policies. Secrets stay server-side. */
  collector?: Omit<CollectorOptions, "onEvent">;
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

function getSetCookieHeaders(headers: Headers): string[] {
  const withGetSetCookie = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof withGetSetCookie.getSetCookie === "function") {
    return withGetSetCookie.getSetCookie();
  }
  const single = headers.get("set-cookie");
  return single !== null ? [single] : [];
}

function applyCookieAndSecurityPolicies(
  response: Response,
  route: CocpitConfig["routes"][number],
  mainDomain: string,
  logger: Logger,
): Response {
  try {
    const policy = resolveCookiePolicy(route.cookies, mainDomain);
    const setCookies = getSetCookieHeaders(response.headers);
    const nextHeaders = new Headers(response.headers);
    preserveSecurityHeaders(response.headers, nextHeaders);

    if (setCookies.length > 0) {
      nextHeaders.delete("set-cookie");
      for (const rawCookie of setCookies) {
        const rewritten = rewriteSetCookie(rawCookie, policy);
        if (
          policy.mode === "scoped-parent" &&
          rewritten === rawCookie &&
          /domain\s*=/i.test(rawCookie)
        ) {
          logger.info("cookie-rewrite: refused out-of-scope domain", {
            route: route.path,
            mode: policy.mode,
          });
        }
        nextHeaders.append("set-cookie", rewritten);
      }
    }

    let nextRes = new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: nextHeaders,
    });

    if (route.rewriteCsp === true) {
      nextRes = rewriteCspHeaders(nextRes, route.path);
    }

    return nextRes;
  } catch {
    logger.error("cookie-or-header-policy failed", {
      route: route.path,
      code: "POLICY_ERROR",
    });
    return response;
  }
}

function rewriteRedirectLocation(
  response: Response,
  route: CocpitConfig["routes"][number],
  targetUrl: URL,
  mainDomain: string,
): Response {
  const location = response.headers.get("location");
  if (!location || response.status < 300 || response.status >= 400) {
    return response;
  }

  try {
    const destination = new URL(location, targetUrl);
    const upstream = new URL(route.target);
    if (destination.origin !== upstream.origin) {
      return response;
    }
    const basePath = upstream.pathname.replace(/\/+$/, "") || "/";
    if (!matchesPath(destination.pathname, basePath)) {
      return response;
    }
    const forwardedPath = stripPrefix(destination.pathname, basePath);
    const prefix = route.path.replace(/\/+$/, "");
    if (route.stripPrefix === false && !matchesPath(forwardedPath, route.path)) {
      return response;
    }
    const publicUrl = new URL(mainDomain);
    publicUrl.pathname = route.stripPrefix === false ? forwardedPath : `${prefix}${forwardedPath}`;
    publicUrl.search = destination.search;
    publicUrl.hash = destination.hash;
    const headers = new Headers(response.headers);
    headers.set("location", publicUrl.toString());
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch {
    return response;
  }
}

/**
 * Dispatch response rewriters based on `Content-Type`.
 * Skips responses whose `Content-Encoding` is non-identity.
 *
 * @param response - Upstream `Response` (already decompressed if supported).
 * @param ctx - Rewriting context.
 * @param contentType - Response `Content-Type` header value.
 * @param logger - Optional logger.
 * @returns Rewritten `Response`, or original `Response` if skipped/binary.
 */
export async function applyRewriters(
  response: Response,
  ctx: RewriteContext,
  contentType: string,
  logger?: Logger,
): Promise<Response> {
  const enc = (response.headers.get("content-encoding") ?? "identity").trim().toLowerCase();
  const ct = contentType.toLowerCase();
  if (enc !== "" && enc !== "identity") {
    logger?.info("skip-rewrite: encoded body", { enc, ct });
    return response;
  }

  if (ct.includes("text/html")) {
    return rewriteHtml(response, ctx);
  }
  if (ct.includes("text/css")) {
    const cssRes = await rewriteCss(response, ctx);
    return rewriteSourcemapComment(cssRes, ctx);
  }
  if (ct.includes("javascript") || ct.includes("ecmascript")) {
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
  const timeoutMs = opts.timeoutMs === undefined ? 10_000 : opts.timeoutMs;
  const retry = opts.retry === null ? undefined : (opts.retry ?? DEFAULT_RETRY);
  const circuitBreaker = opts.circuitBreaker ?? noopCircuitBreaker;
  const collector = opts.onEvents
    ? createCollector({ ...opts.collector, onEvent: opts.onEvents })
    : null;

  app.onError((_err, c) => {
    const requestId = resolveRequestId(c.req.raw);
    logger.error("Engine error", {
      requestId,
      code: "INTERNAL",
    });
    return stampResponse(
      c.json({ error: "INTERNAL", message: "Internal error", requestId }, 500),
      requestId,
    );
  });

  app.all("*", async (c) => {
    const requestId = resolveRequestId(c.req.raw);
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
      const collectorRes = await collector.fetch(new Request(collectUrl, collectInit));
      return stampResponse(collectorRes, requestId);
    }

    const resolved = resolveRoute(url.pathname, config.routes);
    if (!resolved) {
      return stampResponse(
        c.json(
          {
            error: "ROUTE_NOT_FOUND",
            message: "No route matched",
            requestId,
            path: url.pathname,
          },
          404,
        ),
        requestId,
      );
    }

    const targetUrl = joinUrl(resolved.route.target, resolved.forwardedPath, url.search);

    let proxied: Response;
    try {
      proxied = await proxyRequest({
        request: c.req.raw,
        targetUrl,
        requestId,
        timeoutMs,
        ...(retry !== undefined ? { retry } : {}),
        circuitBreaker,
        logger,
      });
    } catch (err) {
      if (err instanceof ProxyTimeoutError) {
        return stampResponse(
          c.json({ error: "PROXY_TIMEOUT", message: "Upstream timed out", requestId }, 504),
          requestId,
        );
      }
      if (err instanceof ProxyRetriesExhaustedError) {
        return stampResponse(
          c.json(
            {
              error: "PROXY_RETRIES_EXHAUSTED",
              message: "Upstream retries exhausted",
              requestId,
              attempts: err.attempts,
            },
            503,
          ),
          requestId,
        );
      }
      if (err instanceof ProxyUpstreamError) {
        return stampResponse(
          c.json(
            { error: "PROXY_UPSTREAM_ERROR", message: "Upstream request failed", requestId },
            502,
          ),
          requestId,
        );
      }
      throw err;
    }

    const redirected = rewriteRedirectLocation(
      proxied,
      resolved.route,
      targetUrl,
      config.mainDomain,
    );
    const secured = applyCookieAndSecurityPolicies(
      redirected,
      resolved.route,
      config.mainDomain,
      logger,
    );

    // A partial or bodyless response is not a complete rewrite/decode input.
    // Preserve its representation metadata and byte offsets.
    if (secured.body === null || secured.status === 206 || secured.headers.has("content-range")) {
      return stampResponse(secured, requestId);
    }

    const { response: maybeDecoded } = await decompressResponse(secured, {
      maxBytes: 10 * 1024 * 1024,
    });

    if (resolved.route.rewriteHtml !== false && c.req.method === "GET") {
      const mainOrigin = config.mainDomain.replace(/\/+$/, "");
      const canonicalUrl = `${mainOrigin}${url.pathname}${url.search}`;
      const contentType = maybeDecoded.headers.get("content-type") ?? "";
      const rewritten = await applyRewriters(
        maybeDecoded,
        {
          publicPrefix: resolved.route.path,
          canonicalUrl,
          useNativeRewriter: runtime === "cloudflare-worker",
          runtime: runtime === "cloudflare-worker" ? "cloudflare-worker" : "node",
        },
        contentType,
        logger,
      );
      return stampResponse(rewritten, requestId);
    }

    return stampResponse(maybeDecoded, requestId);
  });

  return app;
}
