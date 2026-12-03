import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { deletePreset, listPresets, readPreset, writePreset } from "../src/server/presets";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "cocpit-presets-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("presets", () => {
  it("lists empty dir, writes, reads, overwrites atomically, and deletes", async () => {
    expect(await listPresets(dir)).toEqual([]);

    await writePreset(dir, "demo", [{ path: "/tools/a", target: "https://a.example" }]);
    expect(await listPresets(dir)).toEqual(["demo"]);

    const loaded = await readPreset(dir, "demo");
    expect(loaded.routes).toEqual([{ path: "/tools/a", target: "https://a.example" }]);

    await writePreset(dir, "demo", [{ path: "/tools/b", target: "https://b.example" }]);
    const updated = await readPreset(dir, "demo");
    expect(updated.routes[0]?.path).toBe("/tools/b");

    await deletePreset(dir, "demo");
    expect(await listPresets(dir)).toEqual([]);
  });

  it("rejects path traversal and invalid preset names", async () => {
    await expect(readPreset(dir, "..")).rejects.toThrow("invalid preset name");
    await expect(readPreset(dir, "a/b")).rejects.toThrow("invalid preset name");
    await expect(writePreset(dir, "bad name", [])).rejects.toThrow("invalid preset name");
  });
});
