import { mkdir, readFile, readdir, rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { PlaygroundRoute } from "./engine";

const PRESET_NAME_REGEX = /^[a-zA-Z0-9_-]{1,40}$/;

/**
 * Persisted preset JSON structure stored under `.playground/presets/<name>.json`.
 */
export interface PresetFile {
  name: string;
  routes: PlaygroundRoute[];
  createdAt: string;
}

function assertValidPresetName(name: string): void {
  if (!PRESET_NAME_REGEX.test(name)) {
    throw new Error("invalid preset name");
  }
}

/**
 * List saved preset names (without `.json` extension) in `dir`.
 *
 * @param dir - Presets directory path.
 * @returns Sorted array of preset names.
 */
export async function listPresets(dir: string): Promise<string[]> {
  await mkdir(dir, { recursive: true });
  const entries = await readdir(dir);
  return entries
    .filter((file) => file.endsWith(".json"))
    .map((file) => file.slice(0, -5))
    .sort();
}

/**
 * Read and parse a named preset file from `dir`.
 *
 * @param dir - Presets directory path.
 * @param name - Valid preset identifier.
 * @returns Parsed {@link PresetFile}.
 */
export async function readPreset(dir: string, name: string): Promise<PresetFile> {
  assertValidPresetName(name);
  const raw = await readFile(join(dir, `${name}.json`), "utf8");
  return JSON.parse(raw) as PresetFile;
}

/**
 * Atomically write a named preset file using a `.tmp` file + `rename()`.
 *
 * @param dir - Presets directory path.
 * @param name - Valid preset identifier.
 * @param routes - Routes to store in the preset.
 */
export async function writePreset(
  dir: string,
  name: string,
  routes: PlaygroundRoute[],
): Promise<void> {
  assertValidPresetName(name);
  await mkdir(dir, { recursive: true });

  const payload: PresetFile = {
    name,
    routes,
    createdAt: new Date().toISOString(),
  };

  const targetPath = join(dir, `${name}.json`);
  const tmpPath = join(dir, `${name}.json.tmp`);
  await writeFile(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  await rename(tmpPath, targetPath);
}

/**
 * Delete a named preset file from `dir`.
 *
 * @param dir - Presets directory path.
 * @param name - Valid preset identifier.
 */
export async function deletePreset(dir: string, name: string): Promise<void> {
  assertValidPresetName(name);
  await unlink(join(dir, `${name}.json`));
}
