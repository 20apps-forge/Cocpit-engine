# @cocpit/cli

Command-line tool for scaffolding and running Cocpit.

## Commands

- `cocpit init` — generate `cocpit.config.ts` (`-f` to overwrite)
- `cocpit add-route -p <path> -t <url>` — append a route to the config
- `cocpit dev -p <port>` — run the engine locally (node adapter)
- `cocpit deploy --target cloudflare|docker|vps` — deployment helpers

Templates live in `src/templates/`. See `MANIFEST.md` for the file listing.
