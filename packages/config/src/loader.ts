import { cosmiconfigSync } from "cosmiconfig";
import { applyEnvOverrides } from "./env";
import type { CocpitConfigParsed } from "./schema";
import { parseConfig } from "./schema";

/** Thrown when no cocpit config file can be found from the given directory. */
export class CocpitConfigNotFoundError extends Error {
  constructor(cwd: string) {
    super(`Cocpit config not found (searched from: ${cwd})`);
    this.name = "CocpitConfigNotFoundError";
  }
}

// NOTE: cosmiconfigSync cannot load .mjs configs (ESM is async-only),
// so .mjs variants are intentionally excluded from searchPlaces.
const SEARCH_PLACES = [
  "package.json",
  ".cocpitrc",
  ".cocpitrc.json",
  ".cocpitrc.yaml",
  ".cocpitrc.yml",
  ".cocpitrc.js",
  ".cocpitrc.cjs",
  ".cocpitrc.ts",
  "cocpit.config.js",
  "cocpit.config.cjs",
  "cocpit.config.ts",
  "cocpit.config.json",
  "cocpit.config.yaml",
  "cocpit.config.yml",
];

function defaultCwd(): string {
  return typeof process !== "undefined" && process.cwd ? process.cwd() : ".";
}

function explorer() {
  return cosmiconfigSync("cocpit", { searchPlaces: SEARCH_PLACES });
}

/**
 * Load and validate `cocpit.config.*` from `cwd` (or an ancestor).
 *
 * @param cwd - Directory to start searching from. Defaults to `process.cwd()`.
 * @returns The parsed {@link CocpitConfigParsed}.
 * @throws {CocpitConfigNotFoundError} When no config file exists.
 * @throws {Error} When the config fails zod validation.
 */
export function loadConfig(cwd: string = defaultCwd()): CocpitConfigParsed {
  const result = explorer().search(cwd);
  if (result === null) {
    throw new CocpitConfigNotFoundError(cwd);
  }
  return parseConfig(applyEnvOverrides(result.config));
}

/**
 * Soft variant of {@link loadConfig} — returns `null` instead of throwing
 * when no config file exists. Validation errors still throw.
 *
 * @param cwd - Directory to start searching from. Defaults to `process.cwd()`.
 */
export function loadConfigOrNull(cwd: string = defaultCwd()): CocpitConfigParsed | null {
  const result = explorer().search(cwd);
  if (result === null) {
    return null;
  }
  return parseConfig(applyEnvOverrides(result.config));
}
