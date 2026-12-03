---
title: Config Reference
description: Auto-generated reference for cocpit.config.ts from @cocpit/config Zod schemas.
---

<!-- GENERATED FILE — do not edit by hand. -->
<!-- Source: packages/config/src/schema.ts -->
<!-- Regenerate: pnpm --filter @cocpit-docs/docs generate:reference -->

Configuration is authored via `defineConfig()` in `cocpit.config.ts` and validated at load time by `@cocpit/config`.

## `CocpitConfig`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `mainDomain` | `string` | Yes | — | Absolute URL of the main domain used for canonical links. |
| `routes` | `array` | Yes | — | Non-empty array of `ToolRoute` mappings. |
| `sdk` | `object` | No | — | Optional `SdkOptions` shared across tools. |
| `meta` | `Record<string, string>` | No | — | Optional map of custom pass-through metadata. |

## `ToolRoute`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `path` | `string` | Yes | — | Public path on the main domain. |
| `target` | `string` | Yes | — | Absolute origin URL of the tool. |
| `stripPrefix` | `boolean` | No | `true` | Strip `path` prefix before forwarding to `target`. |
| `rewriteHtml` | `boolean` | No | `true` | Rewrite HTML/CSS/sourcemap responses on this route. |
| `label` | `string` | No | — | Optional human-readable label. |

## `SdkOptions`

| Field | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `endpoint` | `string` | Yes | — | Same-origin event collector endpoint path. |
| `sampleRate` | `number` | No | `1` | Sampling rate between `0` and `1`. |
| `autoTrack` | `object` | No | `{ pageview: true }` | Flags for automatic `pageview`, `click`, and `error` capture. |

## Example

```ts
import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [
    { path: "/tools/grouper", target: "https://grouper.vib.tools", label: "Grouper" },
  ],
  sdk: {
    endpoint: "/api/cocpit/collect",
    sampleRate: 1,
    autoTrack: { pageview: true, click: false, error: false },
  },
});
```

See also [`@cocpit/config`](/packages/config/) and [`@cocpit/types`](/packages/types/).
