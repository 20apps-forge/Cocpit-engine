> Purpose: Complete `cocpit.config.ts` reference — schema, options, defaults, examples.

# 10 — Config Reference

`cocpit.config.ts` is auto-discovered by cosmiconfig (see
[08-ARCHITECTURE.md](./08-ARCHITECTURE.md)) and validated with zod.

## Top-level schema

```ts
import { defineConfig } from '@cocpit/config';

export default defineConfig({
  mainDomain: 'https://vib.tools',   // canonical/main domain (see OQ-1)
  adapter: 'cloudflare',             // optional: cloudflare|node|bun|deno
  routes: [ /* Route[] — min 1 */ ],
  middleware: { /* optional */ },
  sdk: { /* optional */ },
  name: 'my-cockpit',                // optional project name
});
```

## `Route`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `path` | `string` | yes | — | URL prefix, must start with `/`. Longest prefix wins. |
| `target` | `string` (URL) | yes | — | Upstream origin the request proxies to. |
| `rewrite` | `RewriteOptions` | no | — | Per-route rewrite behavior. |

## `RewriteOptions`

| Field | Type | Description |
| --- | --- | --- |
| `assetBase` | `string` | Base path prepended to rewritten asset URLs |
| `injectHead` | `string[]` | Raw HTML injected before `</head>` |
| `injectBody` | `string[]` | Raw HTML injected before `</body>` |
| `stripSelectors` | `string[]` | CSS selectors whose elements are removed |

## `middleware`

| Field | Type | Description |
| --- | --- | --- |
| `cors` | `boolean \| CorsOptions` | CORS handling (preflight + headers) |
| `auth` | `AuthOptions` | Bearer token or async verifier on the engine |
| `logger` | `boolean \| { format }` | Request logging (`json` or `pretty`) |

`CorsOptions`: `origin`, `methods`, `headers`, `credentials`, `maxAge`.
`AuthOptions`: `header` (default `authorization`), `token` (string or
`(token) => boolean | Promise<boolean>`).

## `sdk`

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Auto-inject SDK into proxied HTML |
| `endpoint` | `string` | `/_cocpit/collect` | Same-origin collect endpoint |
| `siteKey` | `string` | — | Public site identifier attached to events |
| `sampleRate` | `number` (0–1) | `1` | Event sampling rate |
| `config` | `Record<string, unknown>` | — | Extra keys exposed on `window.__COCPIT__` |

## Environment overrides (`COCPIT_*`)

| Variable | Overrides |
| --- | --- |
| `COCPIT_ADAPTER` | `adapter` |
| `COCPIT_SDK_ENDPOINT` | `sdk.endpoint` |
| `COCPIT_SITE_KEY` | `sdk.siteKey` |
| `COCPIT_PORT` | dev server port |
| `COCPIT_LOG_LEVEL` | logger verbosity |

## Canonical example

```ts
import { defineConfig } from '@cocpit/config';

export default defineConfig({
  mainDomain: 'https://vib.tools',
  routes: [
    { path: '/tools/grouper', target: 'https://grouper.vib.tools' },
    { path: '/tools/html',    target: 'https://html.vibid.my' },
  ],
  sdk: { endpoint: '/api/cocpit/collect' },
});
```

Results: `vib.tools/tools/grouper` serves `grouper.vib.tools` natively;
`grouper.vib.tools` still works standalone; canonical = main-domain URL.

See [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md) OQ-1 for the `mainDomain`
field status.
