import { z } from "zod";

/**
 * Zod schema for a single path -> target route mapping.
 * Mirrors `ToolRoute` in `@cocpit/types`.
 */
export const ToolRouteSchema = z.object({
  path: z.string().startsWith("/").describe("Public path on the main domain."),
  target: z.string().url().describe("Absolute origin URL of the tool."),
  stripPrefix: z
    .boolean()
    .optional()
    .describe("Strip the public route prefix before forwarding. Default: true."),
  rewriteHtml: z.boolean().optional().describe("Rewrite HTML and asset paths. Default: true."),
  rewriteCsp: z
    .boolean()
    .optional()
    .describe("Rewrite Content-Security-Policy path sources for this route. Default: false."),
  cookies: z
    .object({
      mode: z
        .enum(["scoped", "scoped-parent", "passthrough"])
        .optional()
        .describe("Cookie domain scoping mode. Default: scoped."),
      parentDomain: z
        .string()
        .optional()
        .describe("Parent domain used when mode is scoped-parent."),
    })
    .optional()
    .describe("Cookie domain scoping policy for Set-Cookie headers."),
  label: z.string().optional().describe("Human-readable route label."),
});

/** Zod schema for collector HMAC verification configuration. */
export const CollectorHmacSchema = z.object({
  keyId: z.string().min(1).describe("Key identifier included in X-Cocpit-Key-Id."),
  secret: z
    .string()
    .min(16)
    .describe("At least 16 bytes recommended. Prefix 0x, base64:, or base64url: for encoding."),
  maxAgeSec: z
    .number()
    .int()
    .positive()
    .optional()
    .describe("Maximum allowed age of a signed payload in seconds. Default: 300."),
});

/** Zod schema for SDK options embedded in the config. */
export const SdkOptionsSchema = z.object({
  endpoint: z.string().min(1).describe("Same-origin SDK collection endpoint."),
  sampleRate: z.number().min(0).max(1).optional().describe("Event sampling rate from 0 to 1."),
  autoTrack: z
    .object({
      pageview: z.boolean().optional(),
      click: z.boolean().optional(),
      error: z.boolean().optional(),
    })
    .optional()
    .describe("Automatic pageview, click, and error capture flags."),
});

/** Zod schema for the full cocpit.config.ts payload. */
export const CocpitConfigSchema = z.object({
  mainDomain: z.string().url().describe("Absolute URL of the main domain."),
  routes: z.array(ToolRouteSchema).min(1).describe("Public path to upstream route mappings."),
  sdk: SdkOptionsSchema.optional(),
  meta: z.record(z.string()).optional().describe("Optional string metadata passed to tools."),
});

/** Raw input shape accepted by `defineConfig()` / config files. */
export type CocpitConfigInput = z.input<typeof CocpitConfigSchema>;

/** Validated output shape produced by parsing. */
export type CocpitConfigParsed = z.output<typeof CocpitConfigSchema>;

/**
 * Validate an unknown value against {@link CocpitConfigSchema}.
 *
 * @param input - Raw config object (from a config file or `defineConfig`).
 * @returns The parsed, typed config.
 * @throws {Error} With a per-field issue list when validation fails.
 */
export function parseConfig(input: unknown): CocpitConfigParsed {
  const result = CocpitConfigSchema.safeParse(input);
  if (result.success) {
    return result.data;
  }
  const issues = result.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid Cocpit configuration:\n${issues}`);
}
