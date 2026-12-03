# @cocpit/types

Shared TypeScript types for Cocpit — the single source of truth for
`CocpitConfig`, `ToolRoute`, SDK events, and tool metadata.

Every other `@cocpit/*` package imports its contract types from here, so a
change in this package is a change to the whole platform. It contains **zero
runtime code and zero dependencies** — types only.

```ts
import type { CocpitConfig, CocpitEvent } from '@cocpit/types';
```

See `MANIFEST.md` for the file listing.
