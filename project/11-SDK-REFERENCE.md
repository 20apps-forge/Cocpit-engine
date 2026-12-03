> Purpose: `@cocpit/sdk` authoritative API reference — init, track, identify, events, builds.

# 11 — SDK Reference

`@cocpit/sdk` is a dependency-free browser analytics SDK. Ships ESM, CJS, and auto-initializing IIFE builds (`< 15 KB` gzipped hard budget).

## Installation & modes

1. **npm / ESM:** `pnpm add @cocpit/sdk`
2. **`<script>` tag with `window.__COCPIT__`:** configure `window.__COCPIT__` before loading `cocpit-sdk.iife.js`.
3. **`<script data-cocpit-tool="...">`:** attribute fallback for tool identification on `<script>` tags.

## Public API

| Function | Signature | Purpose |
| --- | --- | --- |
| `init` | `(options?: ClientInitOptions) => CocpitClient` | Initialize singleton client (SSR-safe no-op when `window` is undefined) |
| `track` | `(name: string, props?: Record<string, unknown>) => void` | Record custom event |
| `identify` | `(id: string, traits?: Record<string, unknown>) => void` | Set in-memory session identity |
| `pageview` | `() => void` | Capture pageview for current URL |
| `flush` | `() => Promise<void>` | Force immediate queue flush |
| `destroy` | `() => void` | Remove listeners and stop timers |

Also exports `CocpitClient`, `version`, and event types from `@cocpit/types`.

## Config options (`ResolvedSdkConfig`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `endpoint` | `string` | required | Same-origin collector URL |
| `tool` | `string` | `"unknown"` | Tool identifier |
| `sampleRate` | `number` | `1` | Sampling rate (`0`–`1`) |
| `autoTrack.pageview` | `boolean` | `true` | Auto-capture initial pageview |
| `autoTrack.click` | `boolean` | `false` | Delegated click tracking |
| `autoTrack.error` | `boolean` | `false` | `window` error + `unhandledrejection` tracking |
| `debug` | `boolean` | `false` | Console debug logging |

## Events

| Type | Trigger | Payload |
| --- | --- | --- |
| `pageview` | `init()` or `pageview()` | `{ title?, referrer? }` |
| `click` | Delegated `document` click | `{ selector, text? }` |
| `error` | `error` / `unhandledrejection` | `{ message, stack?, source? }` |
| `custom` | `track(name, props)` | `{ name, props? }` |

All events include `id`, `ts`, `tool`, `runtime: "browser"`, `url`, and `sessionId` (stored in `sessionStorage` under `cocpit:sid`, or in-memory fallback).

## Privacy & transport

- Transport order: `navigator.sendBeacon` -> `fetch(..., { keepalive: true })` -> `fetch(...)`.
- Never throws into host page; no cookies, no `localStorage`, no fingerprinting, no PII capture.
