# Coolify Deployment Example

## What this example shows

This example demonstrates deploying Cocpit on a self-hosted Coolify PaaS instance using Docker Compose and Coolify's built-in Traefik reverse proxy with automatic Let's Encrypt TLS.

Coolify's default Traefik routing configuration strips path prefixes before forwarding requests to containers. Because Cocpit matches routes by full path prefix, you must enable the "Keep paths as-is" toggle in the Coolify UI so `/tools/grouper` reaches the engine intact.

## Prerequisites

- A self-hosted Coolify instance (see the official Coolify documentation)
- GitHub repository access connected in Coolify

## Steps

1. In the Coolify UI, go to **New Resource -> Docker Compose** and select this repository.
2. Set the Compose file path to `examples/coolify/docker-compose.yml`.
3. Configure the environment variables listed in `.env.example`.
4. Enable **Keep paths as-is** under **Advanced -> Proxy** (critical step).
5. Set `COOLIFY_FQDN` to the domain Cocpit will serve.
6. Deploy the resource.

## Verify

```bash
curl -s https://cocpit.example.com/tools/grouper | head
```

Confirm proxied HTML is returned with upstream tool headers intact.

## Why `keep_paths_as_is: true` is mandatory

Cocpit's router matches incoming request paths such as `/tools/grouper` against `cocpit.config.ts`. If Traefik strips the `/tools/grouper` prefix before forwarding, the engine receives `/` and returns `404 ROUTE_NOT_FOUND`.

## Troubleshooting

- **404 on `/tools/grouper`:** Confirm **Keep paths as-is** is enabled in Coolify's proxy settings.
- **502 Bad Gateway:** Confirm port `3000` is exposed in `docker-compose.yml` and the container health check passes.

## What this example does NOT show

> See [`/project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md) for what Cocpit deliberately does not do.
