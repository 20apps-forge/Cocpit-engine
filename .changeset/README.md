# Changesets

This folder holds changesets. Run `pnpm changeset` to record a change.

The 0.1.0 candidate consumes historical release intent; see the root and package changelogs. The mandatory `MANIFEST.md` has an empty Changesets frontmatter record (no release intent). If a future authorized `changeset version` consumes it, restore the inventory as part of that version operation. Private workspace packages are ignored by exact package name, not directory glob.
