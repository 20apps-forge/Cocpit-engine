# @cocpit/playground

Local dev playground for live-testing the Cocpit SDK.

- `index.html` — Vite entry page
- `src/main.ts` — starts a `CocpitTracker` against `/_cocpit/collect`

Run with `pnpm --filter @cocpit/playground dev` (port 5173). Exposes the
tracker on `window.__COCPIT_TRACKER__` for manual testing.
See `MANIFEST.md` for the file listing.
