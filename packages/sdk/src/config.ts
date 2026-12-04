import type { SdkOptions } from "@cocpit/types";
import type { TransportHmac } from "./transport";

/**
 * Fully resolved SDK configuration.
 */
export interface ResolvedSdkConfig extends Required<Pick<SdkOptions, "endpoint">> {
  /** Sampling rate between 0 and 1. Default: `1`. */
  sampleRate: number;
  /** Automatic event capture flags. */
  autoTrack: { pageview: boolean; click: boolean; error: boolean };
  /** Enable verbose console debug logging. Default: `false`. */
  debug: boolean;
  /** Tool identifier attached to every event. Default: `"unknown"`. */
  tool: string;
  /** Same-origin collector endpoint URL. */
  endpoint: string;
  /** Optional HMAC signing configuration. */
  hmac?: TransportHmac;
}

/** Input flags can be partial; resolved flags are always complete. */
export type SdkConfigInput = Omit<Partial<ResolvedSdkConfig>, "autoTrack"> & {
  autoTrack?: Partial<ResolvedSdkConfig["autoTrack"]>;
};

/**
 * Resolve SDK config from (in priority order):
 * 1. `init(options)` argument
 * 2. `window.__COCPIT__` global
 * 3. Safe defaults
 *
 * Throws if `endpoint` is missing or `sampleRate` is outside `[0, 1]`.
 *
 * @param options - Explicit options passed to `init()`.
 * @param global - Optional window-like object carrying `__COCPIT__`.
 * @returns Resolved SDK configuration.
 */
export function resolveConfig(
  options?: SdkConfigInput,
  global?: Window & { __COCPIT__?: SdkConfigInput },
): ResolvedSdkConfig {
  const win =
    global ??
    (typeof window !== "undefined"
      ? (window as Window & { __COCPIT__?: SdkConfigInput })
      : undefined);
  const g = win?.__COCPIT__;

  const endpoint = options?.endpoint ?? g?.endpoint ?? "";
  if (!endpoint) {
    throw new Error("Cocpit SDK: 'endpoint' is required");
  }

  const sampleRate = options?.sampleRate ?? g?.sampleRate ?? 1;
  if (Number.isNaN(sampleRate) || sampleRate < 0 || sampleRate > 1) {
    throw new Error("Cocpit SDK: 'sampleRate' must be between 0 and 1");
  }

  const hmac = options?.hmac ?? g?.hmac;

  return {
    endpoint,
    sampleRate,
    autoTrack: {
      pageview: options?.autoTrack?.pageview ?? g?.autoTrack?.pageview ?? true,
      click: options?.autoTrack?.click ?? g?.autoTrack?.click ?? false,
      error: options?.autoTrack?.error ?? g?.autoTrack?.error ?? false,
    },
    debug: options?.debug ?? g?.debug ?? false,
    tool: options?.tool ?? g?.tool ?? "unknown",
    ...(hmac !== undefined ? { hmac } : {}),
  };
}
