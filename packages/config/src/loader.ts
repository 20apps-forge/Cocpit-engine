import { cosmiconfig } from 'cosmiconfig';
import type { CocpitConfig } from '@cocpit/types';
import { parseConfig } from './schema';

const MODULE_NAME = 'cocpit';

export interface LoadConfigOptions {
  /** Directory to search from. Defaults to process.cwd(). */
  searchFrom?: string;
}

/**
 * Auto-load cocpit.config.{ts,js,mjs,cjs,json} via cosmiconfig.
 * Also supports a `cocpit` key in package.json.
 */
export async function loadConfig(
  options: LoadConfigOptions = {},
): Promise<CocpitConfig | null> {
  const explorer = cosmiconfig(MODULE_NAME, {
    searchPlaces: [
      'package.json',
      `.${MODULE_NAME}rc`,
      `.${MODULE_NAME}rc.json`,
      `.${MODULE_NAME}rc.yaml`,
      `.${MODULE_NAME}rc.yml`,
      `.${MODULE_NAME}rc.ts`,
      `.${MODULE_NAME}rc.mts`,
      `.${MODULE_NAME}rc.js`,
      `.${MODULE_NAME}rc.mjs`,
      `${MODULE_NAME}.config.ts`,
      `${MODULE_NAME}.config.mts`,
      `${MODULE_NAME}.config.js`,
      `${MODULE_NAME}.config.mjs`,
      `${MODULE_NAME}.config.cjs`,
    ],
    loaders: {
      '.ts': async (filepath: string) => {
        const mod = (await import(filepath)) as Record<string, unknown>;
        return mod.default ?? mod;
      },
      '.mts': async (filepath: string) => {
        const mod = (await import(filepath)) as Record<string, unknown>;
        return mod.default ?? mod;
      },
    },
  });

  const result = await explorer.search(options.searchFrom ?? process.cwd());
  if (!result) return null;

  // Apply env overrides before validation
  const merged = applyEnvOverrides(result.config as Record<string, unknown>);
  return parseConfig(merged);
}

function applyEnvOverrides(config: Record<string, unknown>): Record<string, unknown> {
  const merged = { ...config };
  if (process.env.COCPIT_ADAPTER) {
    merged.adapter = process.env.COCPIT_ADAPTER;
  }
  if (process.env.COCPIT_SDK_ENDPOINT) {
    merged.sdk = {
      ...((merged.sdk as Record<string, unknown>) ?? {}),
      endpoint: process.env.COCPIT_SDK_ENDPOINT,
    };
  }
  if (process.env.COCPIT_SITE_KEY) {
    merged.sdk = {
      ...((merged.sdk as Record<string, unknown>) ?? {}),
      siteKey: process.env.COCPIT_SITE_KEY,
    };
  }
  return merged;
}
