import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { serveNode } from "../../packages/core/src/adapters/node";
import { nearestRank } from "./cold-start.node";

/**
 * Proxy + HTML rewrite latency measurement result.
 */
export interface LatencyResult {
  runtime: "node";
  samplesMs: number[];
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  throughput: number;
  runs: number;
  warmupRuns: number;
  status: "ok" | "warning" | "fail";
}

const FIXTURE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Bench Fixture</title>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <h1>Fixture</h1>
    <img src="/logo.png" alt="Logo" />
    <p>${"lorem ipsum ".repeat(260)}</p>
    <script src="/app.js"></script>
  </body>
</html>`;

/**
 * Measure sequential Node proxy + HTML rewrite latency against a 4 KB fixture origin.
 *
 * @param opts - Optional `runs` (default 1000) and `warmupRuns` (default 100).
 * @returns {@link LatencyResult}.
 */
export async function measureNodeLatency(opts?: {
  runs?: number;
  warmupRuns?: number;
}): Promise<LatencyResult> {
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

  const handle = await serveNode({
    config: {
      mainDomain: "https://vib.tools",
      routes: [{ path: "/tools/fixture", target: `http://127.0.0.1:${originPort}` }],
    },
    port: 0,
    hostname: "127.0.0.1",
  });

  const url = `http://127.0.0.1:${handle.port}/tools/fixture`;

  try {
    for (let i = 0; i < warmupRuns; i += 1) {
      await fetch(url);
    }

    const samplesMs: number[] = [];
    const windowStart = performance.now();

    for (let i = 0; i < targetRuns; i += 1) {
      if (performance.now() - windowStart > 90_000) {
        break;
      }
      const t0 = performance.now();
      const res = await fetch(url);
      const text = await res.text();
      const t1 = performance.now();
      if (i === 0 && !text.includes("/tools/fixture/")) {
        throw new Error("Expected rewritten /tools/fixture/ path in Node latency response");
      }
      samplesMs.push(Number((t1 - t0).toFixed(3)));
    }

    const elapsedMs = Math.max(1, performance.now() - windowStart);
    const p50Ms = nearestRank(samplesMs, 50);
    const p95Ms = nearestRank(samplesMs, 95);
    const p99Ms = nearestRank(samplesMs, 99);
    const throughput = Number(((samplesMs.length / elapsedMs) * 1000).toFixed(2));

    let status: "ok" | "warning" | "fail" = "ok";
    if (p50Ms > 8) {
      status = "fail";
    } else if (p50Ms >= 5) {
      status = "warning";
    }

    return {
      runtime: "node",
      samplesMs,
      p50Ms,
      p95Ms,
      p99Ms,
      throughput,
      runs: samplesMs.length,
      warmupRuns,
      status,
    };
  } finally {
    await handle.close();
    await new Promise<void>((resolve) => origin.close(() => resolve()));
  }
}
