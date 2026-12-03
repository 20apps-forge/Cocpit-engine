import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Error representing an expected user/configuration failure (exit code 1).
 */
export class CliUserError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CliUserError";
  }
}

/**
 * Check whether a file or directory exists at `filePath`.
 *
 * @param filePath - Target path.
 * @returns `true` if the path exists.
 */
export function fileExists(filePath: string): boolean {
  return existsSync(filePath);
}

/**
 * Read a UTF-8 file from disk.
 *
 * @param filePath - Path to read.
 * @returns File contents as UTF-8 string.
 */
export function readTextFile(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

/**
 * Write `content` to `filePath`, creating parent directories as needed.
 * Refuses to overwrite an existing file unless `force` is `true`.
 *
 * @param filePath - Destination path.
 * @param content - UTF-8 file content.
 * @param force - Allow overwriting an existing file.
 */
export function writeFileSafe(filePath: string, content: string, force = false): void {
  if (existsSync(filePath) && !force) {
    throw new CliUserError(`File already exists: ${filePath}. Use --force to overwrite.`);
  }
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}
