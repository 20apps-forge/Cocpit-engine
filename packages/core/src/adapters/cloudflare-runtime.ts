/**
 * Minimal HTMLRewriter-compatible shim.
 * On Cloudflare Workers the global HTMLRewriter is provided by the runtime;
 * this file is replaced by the real global in worker builds.
 */
export const HTMLRewriter: typeof globalThis.HTMLRewriter =
  (globalThis as { HTMLRewriter?: typeof globalThis.HTMLRewriter }).HTMLRewriter ??
  (class {
    on(): this {
      return this;
    }
    transform(response: Response): Response {
      return response;
    }
  } as unknown as typeof globalThis.HTMLRewriter);
