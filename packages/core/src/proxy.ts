import { type CircuitBreaker, noopCircuitBreaker } from "./circuit-breaker";
import { ProxyTimeoutError, ProxyUpstreamError } from "./errors";
import type { Logger } from "./middleware/logger";
import { type RetryPolicy, withRetries } from "./proxy/retry";
import { resolveRequestId, stampResponse } from "./request-id";

/**
 * Options for forwarding an incoming request to an upstream tool origin.
 */
export interface ProxyOptions {
  /** Request to forward. */
  request: Request;
  /** Absolute URL to forward to (already includes path + search). */
  targetUrl: URL;
  /** Optional headers to merge on top of the original. */
  extraHeaders?: Record<string, string>;
  /** Per-attempt timeout in ms. Default: `10000`. Set to `0` to disable. */
  timeoutMs?: number;
  /** Request id already resolved by the engine. */
  requestId?: string;
  /** Retry policy for GET/HEAD requests. Omit to disable retries (single attempt). */
  retry?: RetryPolicy;
  /** Circuit breaker. Omit to use {@link noopCircuitBreaker}. */
  circuitBreaker?: CircuitBreaker;
  /** Logger. Omit for silence. */
  logger?: Logger;
}

const HOP_BY_HOP_HEADERS = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
] as const;

const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * Forward a `Request` to `targetUrl` using global `fetch()`.
 * Applies per-attempt `AbortController` timeouts (default 10s), optional retries
 * for GET/HEAD requests, `X-Request-Id` propagation, and response stamping.
 * Never throws for upstream 5xx responses; throws {@link ProxyTimeoutError} on
 * timeout and {@link ProxyUpstreamError} on network errors.
 *
 * @param opts - Proxy request options.
 * @returns Upstream `Response` stamped with `X-Request-Id`.
 */
export async function proxyRequest(opts: ProxyOptions): Promise<Response> {
  const { request, targetUrl, extraHeaders } = opts;
  const requestId = opts.requestId ?? resolveRequestId(request);
  const timeoutMs = opts.timeoutMs === undefined ? DEFAULT_TIMEOUT_MS : opts.timeoutMs;
  const breaker = opts.circuitBreaker ?? noopCircuitBreaker;
  const targetStr = targetUrl.toString();

  const headers = new Headers(request.headers);
  for (const header of HOP_BY_HOP_HEADERS) {
    headers.delete(header);
  }

  const originalHost = request.headers.get("host");
  if (originalHost) {
    headers.set("x-forwarded-host", originalHost);
  }

  try {
    const requestUrl = new URL(request.url);
    headers.set("x-forwarded-proto", requestUrl.protocol.replace(/:$/, ""));
  } catch {
    // Ignore malformed request.url when computing x-forwarded-proto
  }

  headers.set("host", targetUrl.host);
  headers.set("x-request-id", requestId);

  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD" && request.body !== null;

  await breaker.acquire(targetStr);

  const attemptFetch = async (): Promise<Response> => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let timedOut = false;
    const onAbort = () => controller.abort(request.signal.reason);
    if (request.signal.aborted) {
      onAbort();
    } else {
      request.signal.addEventListener("abort", onAbort, { once: true });
    }

    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort(new ProxyTimeoutError(targetStr, requestId));
      }, timeoutMs);
    }

    const init: RequestInit = {
      method: request.method,
      headers,
      redirect: "manual",
      signal: controller.signal,
    };

    if (hasBody) {
      init.body = request.body;
      (init as RequestInit & { duplex?: string }).duplex = "half";
    }

    try {
      return await fetch(targetStr, init);
    } catch (err) {
      if (timedOut || err instanceof ProxyTimeoutError) {
        throw new ProxyTimeoutError(targetStr, requestId);
      }
      throw err;
    } finally {
      request.signal.removeEventListener("abort", onAbort);
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    }
  };

  const isIdempotent = request.method === "GET" || request.method === "HEAD";

  try {
    const response =
      opts.retry && isIdempotent
        ? await withRetries(attemptFetch, opts.retry, { signal: request.signal })
        : await attemptFetch();

    breaker.success(targetStr);
    return stampResponse(response, requestId);
  } catch (err) {
    breaker.failure(targetStr);
    opts.logger?.error("Proxy request failed", {
      requestId,
      code: err instanceof ProxyTimeoutError ? "PROXY_TIMEOUT" : "PROXY_UPSTREAM_ERROR",
    });
    if (err instanceof ProxyTimeoutError) {
      throw err;
    }
    throw new ProxyUpstreamError(targetStr, err, requestId);
  }
}
