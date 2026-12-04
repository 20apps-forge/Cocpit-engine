import assert from "node:assert/strict";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Only probes an explicitly selected HTTPS staging fixture, never follows redirects.
export async function probe(url, expected, request = fetch) {
  const target = new URL(url);
  assert.equal(target.protocol, "https:");
  assert.ok(!target.username && !target.password);
  const response = await request(target, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, expected.status);
  if (expected.marker) {
    assert.ok((await response.text()).includes(expected.marker), "Fixture marker missing");
  }
  if (expected.location) {
    assert.equal(response.headers.get("location"), expected.location);
  }
  return { status: response.status, origin: target.origin };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , url, marker] = process.argv;
  assert.ok(url && marker, "Usage: node scripts/s06-live-acceptance.mjs HTTPS_URL MARKER");
  const result = await probe(url, { status: 200, marker });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}
