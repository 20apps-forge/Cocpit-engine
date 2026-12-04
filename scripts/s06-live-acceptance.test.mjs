import assert from "node:assert/strict";
import { test } from "node:test";
import { probe } from "./s06-live-acceptance.mjs";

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
