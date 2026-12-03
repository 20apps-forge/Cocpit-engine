---
title: Docker & VPS
description: Self-host Cocpit on a VPS with Docker Compose and Nginx.
---

`examples/docker-vps/` pairs a multi-stage `node:20-alpine` image running `@cocpit/core/node` with an `nginx:1.27-alpine` reverse proxy.

## Build and run

Build from the repository root so the pnpm workspace context is available:

```bash
docker build -f examples/docker-vps/Dockerfile -t cocpit-example:local .
cd examples/docker-vps && docker compose up
```

## Compose snippet

```yaml
services:
  cocpit:
    build:
      context: ../..
      dockerfile: examples/docker-vps/Dockerfile
    ports:
      - "3000:3000"
  nginx:
    image: nginx:1.27-alpine
    depends_on: [cocpit]
    ports:
      - "8080:80"
    volumes:
      - ./nginx/cocpit.conf:/etc/nginx/conf.d/default.conf:ro
```

See [Nginx Configuration](/deployment/nginx/) and [Coolify Deployment](/deployment/coolify/).
