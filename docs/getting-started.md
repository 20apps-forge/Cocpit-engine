# Getting Started

## Installation

```bash
pnpm add @cocpit/core @cocpit/config
```

## Minimal setup

1. Create `cocpit.config.ts`:

```ts
import { defineConfig } from '@cocpit/config';

export default defineConfig({
  routes: [
    { path: '/tools/seo', target: 'https://seo.example.com' },
  ],
});
```

2. Create the engine:

```ts
import { createEngine } from '@cocpit/core';
import config from './cocpit.config';

const engine = createEngine(config);
```

3. Deploy to your target — see `docs/deployment/`.
