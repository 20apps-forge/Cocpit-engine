import { log } from "./utils/logger";

/**
 * Options for {@link sendEvents}.
 */
export interface TransportOptions {
  /** Collector endpoint URL (should be same-origin). */
  endpoint: string;
  /** Max wait for `fetch` in ms. Default: `8000`. */
  timeoutMs?: number;
  /** Optional `fetch` override (for tests). */
  fetchImpl?: typeof fetch;
  /** Optional `sendBeacon` override (for tests). */
  sendBeaconImpl?: (url: string, data: Blob | string) => boolean;
}

function isCrossOrigin(endpoint: string): boolean {
  if (typeof window === "undefined" || !window.location) {
    return false;
  }
  if (!endpoint.startsWith("http://") && !endpoint.startsWith("https://")) {
    return false;
  }
  try {
    return new URL(endpoint).origin !== window.location.origin;
  } catch {
    return false;
  }
}

async function attemptFetch(
  fetchFn: typeof fetch,
  endpoint: string,
  body: string,
  keepalive: boolean,
  timeoutMs: number,
  crossOrigin: boolean,
): Promise<boolean> {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => {
        controller.abort();
      }, timeoutMs)
    : null;

  try {
    const init: RequestInit = {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive,
      ...(crossOrigin ? { credentials: "omit" as RequestCredentials } : {}),
      ...(controller ? { signal: controller.signal } : {}),
    };
    const res = await fetchFn(endpoint, init);
    return res.ok;
  } catch {
    return false;
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
}

/**
 * Send a batch of events to the collector endpoint.
 * Attempts in order:
 * 1. `navigator.sendBeacon` (fire-and-forget, works during page unload)
 * 2. `fetch` with `keepalive: true`
 * 3. `fetch` without `keepalive`
 *
 * Never throws.
 *
 * @param events - Batch of events to send.
 * @param opts - Transport options.
 * @returns `true` if any transport succeeded, `false` otherwise.
 */
export async function sendEvents(events: unknown[], opts: TransportOptions): Promise<boolean> {
  if (events.length === 0) {
    return true;
  }

  const body = JSON.stringify({ events });
  const timeoutMs = opts.timeoutMs ?? 8000;
  const crossOrigin = isCrossOrigin(opts.endpoint);

  if (crossOrigin) {
    log.warn("Cross-origin endpoint detected; omitting credentials", opts.endpoint);
  }

  const beaconFn =
    opts.sendBeaconImpl ??
    (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function"
      ? navigator.sendBeacon.bind(navigator)
      : undefined);

  if (beaconFn) {
    try {
      const data =
        typeof Blob !== "undefined"
          ? new Blob([body], { type: "application/json" })
          : body;
      if (beaconFn(opts.endpoint, data)) {
        return true;
      }
    } catch {
      // Fall through to fetch
    }
  }

  const fetchFn = opts.fetchImpl ?? (typeof fetch === "function" ? fetch : undefined);
  if (!fetchFn) {
    return false;
  }

  if (await attemptFetch(fetchFn, opts.endpoint, body, true, timeoutMs, crossOrigin)) {
    return true;
  }

  return attemptFetch(fetchFn, opts.endpoint, body, false, timeoutMs, crossOrigin);
}
