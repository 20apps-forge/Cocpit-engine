---
title: Coolify
description: Deploy Cocpit on Coolify with Traefik and Keep paths as-is enabled.
---

`examples/coolify/` deploys Cocpit on a self-hosted Coolify instance using Docker Compose and Coolify's built-in Traefik proxy.

## Critical requirement: Keep paths as-is

Coolify's Traefik proxy strips path prefixes by default. You must enable **Keep paths as-is** under **Advanced -> Proxy** in the Coolify UI so `/tools/grouper` reaches the Cocpit engine intact.

## Steps

1. In Coolify, select **New Resource -> Docker Compose** and choose your repository.
2. Set Compose file path to `examples/coolify/docker-compose.yml`.
3. Configure `COOLIFY_FQDN`, `MAIN_DOMAIN`, and `GROUPER_ORIGIN`.
4. Enable **Keep paths as-is** (`keep_paths_as_is: true` in `coolify.yml`).
5. Deploy and verify `https://<COOLIFY_FQDN>/tools/grouper`.

```yaml
# examples/coolify/coolify.yml
app:
  name: cocpit-example
  type: docker-compose
  ports_exposes: "3000"
  keep_paths_as_is: true
```

See [Docker & VPS](/deployment/docker-vps/) and [Troubleshooting](/guides/troubleshooting/).
