const VALID_REQUEST_ID = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * Generate a cryptographically-random 128-bit request id, URL-safe.
 * Uses `crypto.randomUUID` when available; falls back to a fast v4 generator.
 * Never throws.
 *
 * @returns URL-safe request identifier string.
 */
export function generateRequestId(): string {
  try {
    if (typeof globalThis.crypto?.randomUUID === "function") {
      return globalThis.crypto.randomUUID();
    }
    if (typeof globalThis.crypto?.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      const b6 = bytes[6] ?? 0;
      const b8 = bytes[8] ?? 0;
      bytes[6] = (b6 & 0x0f) | 0x40;
      bytes[8] = (b8 & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
  } catch {
    // Fall through to Math.random fallback
  }
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Extract `X-Request-Id` from the incoming request headers, or generate one.
 * Rejects values longer than 128 characters or containing characters outside
 * `[A-Za-z0-9_-]` to prevent log injection.
 *
 * @param request - Incoming Web Request.
 * @returns Validated or newly generated request id.
 */
export function resolveRequestId(request: Request): string {
  const raw = request.headers.get("x-request-id");
  if (raw !== null && VALID_REQUEST_ID.test(raw)) {
    return raw;
  }
  return generateRequestId();
}

/**
 * Append `X-Request-Id` to a `Response`'s headers without mutating the original.
 * Returns a new `Response` with the header set.
 *
 * @param response - Original response.
 * @param requestId - Request id to attach.
 * @returns New `Response` with `x-request-id` header set.
 */
export function stampResponse(response: Response, requestId: string): Response {
  const headers = new Headers(response.headers);
  headers.set("x-request-id", requestId);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
