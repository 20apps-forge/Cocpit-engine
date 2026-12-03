# @cocpit/types

Shared TypeScript types used by every other `@cocpit/*` package.

## Contents

- `src/config.ts` — `CocpitConfig`, routes, rewrite options, middleware, SDK config
- `src/events.ts` — `CocpitEvent` and per-type payloads (pageview, click, error, custom)
- `src/tool.ts` — `ToolRoute`, `RouteMatch`, proxy request/response types

No runtime code — types only. Build with `pnpm --filter @cocpit/types build`.
See `MANIFEST.md` for the file listing.
