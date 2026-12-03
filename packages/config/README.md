# @cocpit/config

Configuration loading and validation for Cocpit.

## Contents

- `src/schema.ts` — zod schema + `parseConfig`/`safeParseConfig`
- `src/loader.ts` — cosmiconfig auto-loader (`cocpit.config.*`, `.cocpitrorc`, package.json key)
- `src/define.ts` — `defineConfig()` helper for config files
- `src/env.ts` — `COCPIT_*` environment variable overrides

Used by the CLI, examples, and any consumer that loads `cocpit.config.ts`.
See `MANIFEST.md` for the file listing.
