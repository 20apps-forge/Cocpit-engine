# @cocpit/sdk

Dependency-free browser analytics SDK for Cocpit. Ships ESM, CJS, and auto-initializing IIFE bundles under 18 KB gzipped.

## Installation

### 1. npm / ESM

```bash
pnpm add @cocpit/sdk
```

### 2. `<script>` tag with `window.__COCPIT__`

```html
<script>
  window.__COCPIT__ = {
    endpoint: "/api/cocpit/collect",
    tool: "my-tool",
    autoTrack: { pageview: true, click: false, error: false }
  };
</script>
<script src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
```

### 3. `<script data-cocpit-tool="...">` attribute mode

```html
<script>
  window.__COCPIT__ = { endpoint: "/api/cocpit/collect" };
</script>
<script data-cocpit-tool="my-tool" src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
```

## Quickstart

### ESM

```ts
import { init, track, identify, flush, destroy } from "@cocpit/sdk";

init({ endpoint: "/api/cocpit/collect", tool: "grouper" });
track("group_created", { count: 5 });
identify("user_42", { plan: "pro" });
await flush();
destroy();
```

### Script tag (`window.Cocpit`)

```html
<button onclick="Cocpit.track('cta_click', { label: 'start' })">Start</button>
```

## API reference

| Function | Signature | Purpose | Example |
| --- | --- | --- | --- |
| `init` | `(options?: ClientInitOptions) => CocpitClient` | Initialize singleton client | `init({ endpoint: "/api/collect", tool: "seo" })` |
| `track` | `(name: string, props?: Record<string, unknown>) => void` | Record custom event | `track("export", { format: "csv" })` |
| `identify` | `(id: string, traits?: Record<string, unknown>) => void` | Set in-memory session identity | `identify("u_1", { tier: "pro" })` |
| `pageview` | `() => void` | Manually record pageview | `pageview()` |
| `flush` | `() => Promise<void>` | Force immediate batch send | `await flush()` |
| `destroy` | `() => void` | Remove listeners and stop timers | `destroy()` |

Note: `identify()` stores identity in memory only for the current session and does not automatically attach it to queued events.

## Config reference

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `endpoint` | `string` | required | Same-origin collector URL |
| `tool` | `string` | `"unknown"` | Tool identifier |
| `sampleRate` | `number` | `1` | Sampling rate (`0` to `1`) |
| `autoTrack.pageview` | `boolean` | `true` | Capture initial pageview on `init()` |
| `autoTrack.click` | `boolean` | `false` | Capture delegated clicks (skips `data-cocpit-ignore` and password inputs) |
| `autoTrack.error` | `boolean` | `false` | Capture `window` errors and unhandled rejections |
| `debug` | `boolean` | `false` | Enable console debug logging |
| `hmac` | `{ keyId, secret }` | — | Optional HMAC-SHA256 request signing (disables `sendBeacon`) |

## HMAC signing

When `hmac: { keyId, secret }` is configured, the SDK signs each `{ events }` JSON payload using Web Crypto (`HMAC-SHA256`), attaches `X-Cocpit-Signature`, `X-Cocpit-Timestamp`, and `X-Cocpit-Key-Id`, and sends via `fetch` instead of `sendBeacon`. Note that any secret placed in browser code can be extracted by an attacker — in-browser HMAC is defense-in-depth, not a cryptographic boundary. See [`packages/core/SECURITY.md`](../core/SECURITY.md) for the recommended same-origin server-proxy pattern.

## Event types

| Type | Trigger | Payload fields |
| --- | --- | --- |
| `pageview` | `init()` (if enabled) or `pageview()` | `title?`, `referrer?` |
| `click` | Delegated `document` click | `selector`, `text?` |
| `error` | `error` / `unhandledrejection` | `message`, `stack?`, `source?` |
| `custom` | `track(name, props)` | `name`, `props?` |

All events include `id`, `ts`, `tool`, `runtime: "browser"`, `url`, and `sessionId`.

## Privacy warning

`@cocpit/sdk` sets no cookies, performs no fingerprinting, and captures no PII by default. If you pass personal data inside `track()` properties, you are responsible for compliance and redaction.

## Size budget

Enforced via `size-limit`: IIFE (`dist/cocpit-sdk.iife.js`) `< 18 KB` gzipped; ESM (`dist/cocpit-sdk.js`) `< 15 KB` gzipped.
