import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { Miniflare } from "miniflare";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE_ROOT = resolve(HERE, "../..");
const DIST_INDEX = resolve(CORE_ROOT, "dist/index.worker.js");
const WORKER_FILE = resolve(CORE_ROOT, "test/fixtures/rewriter-worker.mjs");

let mf: Miniflare | null = null;

/**
 * Return a Miniflare instance running `test/fixtures/rewriter-worker.mjs`
 * against the built `@cocpit/core` distribution.
 *
 * @returns Active {@link Miniflare} instance.
 */
export async function getMiniflare(): Promise<Miniflare> {
  if (mf) {
    return mf;
  }
  if (!existsSync(DIST_INDEX)) {
    throw new Error("Run pnpm --filter @cocpit/core build before parity tests.");
  }

  const bundle = await build({
    entryPoints: [WORKER_FILE],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    conditions: ["workerd", "worker", "browser"],
    mainFields: ["module", "main"],
    external: ["cheerio", "@hono/node-server"],
  });
  const script = bundle.outputFiles[0]?.text;
  if (!script) throw new Error("Worker bundle was not generated");
  mf = new Miniflare({
    modules: true,
    modulesRoot: CORE_ROOT,
    scriptPath: WORKER_FILE,
    script,
    modulesRules: [{ type: "ESModule", include: ["**/*.js", "**/*.mjs"] }],
    compatibilityDate: "2024-10-01",
    compatibilityFlags: ["nodejs_compat"],
  });

  return mf;
}

/**
 * Execute a single rewriter invocation inside Miniflare (`useNativeRewriter: true`)
 * and return the resulting body and headers.
 *
 * @param input - Fixture input payload and rewrite context.
 * @returns Rewritten body string and normalized headers map.
 */
export async function cfRewrite(input: {
  kind: "html" | "css" | "js";
  body: string;
  contentType: string;
  ctx: { publicPrefix: string; canonicalUrl: string };
}): Promise<{ body: string; headers: Record<string, string> }> {
  const instance = await getMiniflare();
  const res = await instance.dispatchFetch("http://localhost/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });

  const body = await res.text();
  const serialized = res.headers.get("x-rewritten-headers") ?? "{}";
  const headers = JSON.parse(serialized) as Record<string, string>;

  return { body, headers };
}

/**
 * Dispose the shared Miniflare instance. Call in `afterAll`.
 */
export async function disposeMiniflare(): Promise<void> {
  if (mf) {
    await mf.dispose();
    mf = null;
  }
}
