import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const HERE = dirname(fileURLToPath(import.meta.url));
const BIN = resolve(HERE, "../../dist/index.js");

function runBin(
  args: string[],
  cwd: string,
): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolvePromise) => {
    const child = spawn(process.execPath, [BIN, ...args], { cwd });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => {
      stdout += String(d);
    });
    child.stderr.on("data", (d) => {
      stderr += String(d);
    });
    child.on("close", (code) => {
      resolvePromise({ code: code ?? 1, stdout, stderr });
    });
  });
}

describe("cocpit prepare (integration)", () => {
  it("writes wrangler.toml and src/worker.ts for --platform=cf", async () => {
    const dir = mkdtempSync(join(tmpdir(), "cocpit-prep-"));
    try {
      await runBin(["init", "--json", "--main-domain", "https://vib.tools"], dir);
      await runBin(["add-route", "/tools/grouper", "https://grouper.vib.tools"], dir);

      const res = await runBin(["prepare", "--platform=cf"], dir);
      expect(res.code).toBe(0);
      expect(res.stdout).toContain("Next: npx wrangler deploy");
      expect(existsSync(join(dir, "wrangler.toml"))).toBe(true);
      expect(existsSync(join(dir, "src/worker.ts"))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("exits 1 for unknown platform", async () => {
    const dir = mkdtempSync(join(tmpdir(), "cocpit-prep-bad-"));
    try {
      const res = await runBin(["prepare", "--platform=unknown"], dir);
      expect(res.code).toBe(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
