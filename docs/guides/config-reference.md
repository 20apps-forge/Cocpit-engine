# Config Reference

The current implementation is described by `packages/config/src/{schema,loader,env,define}.ts` and `packages/types/src/config.ts`. Use `defineConfig()` for typed validation or `loadConfig()` to discover and validate a file.

## Supported discovery

- `package.json` with the `cocpit` key.
- `.cocpitrc`, `.cocpitrc.{json,yaml,yml,js,cjs,ts}`.
- `cocpit.config.{js,cjs,ts,json,yaml,yml}`.

The synchronous loader intentionally excludes `.mjs`.

## Fields

| Field | Type | Required / behavior |
| --- | --- | --- |
| `mainDomain` | URL string | Required; public main domain |
| `routes` | `ToolRoute[]` | Required; at least one route |
| `routes[].path` | string | Required; starts with `/` |
| `routes[].target` | URL string | Required; configured upstream |
| `routes[].stripPrefix` | boolean | Optional; default true |
| `routes[].rewriteHtml` | boolean | Optional; default true; controls HTML/CSS/sourcemap rewriting on GET |
| `routes[].rewriteCsp` | boolean | Optional; default false |
| `routes[].cookies.mode` | scoped / scoped-parent / passthrough | Optional; default scoped |
| `routes[].cookies.parentDomain` | string | Optional override for scoped-parent |
| `routes[].label` | string | Optional |
| `sdk.endpoint` | nonempty string | Required when sdk is present; use a same-origin path |
| `sdk.sampleRate` | number, 0–1 | Optional; SDK default 1 |
| `sdk.autoTrack.pageview` | boolean | Optional; SDK default true |
| `sdk.autoTrack.click`, `sdk.autoTrack.error` | boolean | Optional; SDK defaults false (opt-in) |
| `meta` | Record<string, string> | Optional |

The engine's collector needs an explicit `onEvents` callback or a separately mounted `createCollector()`. SDK host initialization is explicit; the config does not inject a script or implement generic auth/CORS middleware. The schema validates URL syntax; trusted upstream target selection remains an operator responsibility.

## Environment overrides

Applied before validation:

| Variable | Overrides |
| --- | --- |
| `COCPIT_MAIN_DOMAIN` | `mainDomain` |
| `COCPIT_SDK_ENDPOINT` | `sdk.endpoint` |
| `COCPIT_ROUTES` | JSON replacing the routes array |

See [project config reference](../../project/10-CONFIG-REFERENCE.md) and [core security model](../../packages/core/SECURITY.md).
