# @cocpit/cli

Zero-external-dependency CLI for scaffolding `cocpit.config.*`, adding tool routes, running a local dev server, and preparing platform deployment files. Templates are bundled directly as raw text via `tsup` (`loader: { ".tpl": "text" }`).

## Install

```bash
pnpm add -D @cocpit/cli
# or run via:
npx @cocpit/cli --help
```

## Commands

### `cocpit init`

Scaffold `cocpit.config.ts` (or `cocpit.config.json`) in the current directory.

- Flags: `--ts` (default), `--json`, `--main-domain <url>` (default `https://example.com`), `--force`, `--quiet`, `--verbose`

```bash
cocpit init --main-domain https://vib.tools
```

Sample output:

```text
Created cocpit.config.ts
Next: run `cocpit add-route /tools/example https://example.tools` to add a tool
```

### `cocpit add-route <path> <target>`

Append a route to the nearest `cocpit.config.ts` or `cocpit.config.json`. Note: `insertRouteIntoTS` uses a lightweight regex/bracket-balancing heuristic and does not deduplicate routes.

- Flags: `--label <text>`, `--quiet`, `--verbose`

```bash
cocpit add-route /tools/grouper https://grouper.vib.tools --label Grouper
```

Sample output:

```text
Added route /tools/grouper -> https://grouper.vib.tools
```

### `cocpit dev`

Load `cocpit.config.*` and start the local Node server via `serveNode()`.

- Flags: `--port <n>` (default `3000`), `--host <h>` (default `0.0.0.0`), `--quiet`, `--verbose`

```bash
cocpit dev --port 3000
```

Sample output:

```text
Cocpit dev server listening on http://0.0.0.0:3000
  /tools/grouper -> https://grouper.vib.tools
```

### `cocpit prepare --platform=<cf|node|docker|nginx>`

Generate deployment files for the target platform without executing any deploy commands.

- Flags: `--platform <cf|node|docker|nginx>` (required), `--force`, `--quiet`, `--verbose`

```bash
cocpit prepare --platform=cf
```

Sample output:

```text
Created wrangler.toml and src/worker.ts
Next: npx wrangler deploy
```

## What `prepare` does NOT do

`cocpit prepare` only writes configuration and container/edge files to disk and prints the next command for you to run manually. It never executes `wrangler`, `docker`, `nginx`, or any remote deployment or publishing tool.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Success |
| `1` | User error (invalid flags, missing config, overwrite refused) |
| `2` | Internal error (prints stack trace when `--verbose` is set) |

## Manual alternatives

- **`init`:** Create `cocpit.config.ts` by hand using `defineConfig()` from `@cocpit/config`.
- **`add-route`:** Add `{ path, target, label? }` directly to the `routes` array in `cocpit.config.ts`.
- **`dev`:** Call `serveNode({ config })` from `@cocpit/core/node` in a TypeScript script.
- **`prepare`:** Copy the desired starter files from `examples/cloudflare-worker/`, `examples/docker-vps/`, or `infrastructure/nginx/`.
