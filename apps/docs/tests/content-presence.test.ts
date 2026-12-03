import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const HERE = dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = resolve(HERE, "../src/content/docs");

const REQUIRED_PAGES = [
  "index.mdx",
  "why-cocpit.md",
  "getting-started/installation.md",
  "getting-started/first-route.md",
  "getting-started/quickstart-cloudflare.md",
  "concepts/how-it-works.md",
  "concepts/routing.md",
  "concepts/rewriting.md",
  "concepts/sdk-collector.md",
  "packages/core.md",
  "packages/config.md",
  "packages/sdk.md",
  "packages/react.md",
  "packages/cli.md",
  "packages/types.md",
  "reference/config-reference.md",
  "reference/core-api.md",
  "reference/sdk-api.md",
  "reference/react-api.md",
  "reference/cli-reference.md",
  "deployment/cloudflare-workers.md",
  "deployment/docker-vps.md",
  "deployment/coolify.md",
  "deployment/nginx.md",
  "guides/migrating-a-tool.md",
  "guides/multiple-tools.md",
  "guides/troubleshooting.md",
  "limitations/rewriter-limitations.md",
  "contributing/development.md",
  "contributing/architecture.md",
];

const FORBIDDEN_PATTERNS = [/todo/i, /\btbd\b/i, /coming soon/i, /under construction/i];

describe("docs content presence", () => {
  it("contains all 30 required documentation pages with >= 20 lines each", () => {
    for (const rel of REQUIRED_PAGES) {
      const full = resolve(DOCS_DIR, rel);
      expect(existsSync(full), `Missing page: ${rel}`).toBe(true);
      const content = readFileSync(full, "utf8");
      const lines = content.split("\n").length;
      expect(lines, `Page too short (${lines} lines): ${rel}`).toBeGreaterThanOrEqual(20);

      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(content, `Forbidden placeholder in ${rel}`).not.toMatch(pattern);
      }
    }
  });

  it("includes generated-file header in reference/config-reference.md", () => {
    const content = readFileSync(resolve(DOCS_DIR, "reference/config-reference.md"), "utf8");
    expect(content).toContain("<!-- GENERATED FILE — do not edit by hand. -->");
    expect(content).toContain("<!-- Source: packages/config/src/schema.ts -->");
  });
});
