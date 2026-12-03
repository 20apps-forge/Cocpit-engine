import { ProxyUpstreamError } from "./errors";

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

/**
 * Forward a `Request` to `targetUrl` using global `fetch()`.
 * Preserves method, body, headers (minus hop-by-hop), and manual redirect mode.
 * Wraps upstream fetch errors in {@link ProxyUpstreamError}.
 *
 * @param opts - Proxy request options.
 * @returns Upstream `Response`.
 */
export async function proxyRequest(opts: ProxyOptions): Promise<Response> {
  const { request, targetUrl, extraHeaders } = opts;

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

  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD" && request.body !== null) {
    init.body = request.body;
    (init as RequestInit & { duplex?: string }).duplex = "half";
  }

  try {
    return await fetch(targetUrl.toString(), init);
  } catch (err) {
    throw new ProxyUpstreamError(targetUrl.toString(), err);
  }
}
