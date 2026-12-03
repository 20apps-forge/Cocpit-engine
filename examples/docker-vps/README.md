# Docker / VPS Example

## What this example shows

This example demonstrates a self-hosted VPS deployment running `@cocpit/core/node` inside a multi-stage `node:20-alpine` Docker container behind an Nginx reverse proxy (`nginx:1.27-alpine`).

Nginx forwards traffic on port `8080` to the Cocpit Node service on port `3000` with `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto` headers preserved, while TLS termination is configured separately by the operator.

## Prerequisites

- Docker 24+
- Docker Compose v2

## Build and Run

Build the image from the **repository root** (required for the pnpm workspace context):

```bash
docker build -f examples/docker-vps/Dockerfile -t cocpit-example:local .
```

Start both services with Compose:

```bash
cd examples/docker-vps && docker compose up
```

## Verify

```bash
curl -s http://localhost:8080/tools/grouper | head
curl -sI http://localhost:8080/tools/grouper
```

Confirm `content-type: text/html` and proxied HTML rendered under `localhost:8080`.

## Production notes

- Put real TLS in front using Nginx with Certbot, Caddy, or a Cloudflare Tunnel.
- Replace `GROUPER_ORIGIN` with your tool's real upstream origin.
- Treat `nginx/cocpit.conf` as a starting point; add caching, rate limiting, and access logs in production.

## What this example does NOT show

> See [`/project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md) for what Cocpit deliberately does not do.
