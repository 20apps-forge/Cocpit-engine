import { z } from 'zod';
import type { CocpitConfig } from '@cocpit/types';

const rewriteSchema = z.object({
  assetBase: z.string().optional(),
  injectHead: z.array(z.string()).optional(),
  injectBody: z.array(z.string()).optional(),
  stripSelectors: z.array(z.string()).optional(),
});

const routeSchema = z.object({
  path: z.string().startsWith('/'),
  target: z.string().url(),
  rewrite: rewriteSchema.optional(),
});

const corsSchema = z.union([
  z.boolean(),
  z.object({
    origin: z.union([z.string(), z.array(z.string())]).optional(),
    methods: z.array(z.string()).optional(),
    headers: z.array(z.string()).optional(),
    credentials: z.boolean().optional(),
    maxAge: z.number().optional(),
  }),
]);

const middlewareSchema = z
  .object({
    cors: corsSchema.optional(),
    auth: z
      .object({
        header: z.string().optional(),
        token: z.union([z.string(), z.function()]).optional(),
      })
      .optional(),
    logger: z
      .union([
        z.boolean(),
        z.object({ format: z.enum(['json', 'pretty']).optional() }),
      ])
      .optional(),
  })
  .optional();

const sdkSchema = z
  .object({
    enabled: z.boolean().optional(),
    endpoint: z.string().optional(),
    siteKey: z.string().optional(),
    sampleRate: z.number().min(0).max(1).optional(),
    config: z.record(z.unknown()).optional(),
  })
  .optional();

export const cocpitConfigSchema = z.object({
  adapter: z.enum(['cloudflare', 'node', 'bun', 'deno']).optional(),
  routes: z.array(routeSchema).min(1),
  middleware: middlewareSchema,
  sdk: sdkSchema,
  name: z.string().optional(),
}) satisfies z.ZodType<CocpitConfig>;

export function parseConfig(input: unknown): CocpitConfig {
  return cocpitConfigSchema.parse(input) as CocpitConfig;
}

export function safeParseConfig(
  input: unknown,
): { success: true; data: CocpitConfig } | { success: false; error: z.ZodError } {
  const result = cocpitConfigSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data as CocpitConfig };
  }
  return { success: false, error: result.error };
}
