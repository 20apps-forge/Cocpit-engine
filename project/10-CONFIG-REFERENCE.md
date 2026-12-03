> Purpose: Full `cocpit.config.ts` reference — schema, options, defaults, examples.

# 10 — Config Reference

`cocpit.config.ts` is auto-discovered by cosmiconfig via `@cocpit/config`
(`loadConfig()` / `loadConfigOrNull()`) and validated with zod
(`CocpitConfigSchema`). Implementation: `packages/config/src/{schema,loader,env,define}.ts`.

## Top-level schema

```ts
import { defineConfig } from '@cocpit/config';

export default defineConfig({
  mainDomain: 'https://vib.tools',   // required — absolute URL
  routes: [ /* ToolRoute[] — min 1 */ ],
  sdk: { /* optional */ },
  meta: { /* optional */ },
});
```

## `mainDomain`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `mainDomain` | `string` (URL) | yes | Absolute URL of the main domain; canonical/redirect rewriting target |

## `ToolRoute`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `path` | `string` | yes | — | Public path on main domain; must start with `/` |
| `target` | `string` (URL) | yes | — | Absolute origin URL of the tool |
| `stripPrefix` | `boolean` | no | `true` | Strip `path` prefix before forwarding to `target` |
| `rewriteHtml` | `boolean` | no | `true` | Rewrite HTML/CSS/JS asset paths in the response |
| `label` | `string` | no | — | Human-readable label for docs/CLI |
| `rewriteCsp` | `boolean` | no | `false` | Opt-in CSP path rewriting |
| `cookies.mode` | `scoped / scoped-parent / passthrough` | no | `scoped` | Cookie domain policy |
| `cookies.parentDomain` | `string` | no | derived from mainDomain | Parent-domain override |

## `sdk` (`SdkOptions`)

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `endpoint` | `string` (min 1) | yes* | — | Same-origin collect path, e.g. `/api/cocpit/collect` |
| `sampleRate` | `number` 0–1 | no | `1` | Fraction of events sent |
| `autoTrack.pageview` | `boolean` | no | on | Auto pageview tracking |
| `autoTrack.click` | `boolean` | no | off | Opt-in auto click tracking |
| `autoTrack.error` | `boolean` | no | off | Opt-in auto error tracking |

*`sdk` itself is optional; if present, `endpoint` is required. These are SDK defaults, not automatic script injection. The host initializes the SDK explicitly. The engine mounts its integrated collector only when `onEvents` is supplied and the configured endpoint matches the request path.

## `meta`

| Field | Type | Description |
| --- | --- | --- |
| `meta` | `Record<string, string>` | Custom pass-through metadata |

## Discovered file names

Searched via cosmiconfig (`moduleName: 'cocpit'`):

- `package.json` (`cocpit` key)
- `.cocpitrc`, `.cocpitrc.{json,yaml,yml,js,cjs,ts}`
- `cocpit.config.{js,cjs,ts,json,yaml,yml}`

> `.mjs` variants are excluded — `cosmiconfigSync` cannot load ESM configs
> synchronously (see OQ-11).

## Environment overrides (`COCPIT_*`)

Applied by `applyEnvOverrides()` **before** zod validation:

| Variable | Overrides | Notes |
| --- | --- | --- |
| `COCPIT_MAIN_DOMAIN` | `mainDomain` | |
| `COCPIT_SDK_ENDPOINT` | `sdk.endpoint` | merges into existing `sdk` object |
| `COCPIT_ROUTES` | `routes` | JSON string replacing the whole array |

## Errors

- `loadConfig()` throws `CocpitConfigNotFoundError` when nothing is found.
- `loadConfigOrNull()` returns `null` instead.
- `parseConfig()` throws `Error` with a per-field issue list on invalid input.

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

Result: `vib.tools/tools/grouper` serves `grouper.vib.tools` natively;
`grouper.vib.tools` still works standalone; canonical = main-domain URL.
