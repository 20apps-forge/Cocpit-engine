> Purpose: `@cocpit/sdk` public API reference — init, track, identify, events, builds.

# 11 — SDK Reference

`@cocpit/sdk` is a dependency-free browser tracker. Three builds: ESM, CJS,
IIFE (auto-init via `window.__COCPIT__`). IIFE must stay **< 15 KB gzipped**.

## Public API

### `CocpitTracker`

```ts
import { CocpitTracker } from '@cocpit/sdk';

const tracker = new CocpitTracker({
  endpoint: '/api/cocpit/collect', // same-origin collect URL
  siteKey: 'my-site',
  sampleRate: 1,                   // 0..1
  batchSize: 20,
  flushInterval: 5000,
});

tracker.start();   // attach listeners
tracker.stop();    // detach + final flush
tracker.track('custom-name', { any: 'payload' });
tracker.identify({ userId: 'u_123', plan: 'pro' }); // see OQ-3
```

### Module functions

| Export | Purpose |
| --- | --- |
| `CocpitTracker` | Main class (above) |
| `EventQueue` | Batching queue (used internally; exported for tests) |
| `sendEvents` | Transport: `sendBeacon` → `fetch keepalive` fallback |
| `readConfig` | Reads `window.__COCPIT__` |

## Events

| Type | Trigger | Payload |
| --- | --- | --- |
| `pageview` | load + SPA navigations (`pushState`/`replaceState`/`popstate`) | `{ title, path }` |
| `click` | delegated click capture | `{ selector, text?, tag? }` |
| `error` | `window.onerror` + `unhandledrejection` | `{ message, source?, lineno?, colno?, stack? }` |
| `custom` | `tracker.track(name, payload)` | `{ name, payload? }` |

All events carry: `id` (uuid), `type`, `timestamp`, `url`, `referrer?`,
`siteKey?`, `data`.

## IIFE / script-tag usage (PHP, Python, static)

```html
<script>
  window.__COCPIT__ = {
    endpoint: '/api/cocpit/collect',
    siteKey: 'my-site',
  };
</script>
<script src="https://cdn.example.com/cocpit-sdk.iife.js" defer></script>
```

The IIFE auto-starts on load and flushes on `pagehide`.

## `window.__COCPIT__` shape

```ts
interface CocpitWindowConfig {
  enabled?: boolean;        // default true
  endpoint?: string;
  siteKey?: string;
  sampleRate?: number;
  trackOptions?: TrackOptions; // batchSize, flushInterval, endpoint, enabled
}
```

## Guarantees

- Never throws into the host page — transport errors are swallowed.
- No cookies, no PII beyond URL/referrer unless `identify` is called.
- Same-origin endpoint → zero CORS.
