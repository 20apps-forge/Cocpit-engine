import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Only probes an explicitly selected HTTPS staging fixture, never follows redirects.
export async function probe(url, expected, request = fetch, options = {}) {
  const target = new URL(url);
  assert.equal(target.protocol, "https:");
  assert.ok(!target.username && !target.password);
  const response = await request(target, {
    redirect: "manual",
    signal: AbortSignal.timeout(options.timeoutMs ?? 15000),
    method: options.method ?? "GET",
    headers: options.headers,
    body: options.body,
  });
  assert.equal(response.status, expected.status);
  const body = await response.text();
  for (const marker of [expected.marker, ...(expected.contains ?? [])].filter(Boolean)) {
    assert.ok(body.includes(marker), "Fixture marker missing");
  }
  for (const marker of expected.excludes ?? []) {
    assert.ok(!body.includes(marker), "Forbidden fixture marker present");
  }
  for (const [name, value] of Object.entries(expected.headers ?? {})) {
    assert.equal(response.headers.get(name), value, "Header mismatch");
  }
  for (const name of expected.absentHeaders ?? []) {
    assert.equal(response.headers.get(name), null, "Forbidden header present");
  }
  if (expected.location) {
    assert.equal(response.headers.get("location"), expected.location);
  }
  return { status: response.status, origin: target.origin };
}

// HTTP evidence is deliberately separate from browser/provider actions.
// An HTTP response cannot certify actual browser ingestion, container restart or cleanup.
export const LIVE_IDS = Array.from({ length: 16 }, (_, i) => `L${String(i + 1).padStart(2, "0")}`);
const EXTERNAL_ACTIONS = new Set(["L08", "L14", "L16"]);

export async function runMatrix(manifest, request = fetch) {
  assert.match(manifest.sha, /^[0-9a-f]{40}$/);
  assert.match(manifest.tree, /^[0-9a-f]{40}$/);
  const origins = new Set(manifest.origins);
  assert.ok(origins.size > 0);
  for (const origin of origins) {
    const target = new URL(origin);
    assert.equal(target.protocol, "https:");
    assert.equal(target.origin, origin);
  }
  assert.deepEqual(manifest.cases.map((item) => item.id).sort(), LIVE_IDS);
  const rows = [];
  for (const item of manifest.cases) {
    if (EXTERNAL_ACTIONS.has(item.id)) {
      rows.push({ id: item.id, status: "EXTERNAL_ACTION_REQUIRED" });
      continue;
    }
    if (!Array.isArray(item.probes) || item.probes.length === 0) {
      rows.push({ id: item.id, status: "NOT_EXECUTED" });
      continue;
    }
    const results = [];
    for (const spec of item.probes) {
      try {
        assert.ok(origins.has(new URL(spec.url).origin), "Unapproved staging origin");
        assert.ok(Number.isInteger(spec.expected.status));
        results.push(await probe(spec.url, spec.expected, request, spec.options));
      } catch {
        // Do not leak URLs, request headers, bodies, credentials or server error content.
        results.push({ status: "FAIL" });
      }
    }
    const status = results.some((result) => result.status === "FAIL") ? "FAIL" : "HTTP_PASS";
    rows.push({ id: item.id, status, count: results.length });
  }
  return rows;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , url, marker] = process.argv;
  if (url === "--matrix") {
    const result = await runMatrix(JSON.parse(readFileSync(marker, "utf8")));
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    if (result.some((row) => row.status !== "HTTP_PASS")) {
      process.exitCode = 1;
    }
  } else {
    assert.ok(url && marker, "Usage: node scripts/s06-live-acceptance.mjs HTTPS_URL MARKER");
    const result = await probe(url, { status: 200, marker });
    process.stdout.write(`${JSON.stringify(result)}\n`);
  }
}
