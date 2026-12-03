/**
 * Configuration for HMAC-SHA256 signing and verification on the collector endpoint.
 */
export interface HmacConfig {
  /** Key identifier. Multiple keys may be configured for rotation. */
  keyId: string;
  /** Secret. Hex (`0x`), base64 (`base64:`), base64url (`base64url:`), or UTF-8 string. */
  secret: string;
  /** Max age of a signed payload in seconds. Default: `300`. */
  maxAgeSec?: number;
}

const MAX_FUTURE_SKEW_SEC = 60;

/**
 * Parse a hex (`0x`), base64 (`base64:`), base64url (`base64url:`), or UTF-8 secret into bytes.
 *
 * @param secret - Encoded or raw UTF-8 secret string.
 * @returns Secret bytes.
 */
export function decodeSecret(secret: string): Uint8Array {
  if (secret.startsWith("0x")) {
    const hex = secret.slice(2);
    const bytes = new Uint8Array(Math.floor(hex.length / 2));
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }

  if (secret.startsWith("base64:")) {
    const b64 = secret.slice(7);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  if (secret.startsWith("base64url:")) {
    const raw = secret.slice(10).replace(/-/g, "+").replace(/_/g, "/");
    const pad = raw.length % 4 === 0 ? "" : "=".repeat(4 - (raw.length % 4));
    const bin = atob(`${raw}${pad}`);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  return new TextEncoder().encode(secret);
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) {
    bin += String.fromCharCode(b);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/**
 * Constant-time byte array comparison.
 *
 * @param a - First byte array.
 * @param b - Second byte array.
 * @returns `true` if identical in length and content.
 */
export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

async function computePayload(keyId: string, timestamp: number, body: string): Promise<string> {
  const bodyBytes = new TextEncoder().encode(body);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bodyBytes);
  const bodyHash = toBase64Url(new Uint8Array(digest));
  return `v1|${keyId}|${timestamp}|${bodyHash}`;
}

/**
 * Sign a payload with HMAC-SHA256 using Web Crypto (`crypto.subtle`).
 * Duplicated in `packages/sdk/src/hmac.ts` to keep `@cocpit/sdk` dependency-free.
 *
 * @param input - Config, raw UTF-8 body, and Unix timestamp in seconds.
 * @returns Lowercase hex signature, timestamp, and keyId.
 */
export async function signHmac(input: {
  config: HmacConfig;
  body: string;
  timestamp: number;
}): Promise<{ signature: string; timestamp: number; keyId: string }> {
  const secretBytes = decodeSecret(input.config.secret);
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    new Uint8Array(secretBytes),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const payload = await computePayload(input.config.keyId, input.timestamp, input.body);
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return {
    signature: toHex(new Uint8Array(sig)),
    timestamp: input.timestamp,
    keyId: input.config.keyId,
  };
}

/**
 * Verify an HMAC-SHA256 signature in constant time.
 * Never throws for malformed input; returns `false`.
 *
 * @param input - Config, raw body, signature headers, and optional clock override.
 * @returns `true` if keyId, timestamp window, and constant-time signature match.
 */
export async function verifyHmac(input: {
  config: HmacConfig;
  body: string;
  signature: string;
  timestamp: number;
  keyId: string;
  now?: number;
}): Promise<boolean> {
  try {
    if (input.keyId !== input.config.keyId) {
      return false;
    }
    if (!Number.isFinite(input.timestamp)) {
      return false;
    }

    const nowSec = input.now ?? Math.floor(Date.now() / 1000);
    const maxAgeSec = input.config.maxAgeSec ?? 300;
    if (nowSec - input.timestamp > maxAgeSec) {
      return false;
    }
    if (input.timestamp - nowSec > MAX_FUTURE_SKEW_SEC) {
      return false;
    }

    const providedBytes = fromHex(input.signature);
    if (!providedBytes) {
      return false;
    }

    const expected = await signHmac({
      config: input.config,
      body: input.body,
      timestamp: input.timestamp,
    });
    const expectedBytes = fromHex(expected.signature);
    if (!expectedBytes) {
      return false;
    }

    return constantTimeEqual(providedBytes, expectedBytes);
  } catch {
    return false;
  }
}
