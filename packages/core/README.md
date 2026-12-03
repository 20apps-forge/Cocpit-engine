# @cocpit/core

The Cocpit engine — routes requests to upstream tools, proxies responses, and
rewrites HTML/CSS/JS so embedded tools work under a single origin.

## Usage

```ts
import { createEngine } from '@cocpit/core';
import type { CocpitConfig } from '@cocpit/types';

const config: CocpitConfig = {
  routes: [
    { path: '/tools/seo', target: 'https://seo.example.com' },
  ],
};

const engine = createEngine(config);

export default {
  fetch(request: Request) {
    return engine.fetch(request);
  },
};
```

## Adapters

- `cloudflare` — uses native `HTMLRewriter` (fastest on Workers)
- `node` — uses `cheerio` fallback
- `bun` — Bun-native fetch adapter
