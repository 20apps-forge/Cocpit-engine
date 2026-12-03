> Purpose: Runnable examples per platform — Worker, Node, Next.js, Docker/VPS, Coolify, PHP, Python/Flask.

# 12 — Examples

All snippets assume `@cocpit/config` + `@cocpit/core` installed (or the
repo's workspace). Repo copies live in `examples/` — keep them in sync.

## Implementation status

| Example | Location | Status |
| --- | --- | --- |
| Cloudflare Worker | `examples/cloudflare-worker` | Implemented in phase-02 |
| Node.js | `examples/node-express` | Implemented in phase-02 (extended in phase-06) |
| PHP site | `examples/php-site` | Implemented in phase-03 |
| Next.js App Router | `examples/nextjs-app` | Implemented in phase-08 |
| Docker / VPS + Nginx | `examples/docker-vps` | Implemented in phase-08 |
| Coolify (Traefik) | `examples/coolify` | Implemented in phase-08 |
| Docs site (Astro Starlight) | `apps/docs` | Implemented in phase-09 |
| Playground | `apps/playground` | Implemented in phase-10 |
| Dashboard | `apps/dashboard` | Implemented in phase-13 |

## 1. Cloudflare Worker (primary)

See `examples/cloudflare-worker/README.md`.

## 2. Node.js

See `examples/node-express/README.md`.

## 3. Docker / VPS

See `examples/docker-vps/README.md`.

## 4. Coolify

See `examples/coolify/README.md`.

## 5. Next.js (App Router + `@cocpit/react`)

See `examples/nextjs-app/README.md`.

## 6. PHP site

See `examples/php-site/README.md`.

## 7. Python / Flask

```html
<!-- templates/base.html — before </body> -->
<script>
  window.__COCPIT__ = { endpoint: '/api/cocpit/collect', tool: 'flask-app' };
</script>
<script src="https://cdn.vib.tools/cocpit-sdk.iife.js" defer></script>
```
