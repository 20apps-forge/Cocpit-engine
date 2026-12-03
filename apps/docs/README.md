# Cocpit Documentation Site (`@cocpit-docs/docs`)

Static documentation site for Cocpit built with **Astro Starlight** (`@astrojs/starlight@^0.28.0`).

## Framework choice & rationale

- **Static-first, zero runtime:** emits plain HTML/CSS/JS that any static host can serve.
- **Markdown-native:** supports Markdown and MDX out of the box.
- **Built-in Pagefind search:** offline full-text search without external SaaS dependencies.
- **Fast builds:** sub-10s static generation for reference docs.
- **Framework-neutral:** decouples documentation from React/Next.js choices in `examples/`.

## Commands

```bash
pnpm --filter @cocpit-docs/docs dev                 # local dev server on http://localhost:4321
pnpm --filter @cocpit-docs/docs generate:reference  # regenerate reference/config-reference.md
pnpm --filter @cocpit-docs/docs build               # runs prebuild + astro build -> dist/
pnpm --filter @cocpit-docs/docs preview             # preview built dist/
pnpm --filter @cocpit-docs/docs test                # run link-integrity + content-presence tests
```

## Content structure

- Pages live under `src/content/docs/`.
- Sidebar navigation is configured in `astro.config.mjs`.
- `src/content/docs/reference/config-reference.md` is auto-generated from `packages/config/src/schema.ts` via `scripts/generate-config-reference.ts`.

## Adding a new page

1. Create the `.md` or `.mdx` file under `src/content/docs/<section>/<slug>.md`.
2. Add a `{ label, link }` entry to the `sidebar` array in `astro.config.mjs`.
3. Run `pnpm --filter @cocpit-docs/docs build && pnpm --filter @cocpit-docs/docs test`.
