# node-express example

Run the Cocpit engine inside an Express server (node adapter).

## Files

- `src/index.ts` — Express app bridging Node req/res to the engine's `fetch()`
- `package.json` — scripts: `dev` (tsx watch), `start`

Run with `pnpm --filter @cocpit/example-node-express dev`.
See `MANIFEST.md` for the file listing.
