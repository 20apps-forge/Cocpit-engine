import type { CocpitConfig } from '@cocpit/types';
import { detectAdapter } from './adapters/node';
import type { Adapter } from './adapters/node';
import { createRouter } from './router';
import { createProxy } from './proxy';
import { applyCorsHeaders, handleCorsPreflight } from './middleware/cors';
import { checkAuth } from './middleware/auth';
import { createLogger } from './middleware/logger';

export interface Engine {
  /** Handle an incoming request. Returns a Response. */
  fetch(request: Request): Promise<Response>;
  /** The resolved config */
  readonly config: CocpitConfig;
  /** The detected runtime adapter */
  readonly adapter: string;
}

export interface EngineOptions {
  /** Force a specific adapter instead of auto-detection */
  adapter?: CocpitAdapterName;
}

export type CocpitAdapterName = CocpitConfig['adapter'];

/**
 * Create a Cocpit engine instance.
 *
 * @example
 * const engine = createEngine({
 *   routes: [{ path: '/tools/seo', target: 'https://seo.example.com' }],
 * });
 */
export function createEngine(
  config: CocpitConfig,
  options: EngineOptions = {},
): Engine {
  const adapterName = options.adapter ?? config.adapter ?? detectAdapter();
  const router = createRouter(config.routes);
  const proxy = createProxy({ adapter: adapterName, sdk: config.sdk });
  const logger =
    config.middleware?.logger === undefined || config.middleware.logger === false
      ? null
      : createLogger(
          typeof config.middleware.logger === 'object' ? config.middleware.logger : {},
        );

  const engine: Engine = {
    config,
    adapter: adapterName,
    async fetch(request: Request): Promise<Response> {
      const mw = config.middleware ?? {};

      // CORS preflight short-circuit
      if (mw.cors) {
        const preflight = handleCorsPreflight(request, mw.cors);
        if (preflight) return preflight;
      }

      // Auth gate
      if (mw.auth) {
        const denied = await checkAuth(request, mw.auth);
        if (denied) return denied;
      }

      const run = async (): Promise<Response> => {
        const match = router.match(new URL(request.url).pathname);
        if (!match) {
          return new Response('Not Found', { status: 404 });
        }
        return proxy.forward(request, match);
      };

      let response = logger ? await logger.wrap(request, run) : await run();

      // CORS headers on the way out
      if (mw.cors) {
        response = applyCorsHeaders(response, mw.cors, request);
      }

      return response;
    },
  };

  return engine;
}
