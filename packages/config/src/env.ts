/**
 * COCPIT_* environment variable overrides.
 * These are applied on top of file-based config by the loader.
 */
export const ENV_PREFIX = 'COCPIT_';

export const ENV_VARS = {
  ADAPTER: 'COCPIT_ADAPTER',
  SDK_ENDPOINT: 'COCPIT_SDK_ENDPOINT',
  SITE_KEY: 'COCPIT_SITE_KEY',
  LOG_LEVEL: 'COCPIT_LOG_LEVEL',
  PORT: 'COCPIT_PORT',
} as const;

export type EnvVarName = (typeof ENV_VARS)[keyof typeof ENV_VARS];
