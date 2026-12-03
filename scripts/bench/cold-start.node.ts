import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CHILD_PATH = resolve(HERE, "fixtures/cold-start-child.mjs");
const MAX_DURATION_MS = 60_000;

/**
 * Cold start measurement result across spawned Node processes.
 */
export interface ColdStartResult {
  runsMs: number[];
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  minMs: number;
  maxMs: number;
  runs: number;
  truncated?: boolean;
}

/**
 * Compute nearest-rank percentile on a numeric array.
 *
 * @param values - Sample values.
 * @param percentile - Percentile in `[0, 100]`.
 * @returns Nearest-rank value.
 */
export function nearestRank(values: number[], percentile: number): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((percentile / 100) * sorted.length) - 1),
  );
  return Number((sorted[idx] ?? 0).toFixed(3));
}

function runChild(): Promise<number> {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(process.execPath, [CHILD_PATH], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += String(d);
    });
    child.stderr.on("data", (d) => {
      stderr += String(d);
    });
    child.on("close", (code) => {
      if (code !== 0) {
        rejectPromise(new Error(`Cold start child exited ${code}: ${stderr}`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout.trim()) as { readyMs: number };
        resolvePromise(parsed.readyMs);
      } catch (err) {
        rejectPromise(err);
      }
    });
  });
}

/**
 * Measure Node cold-start time across `opts.runs` (default 10) fresh child processes.
 *
 * @param opts - Optional run count override.
 * @returns {@link ColdStartResult}.
 */
export async function measureColdStart(opts?: { runs?: number }): Promise<ColdStartResult> {
  const targetRuns = opts?.runs ?? 10;
  const runsMs: number[] = [];
  const startedAt = performance.now();
  let truncated = false;

  for (let i = 0; i < targetRuns; i += 1) {
    if (performance.now() - startedAt > MAX_DURATION_MS) {
      truncated = true;
      break;
    }
    runsMs.push(await runChild());
  }

  const minMs = runsMs.length > 0 ? Number(Math.min(...runsMs).toFixed(3)) : 0;
  const maxMs = runsMs.length > 0 ? Number(Math.max(...runsMs).toFixed(3)) : 0;

  return {
    runsMs,
    p50Ms: nearestRank(runsMs, 50),
    p95Ms: nearestRank(runsMs, 95),
    p99Ms: nearestRank(runsMs, 99),
    minMs,
    maxMs,
    runs: runsMs.length,
    ...(truncated ? { truncated: true } : {}),
  };
}
