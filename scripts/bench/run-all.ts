import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { type BundleSizeResult, measureBundleSizes } from "./bundle-size";
import { type ColdStartResult, measureColdStart } from "./cold-start.node";
import { type CfLatencyResult, measureCfLatency } from "./latency.cf";
import { type LatencyResult, measureNodeLatency } from "./latency.node";
import { validateSamples } from "./qualification.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const BASELINES_PATH = resolve(HERE, "baselines.json");
const ARCHIVE_DIR = resolve(ROOT, "notes/benchmarks");

/**
 * Full benchmark run payload archived under `notes/benchmarks/`.
 */
export interface BenchmarkRun {
  timestamp: string;
  commit: string;
  node: string;
  platform: string;
  coldStartNode: ColdStartResult;
  latencyNode: LatencyResult;
  latencyCf: CfLatencyResult;
  bundleSizes: BundleSizeResult[];
  status: "ok" | "warning" | "fail";
}

interface BaselinesFile {
  capturedAt: string;
  capturedOn: {
    commit: string;
    node: string;
    platform: string;
    runner: string;
  };
  tolerance: {
    coldStartP50Multiplier: number;
    latencyNodeP50Multiplier: number;
    latencyNodeP95Multiplier: number;
    latencyCfP50Multiplier: number;
    latencyCfP95Multiplier: number;
  };
  baselines: {
    coldStartNode: { p50Ms: number; p95Ms: number };
    latencyNode: { p50Ms: number; p95Ms: number; p99Ms: number; throughput: number };
    latencyCf: { p50Ms: number; p95Ms: number; p99Ms: number; throughput: number };
    bundleSizes: Array<{ package: string; entry: string; gzipBytes: number }>;
  };
}

function getShortSha(): string {
  try {
    return execSync("git rev-parse --short HEAD", { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

async function main(): Promise<void> {
  const updateBaseline = process.argv.includes("--update-baseline");
  const timestamp = new Date().toISOString();
  const commit = getShortSha();

  const bundleSizes = measureBundleSizes(ROOT);
  const coldStartNode = await measureColdStart();
  const latencyNode = await measureNodeLatency();
  const latencyCf = await measureCfLatency();

  const baselines = JSON.parse(readFileSync(BASELINES_PATH, "utf8")) as BaselinesFile;
  let status: "ok" | "warning" | "fail" = "ok";

  const sizeFails = bundleSizes.filter((b) => b.status === "fail").length;
  const sizeWarnings = bundleSizes.filter((b) => b.status === "warning").length;

  if (sizeFails > 0) {
    status = "fail";
  } else if (sizeWarnings > 0) {
    status = "warning";
  }

  if (!updateBaseline) {
    const tol = baselines.tolerance;
    const base = baselines.baselines;
    if (
      base.coldStartNode.p50Ms > 0 &&
      coldStartNode.p50Ms > base.coldStartNode.p50Ms * tol.coldStartP50Multiplier
    ) {
      status = "fail";
    }
    if (
      base.latencyNode.p50Ms > 0 &&
      latencyNode.p50Ms > base.latencyNode.p50Ms * tol.latencyNodeP50Multiplier
    ) {
      status = "fail";
    }
    if (
      base.latencyNode.p95Ms > 0 &&
      latencyNode.p95Ms > base.latencyNode.p95Ms * tol.latencyNodeP95Multiplier
    ) {
      status = "fail";
    }
    if (
      base.latencyCf.p50Ms > 0 &&
      latencyCf.p50Ms > base.latencyCf.p50Ms * tol.latencyCfP50Multiplier
    ) {
      status = "fail";
    }
    if (
      base.latencyCf.p95Ms > 0 &&
      latencyCf.p95Ms > base.latencyCf.p95Ms * tol.latencyCfP95Multiplier
    ) {
      status = "fail";
    }
  }

  const run: BenchmarkRun = {
    timestamp,
    commit,
    node: process.version,
    platform: `${process.platform}-${process.arch}`,
    coldStartNode,
    latencyNode,
    latencyCf,
    bundleSizes,
    status,
  };

  // Persist invalid raw samples too; never update a baseline from incomplete measurements.
  try {
    validateSamples(run);
  } catch {
    run.status = "fail";
    status = "fail";
  }

  mkdirSync(ARCHIVE_DIR, { recursive: true });
  const safeTs = timestamp.replace(/[:.]/g, "-");
  writeFileSync(
    resolve(ARCHIVE_DIR, `${safeTs}-${commit}.json`),
    `${JSON.stringify(run, null, 2)}\n`,
  );

  if (updateBaseline && status !== "fail") {
    const nextBaselines: BaselinesFile = {
      ...baselines,
      capturedAt: timestamp,
      capturedOn: {
        commit,
        node: process.version,
        platform: `${process.platform}-${process.arch}`,
        runner: process.env.GITHUB_ACTIONS ? "github-actions/ubuntu-latest" : "local",
      },
      baselines: {
        coldStartNode: { p50Ms: coldStartNode.p50Ms, p95Ms: coldStartNode.p95Ms },
        latencyNode: {
          p50Ms: latencyNode.p50Ms,
          p95Ms: latencyNode.p95Ms,
          p99Ms: latencyNode.p99Ms,
          throughput: latencyNode.throughput,
        },
        latencyCf: {
          p50Ms: latencyCf.p50Ms,
          p95Ms: latencyCf.p95Ms,
          p99Ms: latencyCf.p99Ms,
          throughput: latencyCf.throughput,
        },
        bundleSizes: bundleSizes.map((b) => ({
          package: b.target.package,
          entry: b.target.entry,
          gzipBytes: b.actualGzip,
        })),
      },
    };
    writeFileSync(BASELINES_PATH, `${JSON.stringify(nextBaselines, null, 2)}\n`);
  }

  process.stdout.write(
    `${[
      `Bundle sizes: ${bundleSizes.length} targets, ${sizeFails} fail, ${sizeWarnings} warning`,
      `Cold start:   p50=${coldStartNode.p50Ms}ms p95=${coldStartNode.p95Ms}ms`,
      `Node latency: p50=${latencyNode.p50Ms}ms p95=${latencyNode.p95Ms}ms p99=${latencyNode.p99Ms}ms (${latencyNode.runs} runs)`,
      `CF latency:   p50=${latencyCf.p50Ms}ms p95=${latencyCf.p95Ms}ms p99=${latencyCf.p99Ms}ms (${latencyCf.runs} runs)`,
      `Status: ${status}`,
    ].join("\n")}\n`,
  );

  if (status === "fail") {
    process.exitCode = 1;
  }
}

void main();
