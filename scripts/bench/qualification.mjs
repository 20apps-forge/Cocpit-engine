import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_GATES = [
  "install",
  "lint",
  "build",
  "typecheck",
  "root-tests",
  "core-tests",
  "core-parity",
  "react-tests",
  "sdk-tests",
  "sdk-size",
  "cli-tests",
  "config-tests",
  "docs-tests",
  "playground-tests",
  "dashboard-tests",
  "node-example",
  "next-example",
  "docker-example",
  "coolify-example",
  "compose-root",
  "compose-example",
  "compose-coolify",
  "package-smoke",
  "sdk-browser",
  "php-browser",
  "cli-runtime",
  "app-browser",
  "gzip-budget",
  "baseline-report",
  "bench",
  "benchmark-report",
  "folder-inventory",
  "packed-version",
  "toast-visual",
  "dashboard-seed",
  "changeset-plan",
  "qualification-tests",
];

export function validateSamples(run) {
  assert.ok(run && typeof run === "object", "Missing benchmark result");
  const groups = [
    [run.coldStartNode, "runsMs", 10],
    [run.latencyNode, "samplesMs", 1000],
    [run.latencyCf, "samplesMs", 1000],
  ];
  for (const [sample, key, count] of groups) {
    assert.ok(sample && !sample.truncated, "Missing or truncated benchmark");
    const values = sample[key];
    assert.ok(Array.isArray(values), "Missing samples");
    assert.equal(sample.runs, count);
    assert.equal(values.length, count);
    assert.ok(values.every((value) => Number.isFinite(value) && value > 0));
    if (count === 1000) {
      assert.equal(sample.warmupRuns, 100);
    }
    const sorted = [...values].sort((a, b) => a - b);
    for (const [field, rank] of [
      ["p50Ms", 0.5],
      ["p95Ms", 0.95],
      ["p99Ms", 0.99],
    ]) {
      assert.ok(Number.isFinite(sample[field]));
      assert.ok(Math.abs(sample[field] - sorted[Math.ceil(count * rank) - 1]) < 0.0011);
    }
  }
}

// The single immutable, verified historical summary is report-only evidence.
// Every other archive must contain complete raw measurements.
export function readReportArchive(filename, raw) {
  const run = JSON.parse(raw);
  assert.equal(filename, `${run.timestamp.replace(/[:.]/g, "-")}-${run.commit}.json`);
  if (filename === "2026-12-03T23-00-50-737Z-f64e49a.json") {
    assert.equal(
      createHash("sha256").update(raw).digest("hex"),
      "d96b7c0304fbdd66184e5a0cdbcdccf94396fb52518f52ed0e93af22713388ea",
      "Immutable historical summary digest mismatch",
    );
  } else {
    validateSamples(run);
  }
  return run;
}

export function validateGateInventory(content, expected = REQUIRED_GATES) {
  const seen = new Map();
  for (const line of content.trimEnd().split("\n")) {
    const match = /^([a-z][a-z0-9-]*)\t(0|[1-9][0-9]*)$/.exec(line);
    assert.ok(match, "Malformed gate record");
    const [, name, raw] = match;
    assert.ok(expected.includes(name), `Unexpected gate: ${name}`);
    assert.ok(!seen.has(name), `Duplicate gate: ${name}`);
    const code = Number(raw);
    assert.ok(Number.isSafeInteger(code) && code <= 255);
    seen.set(name, code);
  }
  assert.equal(seen.size, expected.length, "Missing mandatory gate");
  assert.ok(expected.every((name) => seen.has(name)));
  return seen;
}

// Recompute the original strict policy from raw evidence; never normalize timing to a slower runner.
export function validateAbsolute(run, baseline, config) {
  validateSamples(run);
  const base = baseline.baselines;
  const tol = baseline.tolerance;
  const comparisons = [
    [run.coldStartNode.p50Ms, base.coldStartNode.p50Ms, tol.coldStartP50Multiplier],
    [run.latencyNode.p50Ms, base.latencyNode.p50Ms, tol.latencyNodeP50Multiplier],
    [run.latencyNode.p95Ms, base.latencyNode.p95Ms, tol.latencyNodeP95Multiplier],
    [run.latencyCf.p50Ms, base.latencyCf.p50Ms, tol.latencyCfP50Multiplier],
    [run.latencyCf.p95Ms, base.latencyCf.p95Ms, tol.latencyCfP95Multiplier],
  ];
  assert.equal(config.targets.length, 9);
  assert.equal(run.bundleSizes.length, 9);
  let failed = comparisons.some(([value, reference, multiplier]) => {
    assert.ok(Number.isFinite(reference) && reference > 0);
    assert.ok(Number.isFinite(multiplier) && multiplier > 0);
    return value > reference * multiplier;
  });
  for (const target of config.targets) {
    const matches = run.bundleSizes.filter(
      (entry) => entry.target.package === target.package && entry.target.entry === target.entry,
    );
    assert.equal(matches.length, 1, "Missing or duplicate size target");
    const entry = matches[0];
    assert.equal(entry.limitGzip, target.limitGzip);
    assert.ok(Number.isFinite(entry.actualGzip) && entry.actualGzip >= 0);
    assert.ok(["ok", "warning", "fail"].includes(entry.status));
    if (entry.status === "fail" || entry.actualGzip > target.limitGzip || entry.actualGzip === 0) {
      failed = true;
    }
  }
  return failed;
}

export function validateEvidence(directory, sha, tree) {
  const read = (name) => readFileSync(resolve(directory, name), "utf8");
  const gates = validateGateInventory(read("status.tsv"));
  const provenance = read("provenance.txt").split("\n");
  assert.equal(provenance[0], `commit=${sha}`);
  assert.equal(provenance[1], `tree=${tree}`);
  for (const name of REQUIRED_GATES) {
    const path = resolve(directory, `${name}.log`);
    assert.ok(existsSync(path) && statSync(path).isFile(), `Missing log: ${name}`);
  }
  for (const name of [
    "BENCHMARKS.md",
    "packed-versions.json",
    "changeset-plan.json",
    "test-inventory.txt",
    "benchmark-current.json",
  ]) {
    assert.ok(statSync(resolve(directory, name)).size > 0, `Missing evidence: ${name}`);
  }
  const run = JSON.parse(read("benchmark-current.json"));
  assert.ok(typeof run.commit === "string" && run.commit.length >= 7);
  assert.ok(sha.startsWith(run.commit), "Stale benchmark provenance");
  validateSamples(run);
  const baseline = JSON.parse(readFileSync(new URL("./baselines.json", import.meta.url), "utf8"));
  const config = JSON.parse(
    readFileSync(new URL("./size-limit.config.json", import.meta.url), "utf8"),
  );
  const failure = validateAbsolute(run, baseline, config);
  assert.equal(run.status === "fail", failure, "Raw benchmark status mismatch");
  assert.equal(failure, gates.get("bench") !== 0, "Benchmark gate status mismatch");
  assert.ok(
    [...gates.values()].every((code) => code === 0),
    "Mandatory gate failed",
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  validateEvidence(process.argv[2], process.argv[3], process.argv[4]);
}
