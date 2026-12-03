/**
 * `COCPIT_*` environment variable overrides.
 *
 * Supported variables:
 * - `COCPIT_MAIN_DOMAIN` — overrides `mainDomain`
 * - `COCPIT_SDK_ENDPOINT` — overrides `sdk.endpoint`
 * - `COCPIT_ROUTES` — JSON string replacing the whole `routes` array
 *
 * All reads happen inside functions and are guarded for non-Node runtimes.
 * Env values are never logged.
 */

function getEnv(name: string): string | undefined {
  if (typeof process === "undefined" || !process.env) {
    return undefined;
  }
  return process.env[name];
}

/**
 * Merge `COCPIT_*` env vars into a raw config object.
 *
 * @param input - Raw config value (typically the object returned by
 *   cosmiconfig before validation).
 * @returns A new object with env overrides applied. Returns `input`
 *   unchanged (same reference) when no relevant env var is set.
 */
export function applyEnvOverrides(input: unknown): unknown {
  const mainDomain = getEnv("COCPIT_MAIN_DOMAIN");
  const sdkEndpoint = getEnv("COCPIT_SDK_ENDPOINT");
  const routesJson = getEnv("COCPIT_ROUTES");

  if (!mainDomain && !sdkEndpoint && !routesJson) {
    return input;
  }

  const base: Record<string, unknown> =
    typeof input === "object" && input !== null ? { ...(input as Record<string, unknown>) } : {};

  if (mainDomain) {
    base.mainDomain = mainDomain;
  }

  if (routesJson) {
    // Throws SyntaxError on malformed JSON — surfaced to the caller.
    base.routes = JSON.parse(routesJson);
  }

  if (sdkEndpoint) {
    const existing =
      typeof base.sdk === "object" && base.sdk !== null
        ? (base.sdk as Record<string, unknown>)
        : {};
    base.sdk = { ...existing, endpoint: sdkEndpoint };
  }

  return base;
}
