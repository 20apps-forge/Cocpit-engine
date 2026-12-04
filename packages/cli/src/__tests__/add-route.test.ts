import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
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

describe("cocpit add-route (integration)", () => {
  it("appends a route to cocpit.config.ts", async () => {
    const dir = mkdtempSync(join(tmpdir(), "cocpit-route-"));
    try {
      await runBin(["init"], dir);
      const res = await runBin(
        ["add-route", "/tools/grouper", "https://grouper.vib.tools", "--label", "Grouper"],
        dir,
      );
      expect(res.code).toBe(0);
      expect(res.stdout).toContain("Added route /tools/grouper -> https://grouper.vib.tools");
      const content = readFileSync(join(dir, "cocpit.config.ts"), "utf8");
      expect(content).toContain("/tools/grouper");
      expect(content).toContain("https://grouper.vib.tools");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
