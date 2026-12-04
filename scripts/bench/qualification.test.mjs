import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  REQUIRED_GATES,
  readReportArchive,
  validateAbsolute,
  validateGateInventory,
  validateSamples,
} from "./qualification.mjs";

function sample(key, count) {
  return {
    [key]: Array(count).fill(1),
    runs: count,
    warmupRuns: 100,
    p50Ms: 1,
    p95Ms: 1,
    p99Ms: 1,
  };
}

function complete() {
  return {
    coldStartNode: sample("runsMs", 10),
    latencyNode: sample("samplesMs", 1000),
    latencyCf: sample("samplesMs", 1000),
  };
}

test("full sample counts and percentile integrity", () => {
  assert.doesNotThrow(() => validateSamples(complete()));
});

test("incomplete, empty, truncated and invalid samples fail closed", () => {
  for (const change of [
    (run) => {
      run.coldStartNode.truncated = true;
    },
    (run) => {
      run.coldStartNode.runsMs = [];
    },
    (run) => {
      run.latencyNode.samplesMs.pop();
    },
    (run) => {
      run.latencyCf.samplesMs[0] = Number.NaN;
    },
    (run) => {
      run.latencyCf.samplesMs[0] = 0;
    },
    (run) => {
      run.latencyNode.warmupRuns = 99;
    },
    (run) => {
      run.latencyNode.p95Ms = 0;
    },
  ]) {
    const run = complete();
    change(run);
    assert.throws(() => validateSamples(run));
  }
});

test("gate inventory rejects omissions, duplicates, unknowns and malformed exits", () => {
  const rows = REQUIRED_GATES.map((name) => `${name}\t0`);
  assert.equal(validateGateInventory(rows.join("\n")).size, REQUIRED_GATES.length);
  for (const invalid of [
    rows.slice(1),
    [...rows, rows[0]],
    [...rows, "unknown\t0"],
    [...rows.slice(1), `${REQUIRED_GATES[0]}\t00`],
    [...rows.slice(1), `${REQUIRED_GATES[0]}\t256`],
  ]) {
    assert.throws(() => validateGateInventory(invalid.join("\n")));
  }
  assert.equal(validateGateInventory("bench\t1", ["bench"]).get("bench"), 1);
});

test("absolute thresholds and exact size-target inventory stay mandatory", () => {
  const baseline = JSON.parse(readFileSync(new URL("./baselines.json", import.meta.url), "utf8"));
  const config = JSON.parse(
    readFileSync(new URL("./size-limit.config.json", import.meta.url), "utf8"),
  );
  const run = {
    ...complete(),
    bundleSizes: config.targets.map((target) => ({
      target,
      actualGzip: 1,
      limitGzip: target.limitGzip,
      status: "ok",
    })),
  };
  assert.equal(validateAbsolute(run, baseline, config), false);
  run.coldStartNode = {
    ...sample("runsMs", 10),
    runsMs: Array(10).fill(60),
    p50Ms: 60,
    p95Ms: 60,
    p99Ms: 60,
  };
  assert.equal(validateAbsolute(run, baseline, config), true);
  run.bundleSizes.pop();
  assert.throws(() => validateAbsolute(run, baseline, config));
});

test("exact historical summary is report-only; altered summaries are rejected", () => {
  const name = "2026-12-03T23-00-50-737Z-f64e49a.json";
  const path = new URL(`../../notes/benchmarks/${name}`, import.meta.url);
  const raw = readFileSync(path, "utf8");
  const historical = readReportArchive(name, raw);
  assert.equal(historical.commit, "f64e49a");
  assert.throws(() => validateSamples(historical));
  assert.throws(() => readReportArchive(name, `${raw}\n`));
  assert.throws(() => readReportArchive("wrong.json", raw));
});

test("fresh report archives still require complete raw samples", () => {
  const run = { ...complete(), timestamp: "2026-12-04T00:00:00.000Z", commit: "abcdef0" };
  const filename = "2026-12-04T00-00-00-000Z-abcdef0.json";
  assert.deepEqual(readReportArchive(filename, JSON.stringify(run)), run);
  run.coldStartNode.runsMs.pop();
  assert.throws(() => readReportArchive(filename, JSON.stringify(run)));
});
