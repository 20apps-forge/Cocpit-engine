---
title: Troubleshooting
description: Common symptoms, root causes, and fixes when running Cocpit.
---

Use this table to diagnose common routing, rewriting, and proxy issues.

| Symptom | Cause | Fix |
| --- | --- | --- |
| `404 ROUTE_NOT_FOUND` on `/tools/<name>` | Prefix stripped by upstream proxy (e.g. Coolify Traefik) or route not in config | Enable **Keep paths as-is** in Coolify or add route to `cocpit.config.ts` |
| `502` or `PROXY_UPSTREAM_ERROR` | Upstream origin unreachable or container port mismatch | Verify `target` URL and exposed port `3000` |
| Wrong `<link rel="canonical">` domain | `mainDomain` set to `localhost` or wrong host | Set `mainDomain` to production origin in `cocpit.config.ts` |
| Asset `404` for JS-loaded `/assets/...` | Dynamic JS `import()` / `fetch()` paths are not rewritten | Configure tool `basePath` or serve assets relative to route |
| Double-prefixed asset URL | Manually prefixed URL inside tool + `rewriteHtml` enabled | Leave tool URLs root-relative or set `rewriteHtml: false` |
| Login cookies fail across domains | Cookie `Domain` scoped to upstream origin | Wait for Phase 12 cookie scoping or use same-origin auth |
| HTML/CSS not rewritten | Upstream sent `content-encoding: gzip` or `br` | Disable upstream compression or defer to Phase 11 decompression |
| AdSense not showing on proxied page | Missing canonical or blocked `ads.txt` on `mainDomain` | Host `ads.txt` on `mainDomain` and verify `<link rel="canonical">` |

```bash
curl -sI http://localhost:3000/tools/grouper
```

See [Rewriter Limitations](/limitations/rewriter-limitations/) and [Coolify Deployment](/deployment/coolify/).
