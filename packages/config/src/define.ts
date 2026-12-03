import type { CocpitConfigInput } from "./schema";

/**
 * Identity helper for `cocpit.config.ts` — gives full editor autocomplete
 * and type-checking when authoring config files.
 *
 * @example
 * export default defineConfig({
 *   mainDomain: 'https://vib.tools',
 *   routes: [{ path: '/tools/grouper', target: 'https://grouper.vib.tools' }],
 * });
 */
export function defineConfig(config: CocpitConfigInput): CocpitConfigInput {
  return config;
}
