# docker/

Container assets for self-hosting Cocpit.

## Files

- `Dockerfile` — multi-stage build: deps → build → runner (node:20-slim)
- `docker-compose.yml` — single-service compose with `COCPIT_*` env vars and
  a read-only `cocpit.config.ts` mount

Usage: `docker compose -f docker/docker-compose.yml up -d --build`.
See `MANIFEST.md` for the file listing.
