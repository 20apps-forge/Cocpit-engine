# PHP Site Example

This example demonstrates integrating the `@cocpit/sdk` IIFE bundle into a plain PHP page (`index.php`) using `window.__COCPIT__` configuration and a minimal `collect.php` receiver that logs incoming event batches to `events.log`.

Run locally with `php -S localhost:8000` inside `examples/php-site/` and open `http://localhost:8000`. To test against a local SDK build instead of the placeholder CDN URL, run `pnpm --filter @cocpit/sdk build`, copy `packages/sdk/dist/cocpit-sdk.iife.js` into this folder, and update the `<script src>` in `index.php` (or point it to `https://cdn.vib.tools/cocpit-sdk.iife.js`).
