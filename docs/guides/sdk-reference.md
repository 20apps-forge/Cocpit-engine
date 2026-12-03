# SDK Reference

`@cocpit/sdk` exposes a singleton API, `CocpitClient`, and a browser IIFE global `window.Cocpit`. The current development version is 0.0.0; no publication is implied.

## Script tag (IIFE)

Serve the built IIFE at the chosen local or trusted asset URL.

```html
<script>
  window.__COCPIT__ = {
    endpoint: '/_cocpit/collect',
    tool: 'my-site',
    autoTrack: { pageview: true, click: false, error: false }
  };
</script>
<script src="/assets/cocpit-sdk.iife.js" defer></script>
```

## Module usage

```ts
import { init, track, flush, destroy } from '@cocpit/sdk';

init({ endpoint: '/_cocpit/collect', tool: 'my-site' });
track('custom-event', { foo: 'bar' });
await flush();
// On teardown:
destroy();
```

Public options include `endpoint`, `tool`, `sampleRate`, `autoTrack`, `debug`, and optional HMAC/transport overrides. `identify(id, traits)` uses in-memory identity. The SDK uses an internal queue with default batch size 20 and flush interval 5000 ms. Do not assume these are public client options.

## React

Use `CocpitProvider`, `useTrack`, `usePageview`, `useIdentify` and `useToolRoute`. SPA pageviews must be integrated by the host; automatic history patching is not implemented by the SDK.

## Events and privacy

- Pageview: initial tracking by default and manual `pageview()`.
- Click: opt-in; ignored/password elements are excluded.
- Error: opt-in; window error and unhandled rejection capture.
- Custom: `track(name, props)`.

Use a same-origin collector and avoid personal or sensitive data in custom event properties. Browser HMAC secrets are not an authentication boundary. See [SDK README](../../packages/sdk/README.md) and [security model](../../packages/core/SECURITY.md).
