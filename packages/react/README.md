# @cocpit/react

Idiomatic React bindings for `@cocpit/sdk`. StrictMode-safe, SSR-safe, and zero external state-library dependencies.

## Install

```bash
pnpm add @cocpit/react @cocpit/sdk react
```

## Examples

### Next.js App Router

```tsx
// app/providers.tsx
"use client";

import { CocpitProvider } from "@cocpit/react";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CocpitProvider config={{ endpoint: "/api/cocpit/collect", tool: "my-tool" }}>
      {children}
    </CocpitProvider>
  );
}
```

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { Providers } from "./providers";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

```tsx
// app/template.tsx
"use client";

import { usePageview } from "@cocpit/react";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const triggerPageview = usePageview();

  useEffect(() => {
    triggerPageview();
  }, [pathname, triggerPageview]);

  return <>{children}</>;
}
```

### Next.js Pages Router

```tsx
// pages/_app.tsx
import { CocpitProvider } from "@cocpit/react";
import type { AppProps } from "next/app";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <CocpitProvider config={{ endpoint: "/api/cocpit/collect", tool: "my-tool" }}>
      <Component {...pageProps} />
    </CocpitProvider>
  );
}
```

### React + Vite SPA

```tsx
// src/main.tsx
import { CocpitProvider } from "@cocpit/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CocpitProvider config={{ endpoint: "/api/cocpit/collect", tool: "vite-app" }}>
      <App />
    </CocpitProvider>
  </StrictMode>,
);
```

## API reference

| Hook / Component | Signature | Purpose | When to use |
| --- | --- | --- | --- |
| `<CocpitProvider>` | `(props: CocpitProviderProps) => JSX.Element` | Initializes SDK at app root and cleans up on unmount | Wrap root app tree |
| `useCocpit` | `() => CocpitClient` | Returns active `CocpitClient`; throws outside provider | Direct client access |
| `useTrack` | `() => (name, props?) => void` | Stable custom-event tracker | Button clicks, custom actions |
| `usePageview` | `() => () => void` | Fires pageview on mount and returns manual trigger | Page mounts and router changes |
| `useIdentify` | `() => (id, traits?) => void` | Stable in-memory session identifier | After user login/session setup |
| `useToolRoute` | `() => ToolRouteInfo` | Derives `{ pathname, tool }` from URL | Tool-aware UI rendering |

## SSR notes

All hooks check `typeof window === "undefined"` and short-circuit safely during server rendering. `<CocpitProvider>` renders `children` unchanged on the server and initializes `@cocpit/sdk` only inside `useEffect` on the client.

## StrictMode notes

`<CocpitProvider>` and `usePageview()` guard initialization with `useRef` so React 18+ StrictMode double-renders do not double-initialize the SDK or fire duplicate initial pageviews.

## What this package does NOT do

`@cocpit/react` does not provide iframes, `<ToolFrame>` wrappers, React Native bindings, or server-side database persistence — see [`project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md).
