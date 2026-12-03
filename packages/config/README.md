# @cocpit/config

Config loading and validation for Cocpit: zod schema, cosmiconfig
auto-discovery, `defineConfig()` helper, and `COCPIT_*` env overrides.

## Usage

```ts
// cocpit.config.ts
import { defineConfig } from '@cocpit/config';

export default defineConfig({
  mainDomain: 'https://vib.tools',
  routes: [
    { path: '/tools/grouper', target: 'https://grouper.vib.tools' },
  ],
  sdk: { endpoint: '/api/cocpit/collect' },
});
```

```ts
// load it anywhere
import { loadConfig } from '@cocpit/config';
const config = loadConfig(); // throws CocpitConfigNotFoundError if missing
```

## Config schema

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mainDomain` | `string` (URL) | required | Absolute URL of the main domain |
| `routes` | `ToolRoute[]` (min 1) | required | Path → target mappings |
| `routes[].path` | `string` | required | Public path, must start with `/` |
| `routes[].target` | `string` (URL) | required | Absolute origin URL of the tool |
| `routes[].stripPrefix` | `boolean` | `true` | Strip `path` prefix before forwarding |
| `routes[].rewriteHtml` | `boolean` | `true` | Rewrite asset paths in responses |
| `routes[].label` | `string` | — | Human-readable label |
| `sdk.endpoint` | `string` | required if `sdk` set | Same-origin event collect path |
| `sdk.sampleRate` | `number` 0–1 | `1` | Event sampling rate |
| `sdk.autoTrack` | `{ pageview?, click?, error? }` | all on | Auto-track flags |
| `meta` | `Record<string, string>` | — | Custom pass-through metadata |

## Discovered file names

`cocpit.config.{ts,js,mjs,cjs,json,yaml,yml}`, `.cocpitrc`,
`.cocpitrc.{json,yaml,yml,js,mjs,cjs,ts}`, or a `cocpit` key in
`package.json`.

## Environment overrides

| Variable | Overrides |
| --- | --- |
| `COCPIT_MAIN_DOMAIN` | `mainDomain` |
| `COCPIT_SDK_ENDPOINT` | `sdk.endpoint` |
| `COCPIT_ROUTES` | entire `routes` array (JSON string) |

## Errors

- `loadConfig()` throws `CocpitConfigNotFoundError` when no config exists;
  use `loadConfigOrNull()` for a soft load.
- Validation failures throw an `Error` listing each invalid field.
