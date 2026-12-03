> Purpose: Coding standards — naming, TS patterns, errors, logging, TSDoc, tests.

# 15 — Coding Standards

## File & naming

- kebab-case files for multi-word modules is NOT used — this repo uses
  `camelCase.ts` for modules (`engine.ts`, `useTrack.ts`) matching existing
  code; React components `PascalCase.tsx`.
- One public concept per file; keep files small and focused.
- Folders: `rewrite/`, `middleware/`, `adapters/`, `events/`, `utils/`.

## TypeScript

- Import style: **extensionless** relative imports (bundler resolution,
  `moduleResolution: "Bundler"`). One style per package — do not mix.
  Example: `import { parseConfig } from "./schema";`
- Strict mode (`tsconfig.base.json`): `strict`, `noUncheckedIndexedAccess`,
  `noImplicitOverride`, `exactOptionalPropertyTypes`,
  `verbatimModuleSyntax`.
- ESM-first; `import type` required for type-only imports (verbatim syntax).
- No `any` — use `unknown` + narrowing. Biome flags violations.
- Discriminated unions for event payloads (already in `@cocpit/types`).

## Errors

- Throw `Error` subclasses only at API boundaries; middleware converts to
  HTTP responses.
- SDK transport errors are swallowed by design — never throw into host pages.
- Config validation errors must surface file path + field name (zod does this).

## Logging

- Engine logger: structured JSON (`{ level, method, path, status, durationMs, timestamp }`)
  or `pretty` format per config.
- No `console.log` in library code outside the logger middleware.
- Never log secrets, tokens, or full request bodies.

## TSDoc

- Every exported function, class, interface, and type has a TSDoc comment.
- `@param`, `@returns`, `@example` where non-obvious.
- Public API docs are the contract — keep them truthful.

## Tests (Vitest)

- `*.test.ts` colocated or under `tests/`; workspace-wide via root
  `vitest.config.ts`.
- Unit-test pure functions (router matching, rewrite rules, queue batching,
  schema parsing) — these carry the most risk.
- Mock `fetch` for proxy tests; never hit real networks in CI.
- SDK tests run in `happy-dom`/`jsdom` environment where DOM is needed.

## Commits & changesets

- Conventional-ish messages; see git log style.
- Any change to publishable packages (`packages/*`) requires a Changeset.
