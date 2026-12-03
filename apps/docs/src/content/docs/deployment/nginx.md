---
title: Nginx
description: Standalone Nginx reverse-proxy configuration for Cocpit.
---

Use this Nginx configuration (mirrored from `examples/docker-vps/nginx/cocpit.conf`) when fronting a Cocpit Node server on a VPS.

## Configuration

```nginx
server {
  listen 80;
  server_name _;
  client_max_body_size 10m;

  location / {
    proxy_pass http://cocpit:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 30s;
  }
}
```

`proxy_set_header Host $host` and `X-Forwarded-Proto` ensure `createEngine()` receives the public domain and protocol for canonical URL generation. Terminate TLS in front via Certbot or Cloudflare. See [Docker & VPS](/deployment/docker-vps/).
