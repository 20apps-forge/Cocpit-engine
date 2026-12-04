import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { Miniflare } from "miniflare";
import { nearestRank } from "./cold-start.node";
import type { LatencyResult } from "./latency.node";

const HERE = dirname(fileURLToPath(import.meta.url));
const WORKER_SCRIPT = resolve(HERE, "fixtures/cf-worker.mjs");

/**
 * Cloudflare Worker proxy + HTMLRewriter latency result.
 */
export interface CfLatencyResult extends Omit<LatencyResult, "runtime"> {
  runtime: "cloudflare-worker";
}

const FIXTURE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Bench CF Fixture</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <h1>CF Fixture</h1>
    <img src="/logo.png" alt="Logo" />
    <p>${"lorem ipsum ".repeat(260)}</p>
    <script src="/app.js"></script>
  </body>
</html>`;

/**
 * Measure sequential Cloudflare Worker proxy + `HTMLRewriter` latency via `miniflare`.
 *
 * @param opts - Optional `runs` (default 1000) and `warmupRuns` (default 100).
 * @returns {@link CfLatencyResult}.
 */
export async function measureCfLatency(opts?: {
  runs?: number;
  warmupRuns?: number;
}): Promise<CfLatencyResult> {
  const targetRuns = opts?.runs ?? 1000;
  const warmupRuns = opts?.warmupRuns ?? 100;

  const origin = createServer((_req, res) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(FIXTURE_HTML);
  });

  await new Promise<void>((resolve) => {
    origin.listen(0, "127.0.0.1", () => resolve());
  });
  const originPort = (origin.address() as AddressInfo).port;

  const bundle = await build({
    entryPoints: [WORKER_SCRIPT],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    conditions: ["workerd", "worker", "browser"],
    mainFields: ["module", "main"],
    external: ["cheerio", "@hono/node-server"],
  });
  const script = bundle.outputFiles[0]?.text;
  if (!script) throw new Error("Benchmark Worker bundle was not generated");
  const mf = new Miniflare({
    modules: true,
    scriptPath: WORKER_SCRIPT,
    script,
    bindings: { TARGET: `http://127.0.0.1:${originPort}` },
    compatibilityDate: "2024-10-01",
    compatibilityFlags: ["nodejs_compat"],
  });

  try {
    for (let i = 0; i < warmupRuns; i += 1) {
      const warmup = await mf.dispatchFetch("https://vib.tools/tools/fixture");
      await warmup.text();
    }

    const samplesMs: number[] = [];
    const windowStart = performance.now();

    for (let i = 0; i < targetRuns; i += 1) {
      if (performance.now() - windowStart > 180_000) {
        break;
      }
      const t0 = performance.now();
      const res = await mf.dispatchFetch("https://vib.tools/tools/fixture");
      const text = await res.text();
      const t1 = performance.now();
      if (i === 0 && !text.includes("/tools/fixture/")) {
        throw new Error("Expected rewritten /tools/fixture/ path in CF latency response");
      }
      samplesMs.push(Number((t1 - t0).toFixed(3)));
    }

    const elapsedMs = Math.max(1, performance.now() - windowStart);
    const p50Ms = nearestRank(samplesMs, 50);
    const p95Ms = nearestRank(samplesMs, 95);
    const p99Ms = nearestRank(samplesMs, 99);
    const throughput = Number(((samplesMs.length / elapsedMs) * 1000).toFixed(2));

    return {
      runtime: "cloudflare-worker",
      samplesMs,
      p50Ms,
      p95Ms,
      p99Ms,
      throughput,
      runs: samplesMs.length,
      warmupRuns,
      status: "ok",
    };
  } finally {
    await mf.dispose();
    await new Promise<void>((resolve) => origin.close(() => resolve()));
  }
}
