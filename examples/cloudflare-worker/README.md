# cloudflare-worker example

Deploy Cocpit on Cloudflare Workers.

## Files

- `src/index.ts` — worker entrypoint (loads config, creates engine)
- `cocpit.config.ts` — routes, middleware, SDK settings
- `wrangler.toml` — Wrangler config
- `package.json` — scripts: `dev` (wrangler dev), `deploy` (wrangler deploy)

Deploy with `pnpm --filter @cocpit/example-cloudflare-worker deploy`.
Requires `CLOUDFLARE_API_TOKEN` for CI deploys. See `MANIFEST.md`.
