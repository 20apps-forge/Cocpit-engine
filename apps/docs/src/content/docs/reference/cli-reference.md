---
title: CLI Reference
description: Commands, flags, exit codes, and examples for @cocpit/cli.
---

`@cocpit/cli` (`0.1.0`, unpublished candidate) ships the `cocpit` binary with four non-interactive commands and zero external runtime dependencies.

## Commands

| Command | Flags | Purpose |
| --- | --- | --- |
| `cocpit init` | `--ts`, `--json`, `--main-domain <url>`, `--force` | Scaffold `cocpit.config.*` |
| `cocpit add-route <path> <target>` | `--label <text>` | Append a route to `cocpit.config.*` |
| `cocpit dev` | `--port <n>`, `--host <h>` | Start local Node engine via `serveNode()` |
| `cocpit prepare` | `--platform <cf\|node\|docker\|nginx>`, `--force` | Generate deployment files (never deploys) |

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Success |
| `1` | User error (missing config, invalid flags, overwrite refused) |
| `2` | Internal error (prints stack trace with `--verbose`) |

```bash
cocpit init --main-domain https://vib.tools
cocpit add-route /tools/grouper https://grouper.vib.tools --label Grouper
cocpit prepare --platform=docker
```

See [First Route](/getting-started/first-route/) and [`@cocpit/cli`](/packages/cli/).
