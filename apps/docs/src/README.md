# apps/docs/src

Implementation sources for apps/docs.

Use this directory when working on the listed component. Consult MANIFEST.md for the direct tracked contents; follow AGENTS.md and the component's parent README before making changes. Generated runtime or build data is not part of the tracked inventory.

## Astro content-root compatibility exception

Astro 4 content collections reject direct Markdown files under `src/content/` (UnknownContentCollectionError). Keep the exact README/MANIFEST pair for this directory here rather than creating loadable files in the collection root. Actual user documentation is in the `docs/` collection; nested folder README/MANIFEST records are draft-only.

<!-- content-inventory:start -->
| Name | Type | Phase / status | Description |
| --- | --- | --- | --- |
| `config.ts` | file | tracked | Defines the Starlight docs collection and translation typing contract |
| `docs` | folder | tracked | Starlight documentation content collection |
<!-- content-inventory:end -->
