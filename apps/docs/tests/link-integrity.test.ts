import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(HERE, "../dist");

function walkHtml(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...walkHtml(full));
    } else if (entry.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

function targetExists(rawUrl: string, currentFile: string): boolean {
  const clean = rawUrl.split("#")[0]?.split("?")[0] ?? "";
  if (!clean) {
    return true;
  }

  const resolved = clean.startsWith("/")
    ? join(DIST_DIR, clean)
    : resolve(dirname(currentFile), clean);

  if (existsSync(resolved) && statSync(resolved).isFile()) {
    return true;
  }
  if (existsSync(`${resolved}.html`)) {
    return true;
  }
  if (existsSync(join(resolved, "index.html"))) {
    return true;
  }
  return false;
}

describe("docs link integrity", () => {
  it("resolves every internal href and src in dist/", () => {
    expect(existsSync(DIST_DIR)).toBe(true);
    const files = walkHtml(DIST_DIR);
    expect(files.length).toBeGreaterThan(0);

    const broken: string[] = [];
    const attrRegex = /(?:href|src)="([^"]+)"/g;

    for (const file of files) {
      const html = readFileSync(file, "utf8");
      for (const match of html.matchAll(attrRegex)) {
        const url = match[1];
        if (!url) {
          continue;
        }
        if (
          url.startsWith("http://") ||
          url.startsWith("https://") ||
          url.startsWith("mailto:") ||
          url.startsWith("data:") ||
          url.startsWith("#")
        ) {
          continue;
        }
        if (!targetExists(url, file)) {
          broken.push(`${file}: ${url}`);
        }
      }
    }

    expect(broken).toEqual([]);
  });
});
