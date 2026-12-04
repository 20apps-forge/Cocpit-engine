import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildEngine } from "../src/server/engine";
import { type FixtureOrigin, startFixtureOrigin } from "../src/server/fixture-origin";

let fixture: FixtureOrigin;

beforeAll(async () => {
  fixture = await startFixtureOrigin();
});

afterAll(async () => {
  await fixture.close();
});

describe("playground engine integration", () => {
  it("proxies and rewrites HTML, CSS, JS, and passes through 404s", async () => {
    const engine = buildEngine({
      mainDomain: "http://localhost:3000",
      routes: [{ path: "/tools/fixture", target: fixture.origin, label: "Fixture" }],
    });

    const htmlRes = await engine.fetch(new Request("http://localhost:3000/tools/fixture"));
    expect(htmlRes.status).toBe(200);
    const html = await htmlRes.text();
    expect(html).toContain('<link rel="stylesheet" href="/tools/fixture/styles.css">');
    expect(html).toContain('<link rel="canonical" href="http://localhost:3000/tools/fixture">');

    const cssRes = await engine.fetch(
      new Request("http://localhost:3000/tools/fixture/styles.css"),
    );
    expect(await cssRes.text()).toContain("url(/tools/fixture/logo.svg)");

    const jsRes = await engine.fetch(new Request("http://localhost:3000/tools/fixture/app.js"));
    expect(await jsRes.text()).toContain("//# sourceMappingURL=/tools/fixture/app.js.map");

    const nope = await engine.fetch(new Request("http://localhost:3000/tools/fixture/nope"));
    expect(nope.status).toBe(404);

    const unmatched = await engine.fetch(new Request("http://localhost:3000/tools/other"));
    expect(unmatched.status).toBe(404);
    const requestId = unmatched.headers.get("x-request-id");
    expect(requestId).toBeTruthy();
    expect(await unmatched.json()).toEqual({
      error: "ROUTE_NOT_FOUND",
      message: "No route matched",
      requestId,
      path: "/tools/other",
    });
  });
});
