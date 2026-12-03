import type {
  ClickEvent,
  CocpitEvent,
  CustomEvent,
  ErrorEvent,
  PageviewEvent,
} from "@cocpit/types";
import { type ClientInitOptions, CocpitClient } from "./client";
import { log } from "./utils/logger";

export type { ClickEvent, CocpitEvent, CustomEvent, ErrorEvent, PageviewEvent };
export type { ClientInitOptions };
export { CocpitClient };

/** Current `@cocpit/sdk` version. */
export const version = "0.0.0";

let _client: CocpitClient | null = null;

function requireClient(action: string): CocpitClient | null {
  if (typeof window === "undefined") {
    log.info(`SSR no-op for ${action}()`);
    return null;
  }
  if (!_client) {
    throw new Error(`Cocpit SDK: call init() before ${action}()`);
  }
  return _client;
}

/**
 * Initialize the singleton {@link CocpitClient}.
 * Safe to call in SSR (returns a no-op stub when `window` is undefined).
 *
 * @param options - SDK initialization options.
 * @returns Initialized {@link CocpitClient} instance.
 */
export function init(options?: ClientInitOptions): CocpitClient {
  if (typeof window === "undefined") {
    log.info("SSR no-op for init()");
    return {
      init() {},
      track() {},
      identify() {},
      pageview() {},
      captureClick() {},
      captureError() {},
      flush: async () => {},
      destroy() {},
      get identity() {
        return null;
      },
    } as unknown as CocpitClient;
  }

  if (_client) {
    _client.destroy();
  }
  _client = new CocpitClient(options);
  _client.init();
  return _client;
}

/**
 * Track a custom event using the singleton client.
 *
 * @param name - Event name.
 * @param props - Optional custom event properties.
 */
export function track(name: string, props?: Record<string, unknown>): void {
  requireClient("track")?.track(name, props);
}

/**
 * Set session identity on the singleton client (in-memory only).
 *
 * @param id - User or entity identifier.
 * @param traits - Optional non-PII traits.
 */
export function identify(id: string, traits?: Record<string, unknown>): void {
  requireClient("identify")?.identify(id, traits);
}

/**
 * Capture a pageview using the singleton client.
 */
export function pageview(): void {
  requireClient("pageview")?.pageview();
}

/**
 * Force flush the singleton client's event queue.
 */
export async function flush(): Promise<void> {
  await requireClient("flush")?.flush();
}

/**
 * Destroy the singleton client and clear all listeners/timers.
 */
export function destroy(): void {
  if (_client) {
    _client.destroy();
    _client = null;
  }
}
