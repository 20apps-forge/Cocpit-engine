# SDK Reference

`@cocpit/sdk` tracks pageviews, clicks, and errors in the browser.

## Script tag (IIFE)

```html
<script>
  window.__COCPIT__ = { siteKey: 'my-site', endpoint: '/_cocpit/collect' };
</script>
<script src=".../cocpit-sdk.iife.js" defer></script>
```

## Module usage

```ts
import { CocpitTracker } from '@cocpit/sdk';

const tracker = new CocpitTracker({
  endpoint: '/_cocpit/collect',
  siteKey: 'my-site',
  batchSize: 20,
  flushInterval: 5000,
});
tracker.start();
tracker.track('custom-event', { foo: 'bar' });
```

## React

```tsx
import { CocpitProvider, useTrack } from '@cocpit/react';
```

## Event types

- `pageview` — initial load + SPA navigations
- `click` — delegated click capture with CSS selector path
- `error` — `window.onerror` + unhandled rejections
- `custom` — via `tracker.track(name, payload)`
