# Config Reference

`cocpit.config.ts` is loaded via cosmiconfig — supported names include
`cocpit.config.{ts,js,mjs,cjs}`, `.cocpitrorc.*`, and a `cocpit` key in
`package.json`.

## Fields

| Field | Type | Description |
| --- | --- | --- |
| `adapter` | `'cloudflare' \| 'node' \| 'bun' \| 'deno'` | Runtime adapter. Auto-detected when omitted. |
| `routes` | `CocpitRoute[]` | Upstream routes (min 1). |
| `routes[].path` | `string` | Path prefix, must start with `/`. |
| `routes[].target` | `string` | Upstream URL. |
| `routes[].rewrite` | `RewriteOptions` | Asset rewriting rules. |
| `middleware` | `object` | `cors`, `auth`, `logger`. |
| `sdk` | `object` | Browser SDK injection settings. |
| `name` | `string` | Project name. |

## Environment overrides

| Variable | Overrides |
| --- | --- |
| `COCPIT_ADAPTER` | `adapter` |
| `COCPIT_SDK_ENDPOINT` | `sdk.endpoint` |
| `COCPIT_SITE_KEY` | `sdk.siteKey` |
| `COCPIT_PORT` | dev server port |
| `COCPIT_LOG_LEVEL` | logger verbosity |
