/**
 * Content encodings recognized by the decompression helper.
 */
export type SupportedEncoding = "identity" | "gzip" | "deflate" | "br";

const decodeCapabilityCache = new Map<string, boolean>();

/**
 * Return the encoding name from a `Content-Encoding` header, normalized.
 * Falls back to `"identity"` if absent or empty. Returns the raw lowercased
 * value if unrecognized so callers can decide to skip.
 *
 * @param header - Raw `Content-Encoding` header value.
 * @returns Normalized lowercase encoding name.
 */
export function normalizeEncoding(header: string | null | undefined): string {
  if (!header) {
    return "identity";
  }
  const trimmed = header.trim().toLowerCase();
  return trimmed === "" ? "identity" : trimmed;
}

/**
 * Return `true` if this runtime can decode `encoding` via `DecompressionStream`.
 * Results are cached per encoding.
 *
 * @param encoding - Normalized encoding name.
 * @returns Whether `DecompressionStream` supports `encoding`.
 */
export function canDecode(encoding: string): boolean {
  if (encoding === "identity") {
    return true;
  }
  const cached = decodeCapabilityCache.get(encoding);
  if (cached !== undefined) {
    return cached;
  }
  let supported = false;
  try {
    if (typeof DecompressionStream !== "undefined") {
      new DecompressionStream(encoding as CompressionFormat);
      supported = true;
    }
  } catch {
    supported = false;
  }
  decodeCapabilityCache.set(encoding, supported);
  return supported;
}

/**
 * Decode a `Response` body when `Content-Encoding` is supported and the body fits
 * within `maxBytes` (default 10 MB). Returns the original `Response` untouched
 * if any precondition fails or if decompression errors at runtime.
 *
 * @param response - Upstream `Response`.
 * @param opts - Optional `maxBytes` cap (default `10 * 1024 * 1024`). Pass `0` to skip.
 * @returns Object containing the resulting `Response`, `decoded` flag, and `encoding`.
 */
export async function decompressResponse(
  response: Response,
  opts?: { maxBytes?: number },
): Promise<{ response: Response; decoded: boolean; encoding: string }> {
  const maxBytes = opts?.maxBytes ?? 10 * 1024 * 1024;
  const encoding = normalizeEncoding(response.headers.get("content-encoding"));

  if (encoding === "identity" || response.body === null || maxBytes <= 0 || !canDecode(encoding)) {
    return { response, decoded: false, encoding };
  }

  const contentLength = response.headers.get("content-length");
  if (contentLength !== null) {
    const declared = Number(contentLength);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return { response, decoded: false, encoding };
    }
  }

  try {
    const cloned = response.clone();
    if (cloned.body === null) {
      return { response, decoded: false, encoding };
    }

    const decompressedStream = cloned.body.pipeThrough(
      new DecompressionStream(encoding as CompressionFormat),
    );
    const reader = decompressedStream.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        // A cloned stream is teed: awaiting cancellation can wait for the untouched branch.
        void reader.cancel().catch(() => {});
        return { response, decoded: false, encoding };
      }
      chunks.push(value);
    }

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    const headers = new Headers(response.headers);
    headers.delete("content-encoding");
    headers.delete("content-length");

    const decodedResponse = new Response(merged, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
    return { response: decodedResponse, decoded: true, encoding };
  } catch {
    return { response, decoded: false, encoding };
  }
}
