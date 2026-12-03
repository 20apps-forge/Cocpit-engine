import type { CocpitConfig } from '@cocpit/types';
import { parseConfig } from './schema';

/**
 * Identity helper that gives type inference and validation for
 * cocpit.config.ts files.
 *
 * @example
 * export default defineConfig({
 *   routes: [{ path: '/tools/seo', target: 'https://seo.example.com' }],
 * });
 */
export function defineConfig(config: CocpitConfig): CocpitConfig {
  return parseConfig(config) as CocpitConfig;
}
