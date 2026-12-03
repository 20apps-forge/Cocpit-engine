/**
 * Structured logger interface consumed by the Cocpit engine.
 */
export interface Logger {
  /** Log an informational event. */
  info(msg: string, meta?: Record<string, unknown>): void;
  /** Log an error event. */
  error(msg: string, meta?: Record<string, unknown>): void;
}

/**
 * Silent logger used as the default when no logger is configured.
 */
export const noopLogger: Logger = {
  info() {},
  error() {},
};

/**
 * Create a lightweight structured console logger.
 * Never logs request bodies or cookies.
 *
 * @param prefix - Prefix prepended to log lines. Default: `"[cocpit]"`.
 * @returns A {@link Logger} writing JSON-formatted metadata to `console`.
 */
export function createConsoleLogger(prefix = "[cocpit]"): Logger {
  return {
    info(msg: string, meta?: Record<string, unknown>) {
      if (meta !== undefined) {
        console.log(`${prefix} ${msg} ${JSON.stringify(meta)}`);
      } else {
        console.log(`${prefix} ${msg}`);
      }
    },
    error(msg: string, meta?: Record<string, unknown>) {
      if (meta !== undefined) {
        console.error(`${prefix} ${msg} ${JSON.stringify(meta)}`);
      } else {
        console.error(`${prefix} ${msg}`);
      }
    },
  };
}
