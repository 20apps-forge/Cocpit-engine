# @cocpit/sdk

Browser tracking SDK — pageviews, clicks, errors, and custom events.

## Builds (via tsup)

- `dist/cocpit-sdk.esm.js` — ESM
- `dist/cocpit-sdk.cjs` — CommonJS
- `dist/cocpit-sdk.iife.js` — `<script>` tag auto-init (reads `window.__COCPIT__`)
- `dist/cocpit-sdk.d.ts` — types

## Contents

- `src/tracker.ts` — `CocpitTracker` main class
- `src/queue.ts` — event batching
- `src/transport.ts` — sendBeacon/fetch delivery
- `src/config.ts` — `window.__COCPIT__` reader
- `src/events/` — pageview, click, error, custom trackers
- `src/auto.ts` — IIFE auto-init entry

See `MANIFEST.md` for the file listing.
