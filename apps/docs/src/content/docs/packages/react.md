---
title: "@cocpit/react"
description: StrictMode-safe and SSR-safe React bindings for @cocpit/sdk.
---

`@cocpit/react` (`0.1.0`, unpublished candidate) wraps `@cocpit/sdk` in a React context provider and memoized hooks without external state-library dependencies.

## Exported hooks and components

- `<CocpitProvider>`: initializes `init()` once on client mount and calls `destroy()` on unmount.
- `useCocpit()`: returns the active `CocpitClient` or throws outside `<CocpitProvider>`.
- `useTrack()`: returns a stable `(name, props?) => void` callback.
- `usePageview()`: fires a pageview once on mount and returns a manual trigger.
- `useIdentify()`: returns a stable `(id, traits?) => void` callback.
- `useToolRoute()`: derives `{ pathname, tool }` from `window.location.pathname`.

```tsx
import { CocpitProvider, useTrack } from "@cocpit/react";

export function AppRoot() {
  return (
    <CocpitProvider config={{ endpoint: "/api/cocpit/collect", tool: "demo" }}>
      <DemoButton />
    </CocpitProvider>
  );
}
```

See [React API](/reference/react-api/) for full examples.
