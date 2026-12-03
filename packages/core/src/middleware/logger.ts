import type { LoggerOptions } from '@cocpit/types';

export interface LogEntry {
  level: 'info' | 'warn' | 'error';
  method: string;
  path: string;
  status: number;
  durationMs: number;
  timestamp: string;
}

/**
 * Create a request logger middleware.
 * Returns a wrapper that logs request/response pairs.
 */
export function createLogger(options: LoggerOptions = {}) {
  const format = options.format ?? 'json';

  function log(entry: LogEntry) {
    if (format === 'json') {
      console.log(JSON.stringify(entry));
    } else {
      console.log(
        `[cocpit] ${entry.method} ${entry.path} ${entry.status} ${entry.durationMs}ms`,
      );
    }
  }

  return {
    log,
    /** Wrap a handler to time and log requests */
    async wrap(
      request: Request,
      handler: () => Promise<Response>,
    ): Promise<Response> {
      const start = Date.now();
      const url = new URL(request.url);
      try {
        const response = await handler();
        log({
          level: response.status >= 500 ? 'error' : 'info',
          method: request.method,
          path: url.pathname,
          status: response.status,
          durationMs: Date.now() - start,
          timestamp: new Date().toISOString(),
        });
        return response;
      } catch (err) {
        log({
          level: 'error',
          method: request.method,
          path: url.pathname,
          status: 500,
          durationMs: Date.now() - start,
          timestamp: new Date().toISOString(),
        });
        throw err;
      }
    },
  };
}
