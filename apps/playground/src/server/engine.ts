import { createEngine } from "@cocpit/core";
import type { CocpitConfig } from "@cocpit/types";

/**
 * Route entry managed inside the Playground UI.
 */
export interface PlaygroundRoute {
  /** Public path prefix starting with `"/"`. */
  path: string;
  /** Upstream origin URL. */
  target: string;
  /** Optional display label. */
  label?: string;
}

/**
 * Build a fresh Cocpit Hono engine from the current playground routes.
 *
 * @param opts - `mainDomain` and active `routes`.
 * @returns Configured Hono engine instance.
 */
export function buildEngine(opts: {
  mainDomain: string;
  routes: PlaygroundRoute[];
}): ReturnType<typeof createEngine> {
  const config: CocpitConfig = {
    mainDomain: opts.mainDomain,
    routes: opts.routes.map((r) => ({
      path: r.path,
      target: r.target,
      ...(r.label !== undefined ? { label: r.label } : {}),
    })),
  };

  return createEngine({ config, runtime: "node" });
}
