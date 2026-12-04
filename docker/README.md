# docker/

Container assets for self-hosting Cocpit.

## Files

- `Dockerfile` — multi-stage build: build → runner (node:20-slim)
- `docker-compose.yml` — single-service compose with `COCPIT_*` env vars and
  a read-only TypeScript config mount (defaults to the included Docker/VPS example; override `COCPIT_CONFIG_PATH` with your own existing config). The root image runs the mounted config through tsx and built workspace dependencies.

Usage: `docker compose -f docker/docker-compose.yml up -d --build`.
See `MANIFEST.md` for the file listing.
