/**
 * Minimal Web Crypto HMAC-SHA256 helper for `@cocpit/sdk`.
 * Intentionally duplicated from `packages/core/src/collector/hmac.ts` so `@cocpit/sdk`
 * remains dependency-free (only `@cocpit/types`). Verified against `@cocpit/core`'s
 * `signHmac` in `packages/sdk/src/transport.test.ts`.
 */

function decodeSecret(secret: string): Uint8Array {
  if (secret.startsWith("0x")) {
    const hex = secret.slice(2);
    const bytes = new Uint8Array(Math.floor(hex.length / 2));
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }
  if (secret.startsWith("base64:")) {
    const bin = atob(secret.slice(7));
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

export async function signSdkHmac(input: {
  keyId: string;
  secret: string;
  body: string;
  timestamp: number;
}): Promise<string> {
  const secretBytes = decodeSecret(input.secret);
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    new Uint8Array(secretBytes),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bodyDigest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input.body),
  );
  const payload = `v1|${input.keyId}|${input.timestamp}|${toBase64Url(new Uint8Array(bodyDigest))}`;
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toHex(new Uint8Array(sig));
}
