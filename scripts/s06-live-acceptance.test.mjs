import assert from "node:assert/strict";
import { test } from "node:test";
import { LIVE_IDS, probe, runMatrix } from "./s06-live-acceptance.mjs";

test("positive HTTPS fixture and manual redirect", async () => {
  const request = async (_url, options) => {
    assert.equal(options.redirect, "manual");
    return new Response("fixture");
  };
  const result = await probe("https://example.test/", { status: 200, marker: "fixture" }, request);
  assert.equal(result.status, 200);
});

test("reject insecure URL, incorrect status and absent marker", async () => {
  const request = async () => new Response("other");
  await assert.rejects(probe("http://example.test/", { status: 200 }, request));
  await assert.rejects(probe("https://example.test/", { status: 404 }, request));
  await assert.rejects(probe("https://example.test/", { status: 200, marker: "fixture" }, request));
});

test("HTTP acceptance checks methods, headers and forbidden content", async () => {
  const request = async (_url, options) => {
    assert.equal(options.method, "POST");
    return new Response("fixture", { headers: { "x-fixture": "yes" } });
  };
  const expected = { status: 200, contains: ["fixture"], excludes: ["secret"] };
  await probe("https://example.test/", expected, request, { method: "POST" });
  await assert.rejects(
    probe("https://example.test/", { ...expected, excludes: ["fixture"] }, request),
  );
  await assert.rejects(
    probe("https://example.test/", { ...expected, headers: { "x-fixture": "no" } }, request),
  );
});

test("live matrix cannot convert unexecuted browser or provider actions into PASS", async () => {
  const manifest = {
    sha: "a".repeat(40),
    tree: "b".repeat(40),
    origins: ["https://example.test"],
    cases: LIVE_IDS.map((id) => ({
      id,
      probes: [{ url: "https://example.test/", expected: { status: 200 } }],
    })),
  };
  const request = async () => new Response("fixture");
  const result = await runMatrix(manifest, request);
  assert.equal(result.length, 16);
  assert.equal(result.filter((row) => row.status === "EXTERNAL_ACTION_REQUIRED").length, 3);
  manifest.cases[0].probes[0].url = "https://unapproved.test/";
  assert.equal((await runMatrix(manifest, request))[0].status, "FAIL");
  manifest.cases.pop();
  await assert.rejects(runMatrix(manifest, request));
});
