import { describe, expect, it } from "vitest";
import { canDecode, decompressResponse } from "./decompress";

async function compress(text: string, format: CompressionFormat): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream(format));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

describe("decompressResponse", () => {
  it("decodes gzip body and removes content-encoding and content-length", async () => {
    const payload = "<html><body>Hello Cocpit</body></html>";
    const gz = await compress(payload, "gzip");
    const res = new Response(gz, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-encoding": "gzip",
        "content-length": String(gz.byteLength),
      },
    });

    expect(canDecode("gzip")).toBe(true);
    const out = await decompressResponse(res);
    expect(out.decoded).toBe(true);
    expect(out.encoding).toBe("gzip");
    expect(out.response.headers.has("content-encoding")).toBe(false);
    expect(out.response.headers.has("content-length")).toBe(false);
    expect(await out.response.text()).toBe(payload);
  });

  it("returns response untouched when encoding cannot be decoded", async () => {
    const res = new Response("raw-custom-bytes", {
      headers: { "content-type": "text/html", "content-encoding": "x-unsupported-codec" },
    });
    expect(canDecode("x-unsupported-codec")).toBe(false);
    const out = await decompressResponse(res);
    expect(out.decoded).toBe(false);
    expect(out.response).toBe(res);
  });

  it("returns identity response untouched with decoded: false", async () => {
    const res = new Response("plain", {
      headers: { "content-type": "text/plain", "content-encoding": "identity" },
    });
    const out = await decompressResponse(res);
    expect(out.decoded).toBe(false);
    expect(out.encoding).toBe("identity");
    expect(out.response).toBe(res);
  });

  it("returns original response without throwing on corrupt gzip data", async () => {
    const corrupt = new Response(new Uint8Array([1, 2, 3, 4, 5]), {
      headers: { "content-type": "text/html", "content-encoding": "gzip" },
    });
    const out = await decompressResponse(corrupt);
    expect(out.decoded).toBe(false);
    expect(out.response).toBe(corrupt);
  });

  it("skips decompression when content-length exceeds maxBytes", async () => {
    const gz = await compress("hello world", "gzip");
    const res = new Response(gz, {
      headers: {
        "content-type": "text/html",
        "content-encoding": "gzip",
        "content-length": "999999",
      },
    });
    const out = await decompressResponse(res, { maxBytes: 100 });
    expect(out.decoded).toBe(false);
    expect(out.response).toBe(res);
  });

  it("returns readable original compressed bytes when decoded size exceeds the cap", async () => {
    const gz = await compress("x".repeat(4096), "gzip");
    const res = new Response(gz, { headers: { "content-encoding": "gzip" } });
    const out = await decompressResponse(res, { maxBytes: 64 });
    expect(out.decoded).toBe(false);
    expect(out.response).toBe(res);
    expect(new Uint8Array(await out.response.arrayBuffer())).toEqual(gz);
  });

  it("preserves content-type, cache-control, and etag after decode", async () => {
    const gz = await compress("body{color:red}", "gzip");
    const res = new Response(gz, {
      headers: {
        "content-type": "text/css; charset=utf-8",
        "content-encoding": "gzip",
        "cache-control": "public, max-age=600",
        etag: '"v1"',
      },
    });
    const out = await decompressResponse(res);
    expect(out.decoded).toBe(true);
    expect(out.response.headers.get("content-type")).toBe("text/css; charset=utf-8");
    expect(out.response.headers.get("cache-control")).toBe("public, max-age=600");
    expect(out.response.headers.get("etag")).toBe('"v1"');
  });

  it("returns response untouched when content-encoding header is absent", async () => {
    const res = new Response("plain", { headers: { "content-type": "text/plain" } });
    const out = await decompressResponse(res);
    expect(out.decoded).toBe(false);
    expect(out.encoding).toBe("identity");
    expect(out.response).toBe(res);
  });
});
