import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  FUNCTIONAL_GATES,
  PERFORMANCE_GATES,
  REQUIRED_GATES,
  readReportArchive,
  validateAbsolute,
  validateCombinedEvidence,
  validateGateInventory,
  validateJobResults,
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

const identity = { sha: "a".repeat(40), tree: "b".repeat(40), run: "123", attempt: "1" };
const baselineSha = "f64e49a871e7771f22e065a386567b0ad0eccc01";
const baselineTree = "5da983be149b37311d91c4ef0942474a7af3ffba";
const jobs = {
  check: { result: "success" },
  "docker-smoke": { result: "success" },
  "matched-performance": { result: "success" },
};

function evidenceFixture(directory) {
  const baselineRaw = readFileSync(new URL("./baselines.json", import.meta.url));
  const configRaw = readFileSync(new URL("./size-limit.config.json", import.meta.url));
  const baseline = JSON.parse(baselineRaw);
  const config = JSON.parse(configRaw);
  const write = (path, raw) => writeFileSync(join(directory, path), raw);
  const json = (path, data) => write(path, JSON.stringify(data));
  for (const folder of ["functional", "performance", "docker"]) {
    mkdirSync(join(directory, folder));
    write(
      `${folder}/provenance.txt`,
      `commit=${identity.sha}\ntree=${identity.tree}\nrun=${identity.run}\nattempt=${identity.attempt}\n`,
    );
  }
  for (const [folder, gates] of [
    ["functional", FUNCTIONAL_GATES],
    ["performance", PERFORMANCE_GATES],
  ]) {
    write(`${folder}/status.tsv`, gates.map((name) => `${name}\t0`).join("\n"));
    for (const name of gates) {
      write(`${folder}/${name}.log`, "fixture log");
    }
  }
  for (const name of [
    "BENCHMARKS.md",
    "packed-versions.json",
    "changeset-plan.json",
    "test-inventory.txt",
  ]) {
    write(`functional/${name}`, "fixture");
  }
  write("performance/BENCHMARKS.md", "fixture");
  write("performance/frozen-baselines.raw.json", baselineRaw);
  write("performance/frozen-size-config.raw.json", configRaw);
  json("performance/frozen-thresholds.json", baseline);
  json("performance/runner.json", {
    workflow: identity.sha,
    workflow_tree: identity.tree,
    node: "v20.20.2",
    pnpm: "9.15.0",
  });
  const base = baseline.baselines;
  const tol = baseline.tolerance;
  const comparison = {
    sequence: "ABBA",
    complete: true,
    environment_pass: true,
    candidate_pass: true,
    limits: {
      "cold.p50": base.coldStartNode.p50Ms * tol.coldStartP50Multiplier,
      "node.p50": base.latencyNode.p50Ms * tol.latencyNodeP50Multiplier,
      "node.p95": base.latencyNode.p95Ms * tol.latencyNodeP95Multiplier,
      "cf.p50": base.latencyCf.p50Ms * tol.latencyCfP50Multiplier,
      "cf.p95": base.latencyCf.p95Ms * tol.latencyCfP95Multiplier,
    },
    samples: [],
  };
  for (const label of ["1-A", "2-B", "3-B", "4-A"]) {
    const arm = label.at(-1);
    const source = arm === "A" ? baselineSha : identity.sha;
    const tree = arm === "A" ? baselineTree : identity.tree;
    const run = {
      ...complete(),
      timestamp: `2026-12-04T00:00:0${label[0]}.000Z`,
      commit: source.slice(0, 7),
      node: "v20.20.2",
      platform: "linux-x64",
      status: "ok",
      bundleSizes: config.targets.map((target) => ({
        target,
        actualGzip: 1,
        limitGzip: target.limitGzip,
        status: "ok",
      })),
    };
    const raw = JSON.stringify(run);
    write(`performance/${label}-raw.json`, raw);
    write(`performance/${label}.log`, "fixture");
    comparison.samples.push({
      label,
      arm,
      source,
      tree,
      exit: 0,
      raw_sha256: createHash("sha256").update(raw).digest("hex"),
      absolute_failures: [],
      size_failures: [],
      metrics: { "cold.p50": 1, "node.p50": 1, "node.p95": 1, "cf.p50": 1, "cf.p95": 1 },
    });
  }
  json("performance/comparison.json", comparison);
  for (const name of ["docker", "examples-docker-vps", "examples-coolify"]) {
    json(`docker/${name}-state.json`, { Running: true, OOMKilled: false });
    write(`docker/${name}-body.html`, "/tools/grouper/logo.png");
    for (const suffix of ["build.log", "runtime.log", "probe.log"]) {
      write(`docker/${name}-${suffix}`, "fixture");
    }
  }
  return { comparison, write, json };
}

function withEvidence(check) {
  const directory = mkdtempSync(join(tmpdir(), "cocpit-qualification-"));
  try {
    check(directory, evidenceFixture(directory));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("all 37 logical gates and three job artifacts qualify together", () => {
  withEvidence((directory) => {
    assert.equal(validateCombinedEvidence(directory, identity, jobs).size, 37);
  });
});

test("job failure, missing, skipped and cancelled are mandatory failures", () => {
  assert.doesNotThrow(() => validateJobResults(jobs));
  for (const result of ["failure", "skipped", "cancelled"]) {
    assert.throws(() => validateJobResults({ ...jobs, check: { result } }));
  }
  assert.throws(() => validateJobResults({ check: jobs.check }));
});

test("incomplete, duplicated, stale or failed ABBA evidence is rejected", () => {
  for (const change of [
    (c) => {
      c.samples.pop();
    },
    (c) => {
      c.samples[2] = c.samples[1];
    },
    (c) => {
      c.samples[2].source = baselineSha;
    },
    (c) => {
      c.samples[2].tree = baselineTree;
    },
    (c) => {
      c.samples[0].absolute_failures = ["cold.p50"];
    },
    (c) => {
      c.samples[2].exit = 1;
    },
    (c) => {
      c.limits["cold.p50"] = 100;
    },
  ]) {
    withEvidence((directory, { comparison, json }) => {
      change(comparison);
      json("performance/comparison.json", comparison);
      assert.throws(() => validateCombinedEvidence(directory, identity, jobs));
    });
  }
});

test("raw tampering, changed frozen bytes and stale job provenance are rejected", () => {
  for (const [path, value] of [
    ["performance/2-B-raw.json", "{}"],
    ["performance/frozen-baselines.raw.json", "{}"],
    ["performance/frozen-size-config.raw.json", "{}"],
    ["docker/provenance.txt", "stale"],
    ["functional/status.tsv", "bench\t0"],
  ]) {
    withEvidence((directory, { write }) => {
      write(path, value);
      assert.throws(() => validateCombinedEvidence(directory, identity, jobs));
    });
  }
});
