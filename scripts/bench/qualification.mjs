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

export const PERFORMANCE_GATES = ["bench", "benchmark-report"];
export const FUNCTIONAL_GATES = REQUIRED_GATES.filter((name) => !PERFORMANCE_GATES.includes(name));
const A_SHA = "f64e49a871e7771f22e065a386567b0ad0eccc01";
const A_TREE = "5da983be149b37311d91c4ef0942474a7af3ffba";

function digest(raw) {
  return createHash("sha256").update(raw).digest("hex");
}

function readJson(directory, name) {
  return JSON.parse(readFileSync(resolve(directory, name), "utf8"));
}

function verifyProvenance(directory, identity) {
  const lines = readFileSync(resolve(directory, "provenance.txt"), "utf8").split("\n");
  assert.deepEqual(lines.slice(0, 4), [
    `commit=${identity.sha}`,
    `tree=${identity.tree}`,
    `run=${identity.run}`,
    `attempt=${identity.attempt}`,
  ]);
}

function verifyGates(directory, expected) {
  const rows = validateGateInventory(
    readFileSync(resolve(directory, "status.tsv"), "utf8"),
    expected,
  );
  for (const [name, code] of rows) {
    assert.ok(statSync(resolve(directory, `${name}.log`)).isFile());
    assert.equal(code, 0, `Mandatory gate failed: ${name}`);
  }
  return rows;
}

export function validateJobResults(jobs) {
  assert.deepEqual(Object.keys(jobs).sort(), ["check", "docker-smoke", "matched-performance"]);
  for (const job of Object.values(jobs)) {
    assert.equal(job.result, "success");
  }
}

export function validateMatchedEvidence(directory, identity, baseline, config) {
  verifyProvenance(directory, identity);
  const runner = readJson(directory, "runner.json");
  assert.equal(runner.workflow, identity.sha);
  assert.equal(runner.workflow_tree, identity.tree);
  assert.equal(runner.node, "v20.20.2");
  assert.equal(runner.pnpm, "9.15.0");
  const comparison = readJson(directory, "comparison.json");
  assert.equal(comparison.sequence, "ABBA");
  assert.equal(comparison.complete, true);
  assert.equal(comparison.environment_pass, true);
  assert.equal(comparison.candidate_pass, true);
  const base = baseline.baselines;
  const tol = baseline.tolerance;
  const limits = {
    "cold.p50": base.coldStartNode.p50Ms * tol.coldStartP50Multiplier,
    "node.p50": base.latencyNode.p50Ms * tol.latencyNodeP50Multiplier,
    "node.p95": base.latencyNode.p95Ms * tol.latencyNodeP95Multiplier,
    "cf.p50": base.latencyCf.p50Ms * tol.latencyCfP50Multiplier,
    "cf.p95": base.latencyCf.p95Ms * tol.latencyCfP95Multiplier,
  };
  assert.deepEqual(comparison.limits, limits);
  assert.deepEqual(readJson(directory, "frozen-thresholds.json"), baseline);
  assert.deepEqual(
    comparison.samples.map((row) => row.label),
    ["1-A", "2-B", "3-B", "4-A"],
  );
  const hashes = new Set();
  for (const row of comparison.samples) {
    const arm = row.label.at(-1);
    const source = arm === "A" ? A_SHA : identity.sha;
    const tree = arm === "A" ? A_TREE : identity.tree;
    assert.equal(row.arm, arm);
    assert.equal(row.source, source);
    assert.equal(row.tree, tree);
    assert.equal(row.exit, 0);
    const raw = readFileSync(resolve(directory, `${row.label}-raw.json`));
    assert.equal(digest(raw), row.raw_sha256);
    assert.ok(!hashes.has(row.raw_sha256), "Duplicate raw measurement");
    hashes.add(row.raw_sha256);
    const run = JSON.parse(raw);
    assert.match(run.commit, /^[0-9a-f]{7,40}$/);
    assert.ok(source.startsWith(run.commit));
    assert.equal(run.node, "v20.20.2");
    assert.equal(run.platform, "linux-x64");
    assert.ok(["ok", "warning"].includes(run.status));
    assert.equal(
      validateAbsolute(run, baseline, config),
      false,
      `Absolute qualification failed: ${row.label}`,
    );
    assert.deepEqual(row.absolute_failures, []);
    assert.deepEqual(row.size_failures, []);
    assert.deepEqual(row.metrics, {
      "cold.p50": run.coldStartNode.p50Ms,
      "node.p50": run.latencyNode.p50Ms,
      "node.p95": run.latencyNode.p95Ms,
      "cf.p50": run.latencyCf.p50Ms,
      "cf.p95": run.latencyCf.p95Ms,
    });
    assert.ok(statSync(resolve(directory, `${row.label}.log`)).size > 0);
  }
  return verifyGates(directory, PERFORMANCE_GATES);
}

export function validateFunctionalEvidence(directory, identity) {
  verifyProvenance(directory, identity);
  for (const name of [
    "BENCHMARKS.md",
    "packed-versions.json",
    "changeset-plan.json",
    "test-inventory.txt",
  ]) {
    assert.ok(statSync(resolve(directory, name)).size > 0);
  }
  return verifyGates(directory, FUNCTIONAL_GATES);
}

export function validateDockerEvidence(directory, identity) {
  verifyProvenance(directory, identity);
  for (const name of ["docker", "examples-docker-vps", "examples-coolify"]) {
    const state = readJson(directory, `${name}-state.json`);
    assert.equal(state.Running, true);
    assert.equal(state.OOMKilled, false);
    const body = readFileSync(resolve(directory, `${name}-body.html`), "utf8");
    assert.ok(body.includes("/tools/grouper/logo.png"));
    for (const suffix of ["build.log", "runtime.log", "probe.log"]) {
      assert.ok(statSync(resolve(directory, `${name}-${suffix}`)).isFile());
    }
  }
}

export function validateCombinedEvidence(directory, identity, jobs) {
  validateJobResults(jobs);
  const functional = resolve(directory, "functional");
  const performance = resolve(directory, "performance");
  const docker = resolve(directory, "docker");
  const baselineRaw = readFileSync(new URL("./baselines.json", import.meta.url));
  const configRaw = readFileSync(new URL("./size-limit.config.json", import.meta.url));
  assert.deepEqual(readFileSync(resolve(performance, "frozen-baselines.raw.json")), baselineRaw);
  assert.deepEqual(readFileSync(resolve(performance, "frozen-size-config.raw.json")), configRaw);
  const rows = [
    ...validateFunctionalEvidence(functional, identity),
    ...validateMatchedEvidence(
      performance,
      identity,
      JSON.parse(baselineRaw),
      JSON.parse(configRaw),
    ),
  ];
  validateDockerEvidence(docker, identity);
  assert.ok(statSync(resolve(performance, "BENCHMARKS.md")).size > 0);
  const gates = validateGateInventory(rows.map(([name, code]) => `${name}\t${code}`).join("\n"));
  assert.equal(gates.size, REQUIRED_GATES.length);
  return gates;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, directory, sha, tree, run, attempt] = process.argv.slice(2);
  const identity = { sha, tree, run, attempt };
  if (mode === "--functional") {
    validateFunctionalEvidence(directory, identity);
  } else if (mode === "--aggregate") {
    const gates = validateCombinedEvidence(directory, identity, JSON.parse(process.env.NEEDS_JSON));
    process.stdout.write(`${gates.size}/${REQUIRED_GATES.length} mandatory logical gates PASS\n`);
  } else {
    validateEvidence(process.argv[2], process.argv[3], process.argv[4]);
  }
}
