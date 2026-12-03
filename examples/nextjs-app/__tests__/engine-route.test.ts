import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createEngine } from "@cocpit/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let originServer: ReturnType<typeof createServer>;
let originPort: number;

describe("nextjs-app engine route handler", () => {
  beforeAll(async () => {
    originServer = createServer((req, res) => {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(`<html><head></head><body><h1>Grouper fixture</h1><p>${req.url}</p></body></html>`);
    });

    await new Promise<void>((resolve) => {
      originServer.listen(0, "127.0.0.1", () => resolve());
    });
    originPort = (originServer.address() as AddressInfo).port;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => originServer.close(() => resolve()));
  });

  it("proxies /tools/grouper and injects canonical link", async () => {
    const engine = createEngine({
      config: {
        mainDomain: "http://localhost:3000",
        routes: [{ path: "/tools/grouper", target: `http://127.0.0.1:${originPort}` }],
      },
      runtime: "node",
    });

    const res = await engine.fetch(
      new Request("http://localhost:3000/tools/grouper", { headers: { host: "localhost:3000" } }),
    );
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("<h1>Grouper fixture</h1>");
    expect(html).toContain('<link rel="canonical" href="http://localhost:3000/tools/grouper">');

    const nested = await engine.fetch(
      new Request("http://localhost:3000/tools/grouper/x", { headers: { host: "localhost:3000" } }),
    );
    expect(nested.status).toBe(200);
    expect(await nested.text()).toContain("<p>/x</p>");
  });
});
