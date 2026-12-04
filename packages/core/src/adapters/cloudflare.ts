import { type EngineOptions, createEngine } from "../engine";

/**
 * Cloudflare Worker entry helper. Returns a default export shape
 * that Wrangler expects: `{ fetch(request, env, ctx): Promise<Response> }`.
 * Enables the `ctx.waitUntil` hook to be used by the engine for logging.
 *
 * @param opts - Engine options.
 * @returns Cloudflare Worker fetch handler object.
 */
export function createWorkerHandler(opts: EngineOptions): {
  fetch(
    request: Request,
    env: unknown,
    ctx: { waitUntil(p: Promise<unknown>): void },
  ): Promise<Response>;
} {
  const app = createEngine(opts);

  return {
    async fetch(request: Request, _env: unknown, _ctx: { waitUntil(p: Promise<unknown>): void }) {
      return app.fetch(request);
    },
  };
}
