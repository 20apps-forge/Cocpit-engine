---
title: React API
description: Public API reference for @cocpit/react hooks and CocpitProvider.
---

`@cocpit/react` (`0.1.0`, unpublished candidate) provides StrictMode-safe and SSR-safe React bindings over `@cocpit/sdk`.

## `<CocpitProvider>` and `useCocpit()`

```tsx
import { CocpitProvider, useCocpit } from "@cocpit/react";

export function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <CocpitProvider config={{ endpoint: "/api/cocpit/collect", tool: "demo" }}>
      {children}
    </CocpitProvider>
  );
}

function Status() {
  const client = useCocpit();
  return <span>{client.identity?.id ?? "anonymous"}</span>;
}
```

## `useTrack()`, `usePageview()`, `useIdentify()`, `useToolRoute()`

```tsx
import { useIdentify, usePageview, useToolRoute, useTrack } from "@cocpit/react";

export function ToolToolbar() {
  const track = useTrack();
  const triggerPageview = usePageview();
  const identify = useIdentify();
  const { pathname, tool } = useToolRoute();

  return (
    <div>
      <span>{tool ?? pathname}</span>
      <button type="button" onClick={() => track("click_toolbar")}>Track</button>
      <button type="button" onClick={() => triggerPageview()}>Pageview</button>
      <button type="button" onClick={() => identify("u_1")}>Identify</button>
    </div>
  );
}
```

All hooks short-circuit safely during SSR and guard `init()` / `pageview()` with `useRef` under React 18+ StrictMode. See [`@cocpit/react`](/packages/react/).
