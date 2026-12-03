> Purpose: Runnable examples per platform — Worker, Node/Express, Docker, Coolify, Next.js, PHP, Python/Flask.

# 12 — Examples

All snippets assume `@cocpit/config` + `@cocpit/core` installed (or the
repo's workspace). Repo copies live in `examples/` — keep them in sync.

## 1. Cloudflare Worker (primary)

```ts
// src/index.ts
import { loadConfig } from '@cocpit/config';
import { createEngine } from '@cocpit/core';

export default {
  async fetch(request: Request) {
    const config = await loadConfig();
    if (!config) return new Response('No cocpit.config found', { status: 500 });
    return createEngine(config, { adapter: 'cloudflare' }).fetch(request);
  },
};
```

```toml
# wrangler.toml
name = "my-cockpit"
main = "src/index.ts"
compatibility_date = "2024-12-01"
```

## 2. Node + Express

```ts
// src/index.ts
import express from 'express';
import { loadConfig } from '@cocpit/config';
import { createEngine } from '@cocpit/core';

const app = express();
const engine = createEngine((await loadConfig())!, { adapter: 'node' });

app.use(async (req, res) => {
  const url = `http://${req.headers.host}${req.url}`;
  const response = await engine.fetch(new Request(url, {
    method: req.method,
    headers: req.headers as HeadersInit,
    body: ['GET', 'HEAD'].includes(req.method) ? null : req,
    // @ts-expect-error duplex required for streaming request bodies
    duplex: 'half',
  }));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
});

app.listen(3000);
```

Run: `node --import tsx src/index.ts` or build then `node dist/index.js`.

## 3. Docker / VPS

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY . .
RUN npm ci && npm run build
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

Put the Express (or plain `node:http`) server from example 2 inside.
Compose + nginx templates: `docker/` and `infrastructure/`.

## 4. Coolify

```yaml
# coolify compose service
environment:
  COCPIT_ADAPTER: node
  COCPIT_SDK_ENDPOINT: /api/cocpit/collect
volumes:
  - ./cocpit.config.ts:/app/cocpit.config.ts:ro
```

Full guide: `infrastructure/coolify/deployment.md`.

## 5. Next.js (tool side — SDK only)

```tsx
// app/layout.tsx
import { CocpitProvider } from '@cocpit/react';

export default function RootLayout({ children }) {
  return (
    <html><body>
      <CocpitProvider config={{ endpoint: '/api/cocpit/collect', siteKey: 'my-app' }}>
        {children}
      </CocpitProvider>
    </body></html>
  );
}
```

```ts
// any component
'use client';
import { useTrack } from '@cocpit/react';
const track = useTrack();
track('signup', { plan: 'pro' });
```

## 6. PHP site

```php
<!-- before </body> -->
<script>
  window.__COCPIT__ = { endpoint: '/api/cocpit/collect', siteKey: 'php-site' };
</script>
<script src="https://cdn.example.com/cocpit-sdk.iife.js" defer></script>
```

## 7. Python / Flask

```python
# templates/base.html — before </body>
<script>
  window.__COCPIT__ = { endpoint: '/api/cocpit/collect', siteKey: 'flask-app' };
</script>
<script src="https://cdn.example.com/cocpit-sdk.iife.js" defer></script>
```

No Python SDK exists — the IIFE bundle is the integration surface for
non-JS ecosystems.
