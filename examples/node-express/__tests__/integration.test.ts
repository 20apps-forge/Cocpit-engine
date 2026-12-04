import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, deflateSync, gzipSync } from "node:zlib";
import { serveNode } from "@cocpit/core/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(HERE, "../fixtures");

const htmlFixture = readFileSync(join(FIXTURES, "index.html"), "utf8");
const cssFixture = readFileSync(join(FIXTURES, "styles.css"), "utf8");
const svgFixture = readFileSync(join(FIXTURES, "logo.svg"), "utf8");

let originServer: ReturnType<typeof createServer>;
let originPort: number;
let engineHandle: { port: number; close(): Promise<void> };

describe("node-express proxy integration", () => {
  beforeAll(async () => {
    originServer = createServer((req, res) => {
      const compressed = /^\/compressed\/(gzip|deflate|br)\/(html|css|js|binary)$/.exec(
        req.url ?? "",
      );
      if (compressed) {
        const [, coding, kind] = compressed;
        const content =
          kind === "css"
            ? cssFixture
            : kind === "js"
              ? "console.log(1);\n//# sourceMappingURL=/app.js.map"
              : kind === "binary"
                ? svgFixture
                : htmlFixture;
        const bytes =
          coding === "gzip"
            ? gzipSync(content)
            : coding === "deflate"
              ? deflateSync(content)
              : brotliCompressSync(content);
        res.writeHead(200, {
          "content-encoding": coding ?? "",
          "content-length": bytes.length,
          "content-type":
            kind === "css"
              ? "text/css"
              : kind === "js"
                ? "application/javascript"
                : kind === "binary"
                  ? "image/svg+xml"
                  : "text/html",
        });
        res.end(bytes);
        return;
      }
      if (req.url === "/styles.css") {
        res.writeHead(200, { "content-type": "text/css" });
        res.end(cssFixture);
        return;
      }
      if (req.url === "/logo.svg") {
        res.writeHead(200, { "content-type": "image/svg+xml" });
        res.end(svgFixture);
        return;
      }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(htmlFixture);
    });

    await new Promise<void>((resolve) => {
      originServer.listen(0, "127.0.0.1", () => resolve());
    });
    originPort = (originServer.address() as AddressInfo).port;

    engineHandle = await serveNode({
      config: {
        mainDomain: "https://vib.tools",
        routes: [{ path: "/tools/grouper", target: `http://127.0.0.1:${originPort}` }],
      },
      port: 0,
      hostname: "127.0.0.1",
    });
  });

  afterAll(async () => {
    await engineHandle.close();
    await new Promise<void>((resolve) => originServer.close(() => resolve()));
  });

  it("rewrites proxied HTML, CSS, and passes through SVG", async () => {
    const base = `http://127.0.0.1:${engineHandle.port}`;

    const htmlRes = await fetch(`${base}/tools/grouper`);
    const html = await htmlRes.text();
    expect(html).toContain("/tools/grouper/styles.css");
    expect(html).toContain('srcset="/tools/grouper/logo.svg 1x, /tools/grouper/logo.svg 2x"');
    expect(html).toContain("url(/tools/grouper/logo.svg)");
    expect(html).toContain('<link rel="canonical" href="https://vib.tools/tools/grouper">');

    const cssRes = await fetch(`${base}/tools/grouper/styles.css`);
    expect(await cssRes.text()).toContain("url(/tools/grouper/logo.svg)");

    const svgRes = await fetch(`${base}/tools/grouper/logo.svg`);
    expect(svgRes.headers.get("content-type")).toContain("image/svg+xml");
    expect(await svgRes.text()).toBe(svgFixture);
  });
  it.each(["gzip", "deflate", "br"])(
    "rewrites native HTTP %s responses through the Node adapter",
    async (coding) => {
      const base = `http://127.0.0.1:${engineHandle.port}/tools/grouper/compressed/${coding}`;
      const html = await fetch(`${base}/html`);
      expect(html.status).toBe(200);
      expect(html.headers.get("content-encoding")).toBeNull();
      const text = await html.text();
      expect(text).toContain("/tools/grouper/styles.css");
      expect(text).toContain(
        `<link rel="canonical" href="https://vib.tools/tools/grouper/compressed/${coding}/html">`,
      );
      const css = await fetch(`${base}/css`);
      expect(css.headers.get("content-encoding")).toBeNull();
      expect(await css.text()).toContain("url(/tools/grouper/logo.svg)");
      const js = await fetch(`${base}/js`);
      expect(js.headers.get("content-encoding")).toBeNull();
      expect(await js.text()).toContain("sourceMappingURL=/tools/grouper/app.js.map");
      const binary = await fetch(`${base}/binary`);
      expect(binary.headers.get("content-encoding")).toBeNull();
      expect(await binary.text()).toBe(svgFixture);
    },
  );
  it("normalizes compressed POST responses without applying GET-only rewriting", async () => {
    const base = `http://127.0.0.1:${engineHandle.port}/tools/grouper/compressed/gzip/html`;
    const res = await fetch(base, { method: "POST", body: "synthetic" });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-encoding")).toBeNull();
    expect(await res.text()).toBe(htmlFixture);
  });
});
