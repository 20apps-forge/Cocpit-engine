---
title: "@cocpit/cli"
description: Zero-external-dependency CLI for scaffolding, dev server, and deployment prep.
---

`@cocpit/cli` (`0.0.0`) provides four non-interactive commands built on `node:util` `parseArgs` with bundled templates:

- `cocpit init` — scaffold `cocpit.config.ts` or `cocpit.config.json`
- `cocpit add-route <path> <target>` — safely append a route
- `cocpit dev` — start the local engine via `serveNode()`
- `cocpit prepare --platform=<cf|node|docker|nginx>` — generate deployment files without deploying

```bash
npx @cocpit/cli@0.0.0 init --main-domain https://vib.tools
npx @cocpit/cli@0.0.0 add-route /tools/grouper https://grouper.vib.tools
npx @cocpit/cli@0.0.0 prepare --platform=cf
```

See [CLI Reference](/reference/cli-reference/) for all flags and exit codes.
