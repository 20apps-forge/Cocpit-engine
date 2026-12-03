import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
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
});
