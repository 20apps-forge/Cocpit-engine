import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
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

describe("cocpit init (integration)", () => {
  it("creates cocpit.config.ts and refuses overwrite without --force", async () => {
    const dir = mkdtempSync(join(tmpdir(), "cocpit-init-"));
    try {
      const first = await runBin(["init", "--main-domain", "https://vib.tools"], dir);
      expect(first.code).toBe(0);
      expect(first.stdout).toContain("Created cocpit.config.ts");
      expect(existsSync(join(dir, "cocpit.config.ts"))).toBe(true);
      expect(readFileSync(join(dir, "cocpit.config.ts"), "utf8")).toContain("https://vib.tools");

      const second = await runBin(["init"], dir);
      expect(second.code).toBe(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
