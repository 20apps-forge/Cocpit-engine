import type { CocpitMiddlewareConfig } from "@cocpit/types";

/**
 * Build a CORS Response for preflight (OPTIONS) requests, or null.
 */
export function handleCorsPreflight(
  request: Request,
  cors: NonNullable<CocpitMiddlewareConfig["cors"]>,
): Response | null {
  if (request.method !== "OPTIONS") return null;

  const opts = cors === true ? {} : cors;
  const headers = new Headers();
  headers.set(
    "access-control-allow-origin",
    Array.isArray(opts.origin) ? (opts.origin[0] ?? "*") : (opts.origin ?? "*"),
  );
  headers.set(
    "access-control-allow-methods",
    (opts.methods ?? ["GET", "POST", "PUT", "DELETE", "OPTIONS"]).join(", "),
  );
  headers.set(
    "access-control-allow-headers",
    (opts.headers ?? ["content-type", "authorization"]).join(", "),
  );
  if (opts.credentials) headers.set("access-control-allow-credentials", "true");
  if (opts.maxAge) headers.set("access-control-max-age", String(opts.maxAge));

  return new Response(null, { status: 204, headers });
}

/**
 * Apply CORS headers to a response.
 */
export function applyCorsHeaders(
  response: Response,
  cors: NonNullable<CocpitMiddlewareConfig["cors"]>,
  request: Request,
): Response {
  const opts = cors === true ? {} : cors;
  const headers = new Headers(response.headers);
  const origin = request.headers.get("origin");

  if (opts.origin === true || opts.origin === undefined) {
    headers.set("access-control-allow-origin", origin ?? "*");
  } else if (Array.isArray(opts.origin)) {
    if (origin && opts.origin.includes(origin)) {
      headers.set("access-control-allow-origin", origin);
    }
  } else if (origin === opts.origin || opts.origin === "*") {
    headers.set("access-control-allow-origin", opts.origin);
  }

  if (opts.credentials) headers.set("access-control-allow-credentials", "true");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
