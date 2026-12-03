---
title: "@cocpit/cli"
description: Zero-external-dependency CLI for scaffolding, dev server, and deployment prep.
---

`@cocpit/cli` (`0.1.0`, unpublished candidate) provides four non-interactive commands built on `node:util` `parseArgs` with bundled templates:

- `cocpit init` — scaffold `cocpit.config.ts` or `cocpit.config.json`
- `cocpit add-route <path> <target>` — safely append a route
- `cocpit dev` — start the local engine via `serveNode()`
- `cocpit prepare --platform=<cf|node|docker|nginx>` — generate deployment files without deploying

Use the built CLI from the [First Route](/getting-started/first-route/) walkthrough. The package is not published; use a local absolute path to `packages/cli/dist/index.js` rather than `npx` registry resolution.

See [CLI Reference](/reference/cli-reference/) for all flags and exit codes.
