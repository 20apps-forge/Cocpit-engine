/**
 * Generate a UUID v4. Prefers `crypto.randomUUID` (modern browsers + Node 19+).
 * Falls back to a compact `Math.random` implementation for older environments.
 * Never throws.
 *
 * @returns RFC 4122 v4 UUID string.
 */
export function uuid(): string {
  try {
    const c = globalThis.crypto;
    if (c && typeof c.randomUUID === "function") {
      return c.randomUUID();
    }
  } catch {
    // Fall through to Math.random fallback
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
