> Purpose: Project identity — name, tagline, scope, package namespace, brand voice.

# 02 — Identity

| Field | Value |
| --- | --- |
| Name | **Cocpit** |
| Type | Open-architecture monorepo of reusable Node.js/TypeScript modules |
| Tagline (working) | "One engine. Many tools. Zero iframes." |
| Package scope | `@cocpit/*` (all public packages) |
| Monorepo | pnpm workspaces + Turborepo |
| Versioning | Changesets (independent package versions) |
| Registry | GitHub Packages (private) — public npm optional later |

## Name origin

"Cocpit" = the control surface a pilot uses to fly many instruments at once.
Cocpit is the single control surface for many tools: one place to route,
observe, and unify them.

## Scope

- **In scope:** the engine, config loader, browser SDK, React bindings, CLI,
  shared types, examples, docs, infra templates.
- **Out of scope:** see [13-NON-GOALS.md](./13-NON-GOALS.md).

## Package scope

Every publishable package is named `@cocpit/<name>`:

`@cocpit/core`, `@cocpit/config`, `@cocpit/sdk`, `@cocpit/react`,
`@cocpit/cli`, `@cocpit/types`.

No unscoped or differently-scoped package may be published.

## Brand voice

- Precise, factual, developer-grade. No marketing fluff.
- Docs state facts, rules, and acceptance criteria — never hype.
- User-facing docs must be complete and exact; see `AGENTS.md` rules.
