# scripts/

Repo-level automation scripts.

## Files

- `build-sdk-cdn.ts` — builds `@cocpit/sdk` and copies CDN-ready bundles
  (esm/cjs/iife/d.ts) to `public/cdn/` (`pnpm sdk:cdn`)
- `publish.sh` — builds all packages and publishes via changesets
  (`pnpm release`)

Run from the repo root. See `MANIFEST.md` for the file listing.
