---
title: Routing
description: Path resolution rules, prefix stripping, and longest-prefix-wins matching.
---

Cocpit matches incoming URL pathnames deterministically using pure string prefix matching with zero regular-expression ambiguity.

## Matching rules

`matchesPath(pathname, prefix)` returns `true` only when `pathname === prefix` or `pathname.startsWith(prefix + "/")`. Partial segment matches such as `/tools/grouper-x` against `/tools/grouper` return `false`.

`resolveRoute(pathname, routes)` sorts a shallow copy of `routes` by `path.length` descending so the longest matching prefix always wins without mutating the input array.

```ts
import { resolveRoute } from "@cocpit/core";

const routes = [
  { path: "/tools", target: "https://tools.vib.tools" },
  { path: "/tools/grouper", target: "https://grouper.vib.tools" },
];

const match = resolveRoute("/tools/grouper/app.js", routes);
// match.route.path === "/tools/grouper"
// match.forwardedPath === "/app.js"
```

## Prefix stripping

- When `route.stripPrefix !== false` (default), `stripPrefix()` removes the matched prefix (`/tools/grouper` -> `/`, `/tools/grouper/x` -> `/x`).
- When `route.stripPrefix === false`, `forwardedPath` keeps the full `pathname`.
- Unmatched paths return `null` from `resolveRoute()`, and `createEngine()` responds with `404` `{ error: "ROUTE_NOT_FOUND", path }`.

See [Core API](/reference/core-api/) and [Multiple Tools](/guides/multiple-tools/).
