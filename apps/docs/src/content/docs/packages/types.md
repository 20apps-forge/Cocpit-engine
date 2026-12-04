---
title: "@cocpit/types"
description: Shared zero-dependency TypeScript contracts for all Cocpit packages.
---

`@cocpit/types` (`0.1.0`, unpublished candidate) is the leaf package in the Cocpit monorepo. It exports TypeScript interfaces and discriminated unions only, with zero runtime code and zero dependencies.

## Key types

- **Configuration:** `CocpitConfig`, `ToolRoute`, `SdkOptions`
- **Events:** `RuntimeKind`, `BaseEvent`, `PageviewEvent`, `ClickEvent`, `ErrorEvent`, `CustomEvent`, `CocpitEvent`
- **Tool metadata:** `ToolMeta`, `ToolContext`

```ts
import type { CocpitConfig, CocpitEvent, ToolRoute } from "@cocpit/types";

const route: ToolRoute = {
  path: "/tools/grouper",
  target: "https://grouper.vib.tools",
};
```

See [Config Reference](/reference/config-reference/) and [Architecture](/contributing/architecture/).
