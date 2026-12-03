import type { CocpitConfig, RouteMatch } from "@cocpit/types";
import { type Engine, createEngine } from "../engine";

export type Adapter = "cloudflare" | "node" | "bun";

/**
 * Detect the current runtime adapter.
 */
export function detectAdapter(): Adapter {
  if (typeof (globalThis as { HTMLRewriter?: unknown }).HTMLRewriter !== "undefined") {
    return "cloudflare";
  }
  if (typeof (globalThis as { Bun?: unknown }).Bun !== "undefined") {
    return "bun";
  }
  return "node";
}

/**
 * Cloudflare Workers adapter entrypoint.
 */
export function createCloudflareWorker(config: CocpitConfig): {
  fetch(request: Request): Promise<Response>;
} {
  const engine: Engine = createEngine(config, { adapter: "cloudflare" });
  return {
    fetch: (request: Request) => engine.fetch(request),
  };
}

/**
 * Node adapter entrypoint (used by examples/node-express).
 */
export function createNodeHandler(config: CocpitConfig) {
  const engine = createEngine(config, { adapter: "node" });
  return engine;
}

/**
 * Bun adapter entrypoint.
 */
export function createBunHandler(config: CocpitConfig) {
  const engine = createEngine(config, { adapter: "bun" });
  return engine;
}

export type { RouteMatch };
