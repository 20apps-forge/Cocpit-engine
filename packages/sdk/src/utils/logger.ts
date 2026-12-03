let debugEnabled = false;

/**
 * Internal SDK logger. Silent by default.
 * Enable via `window.__COCPIT__.debug = true` or `init({ debug: true })`.
 */
export const log: {
  setDebug(enabled: boolean): void;
  info(msg: string, ...args: unknown[]): void;
  warn(msg: string, ...args: unknown[]): void;
} = {
  setDebug(enabled: boolean) {
    debugEnabled = enabled;
  },
  info(msg: string, ...args: unknown[]) {
    if (debugEnabled) {
      console.info(`[cocpit] ${msg}`, ...args);
    }
  },
  warn(msg: string, ...args: unknown[]) {
    if (debugEnabled) {
      console.warn(`[cocpit] ${msg}`, ...args);
    }
  },
};
