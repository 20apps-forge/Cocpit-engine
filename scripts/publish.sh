#!/usr/bin/env bash
# Publish all @cocpit/* packages to npm.
# Requires: pnpm, npm login (or NPM_TOKEN), changesets version already run.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Building all packages..."
pnpm build

echo "Publishing..."
pnpm release

echo "Done. Don't forget to push the version bump commit."
