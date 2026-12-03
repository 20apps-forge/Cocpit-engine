---
title: First Route
description: Create a local JSON config, register a fixture route, and run the built CLI.
---

Use a built workspace as described in [Installation](/getting-started/installation/). The following POSIX shell example uses the built CLI without downloading an unpublished package. Keep the fixture and proxy loopback-only.

```bash
# From the Cocpit repository root:
COCPIT_ROOT="$PWD"
DEMO="$(mktemp -d)"
cd "$DEMO"
mkdir origin
printf '<html><head></head><body><img src="/logo.png">Local fixture</body></html>' > origin/index.html
python3 -m http.server 8081 --bind 127.0.0.1 --directory origin &
ORIGIN_PID=$!
node "$COCPIT_ROOT/packages/cli/dist/index.js" init --json --main-domain http://127.0.0.1:3000
node "$COCPIT_ROOT/packages/cli/dist/index.js" add-route /tools/fixture http://127.0.0.1:8081
node "$COCPIT_ROOT/packages/cli/dist/index.js" dev --host 127.0.0.1 --port 3000
```

Open `http://127.0.0.1:3000/tools/fixture/`. The local fixture body should contain the rewritten `src="/tools/fixture/logo.png"` and canonical main-domain URL. The image itself is only a path-rewrite fixture; no logo file is supplied. Stop the CLI with Ctrl+C, then stop the fixture server with `kill "$ORIGIN_PID"`. Choose unused ports if either is occupied.

See [CLI Reference](/reference/cli-reference/) and [Config Reference](/reference/config-reference/).
