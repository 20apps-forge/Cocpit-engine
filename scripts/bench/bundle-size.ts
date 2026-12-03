import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const HERE = dirname(fileURLToPath(import.meta.url));

/**
 * Single size target entry from `size-limit.config.json`.
 */
export interface SizeTarget {
  package: string;
  entry: string;
  limitGzip: number;
  category: string;
}

/**
 * Measured bundle size result for one target.
 */
export interface BundleSizeResult {
  target: SizeTarget;
  actualGzip: number;
  limitGzip: number;
  headroom: number;
  status: "ok" | "warning" | "fail";
}

/**
 * Error thrown when a benchmark target artifact is missing.
 */
export class BenchmarkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BenchmarkError";
  }
}

function packageFolder(pkgName: string): string {
  const short = pkgName.replace(/^@cocpit\//, "");
  return `packages/${short}`;
}

/**
 * Measure deterministic gzipped (`level: 9`) sizes for every entry in
 * `scripts/bench/size-limit.config.json`.
 *
 * @param cwd - Repository root directory. Defaults to resolved repo root.
 * @returns Array of {@link BundleSizeResult}.
 * @throws {BenchmarkError} When any target file has not been built yet.
 */
export function measureBundleSizes(cwd?: string): BundleSizeResult[] {
  const root = cwd ?? resolve(HERE, "../..");
  const configPath = resolve(HERE, "size-limit.config.json");
  const manifest = JSON.parse(readFileSync(configPath, "utf8")) as { targets: SizeTarget[] };

  return manifest.targets.map((target) => {
    const filePath = resolve(root, packageFolder(target.package), target.entry);
    let bytes: Buffer;
    try {
      bytes = readFileSync(filePath);
    } catch {
      throw new BenchmarkError(`Missing built artifact: ${filePath}. Run 'pnpm build' first.`);
    }

    const actualGzip = gzipSync(bytes, { level: 9 }).byteLength;
    const headroom = target.limitGzip - actualGzip;
    let status: "ok" | "warning" | "fail" = "ok";
    if (actualGzip > target.limitGzip) {
      status = "fail";
    } else if (actualGzip > target.limitGzip * 0.95) {
      status = "warning";
    }

    return {
      target,
      actualGzip,
      limitGzip: target.limitGzip,
      headroom,
      status,
    };
  });
}
