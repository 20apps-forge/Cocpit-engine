import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cfRewrite, disposeMiniflare, getMiniflare } from "../../test/helpers/miniflare";
import { nodeRewrite } from "../../test/helpers/node-rewrite";

interface Fixture {
  id: string;
  file: string;
  contentType: string;
  kind: "html" | "css" | "js";
}

const HERE = dirname(fileURLToPath(import.meta.url));
const manifestPath = resolve(HERE, "../../test/fixtures/rewrite/index.json");
const fixturesDir = resolve(HERE, "../../test/fixtures/rewrite");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { fixtures: Fixture[] };

const ctx = {
  publicPrefix: "/tools/grouper",
  canonicalUrl: "https://vib.tools/tools/grouper",
};

beforeAll(async () => {
  await getMiniflare();
});

afterAll(async () => {
  await disposeMiniflare();
});

describe.each(manifest.fixtures)("parity: $id", (fx) => {
  it("CF-native and Node produce identical bodies", async () => {
    const body = readFileSync(resolve(fixturesDir, fx.file), "utf8");
    const [cf, node] = await Promise.all([
      cfRewrite({ kind: fx.kind, body, contentType: fx.contentType, ctx }),
      nodeRewrite({ kind: fx.kind, body, contentType: fx.contentType, ctx }),
    ]);
    expect(cf.body).toBe(node.body);
  });

  it("CF-native and Node produce identical headers", async () => {
    const body = readFileSync(resolve(fixturesDir, fx.file), "utf8");
    const [cf, node] = await Promise.all([
      cfRewrite({ kind: fx.kind, body, contentType: fx.contentType, ctx }),
      nodeRewrite({ kind: fx.kind, body, contentType: fx.contentType, ctx }),
    ]);
    expect(cf.headers).toEqual(node.headers);
  });

  it("satisfies semantic rewrite invariants", async () => {
    const body = readFileSync(resolve(fixturesDir, fx.file), "utf8");
    const node = await nodeRewrite({ kind: fx.kind, body, contentType: fx.contentType, ctx });

    if (fx.kind === "html") {
      expect(node.body).toContain('href="https://vib.tools/tools/grouper"');
      if (fx.id === "04-preload-links") {
        expect(node.body).toContain("/tools/grouper/font.woff2");
        expect(node.body).toContain('href="/rss"');
      }
      if (fx.id === "09-script-src-js") {
        expect(node.body).toContain("/tools/grouper/app.js");
        expect(node.body).toContain("https://cdn.example/x.js");
      }
    } else if (fx.kind === "css") {
      expect(node.body).toContain("/tools/grouper/");
      if (fx.id === "10-external-css") {
        expect(node.body).toContain("url(https://cdn/x.png)");
        expect(node.body).toContain("url(foo.png)");
      }
    } else if (fx.kind === "js") {
      expect(node.body).toContain("//# sourceMappingURL=/tools/grouper/app.js.map");
    }
  });
});

// Exercise the actual built Worker with chunk-fed input, not a mocked HTMLRewriter.
it("streams large HTML before source EOF and preserves an oversized inline style", async () => {
  const largeStyle = `/*${"x".repeat(1024 * 1024 + 8192)}*/.big{background:url(/big.png)}`;
  const body = `<html><head><style>${largeStyle}</style><style>.small{background:url(/small.png)}</style></head><body><img src="/large.png">${"y".repeat(1024 * 1024)}</body></html>`;
  const worker = await getMiniflare();
  const result = await worker.dispatchFetch("http://localhost/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind: "html", body, contentType: "text/html", ctx, streaming: true }),
  });
  expect(result.status).toBe(200);
  const before = Number(result.headers.get("x-source-before-first-output"));
  const total = Number(result.headers.get("x-source-total-chunks"));
  const output = await result.text();
  expect(total).toBe(Math.ceil(body.length / 4096));
  expect(before).toBeGreaterThan(0);
  expect(before).toBeLessThan(total);
  expect(output).toContain(`<style>${largeStyle}</style>`);
  expect(output).toContain("url(/tools/grouper/small.png)");
  expect(output).toContain('src="/tools/grouper/large.png"');
  expect(output).toContain('href="https://vib.tools/tools/grouper"');
  expect(output).toContain("y".repeat(1024 * 1024));
}, 20_000);
