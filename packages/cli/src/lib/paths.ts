import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const CONFIG_CANDIDATES = [
  "cocpit.config.ts",
  "cocpit.config.json",
  "cocpit.config.js",
  "cocpit.config.cjs",
] as const;

/**
 * Walk upward from `startDir` looking for an existing `cocpit.config.*` file.
 *
 * @param startDir - Directory to begin searching from. Defaults to `process.cwd()`.
 * @returns Absolute path to the discovered config file, or `null` if none found.
 */
export function findConfigFile(startDir: string = process.cwd()): string | null {
  let current = resolve(startDir);

  while (true) {
    for (const candidate of CONFIG_CANDIDATES) {
      const fullPath = join(current, candidate);
      if (existsSync(fullPath)) {
        return fullPath;
      }
    }

    const parent = dirname(current);
    if (parent === current) {
      return null;
    }
    current = parent;
  }
}

/**
 * Return any existing `cocpit.config.*` file in `dir` (non-recursive).
 *
 * @param dir - Directory to inspect.
 * @returns Absolute path if found, else `null`.
 */
export function findLocalConfig(dir: string): string | null {
  for (const candidate of CONFIG_CANDIDATES) {
    const fullPath = join(dir, candidate);
    if (existsSync(fullPath)) {
      return fullPath;
    }
  }
  return null;
}
