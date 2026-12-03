import { afterEach, describe, expect, it } from "vitest";
import { type FixtureOrigin, startFixtureOrigin } from "../src/server/fixture-origin";

let originHandle: FixtureOrigin | null = null;

afterEach(async () => {
  if (originHandle) {
    await originHandle.close();
    originHandle = null;
  }
});

describe("startFixtureOrigin", () => {
  it("serves HTML, CSS, SVG, and 404 deterministically", async () => {
    originHandle = await startFixtureOrigin();

    const htmlRes = await fetch(`${originHandle.origin}/`);
    expect(htmlRes.status).toBe(200);
    expect(htmlRes.headers.get("content-type")).toContain("text/html");
    expect(await htmlRes.text()).toContain("Fixture Tool");

    const cssRes = await fetch(`${originHandle.origin}/styles.css`);
    expect(cssRes.headers.get("content-type")).toContain("text/css");

    const svgRes = await fetch(`${originHandle.origin}/logo.svg`);
    expect(svgRes.headers.get("content-type")).toContain("image/svg+xml");

    const missing = await fetch(`${originHandle.origin}/unknown`);
    expect(missing.status).toBe(404);
    expect(await missing.text()).toContain("not found");
  });

  it("close() is idempotent", async () => {
    originHandle = await startFixtureOrigin();
    await originHandle.close();
    await originHandle.close();
  });
});
