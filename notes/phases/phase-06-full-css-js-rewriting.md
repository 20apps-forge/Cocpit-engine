> Purpose: Phase 06 plan for external CSS url() and best-effort JS asset-path rewriting in @cocpit/core.
> Phase: 06 — Full CSS/JS rewriting
> Status: PLANNED
> Depends on: 02
> Blocks: 07, 14, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F4, F5) requires rewriting `url(...)` references inside external `text/css` responses and best-effort root-relative asset literals inside `application/javascript` responses, which were deferred from Phase 02.

# In scope (explicit list)
- Add `packages/core/src/rewrite/css.ts` (`rewriteCss(response, ctx)`) for `text/css` responses.
- Add `packages/core/src/rewrite/js.ts` (`rewriteJs(response, ctx)`) for best-effort root-relative asset literals in JS bundles.
- Wire CSS and JS rewriting into `createEngine()` when `route.rewriteHtml !== false` (or route rewrite enabled).
- Add unit tests for CSS and JS rewriting.

# Out of scope (explicit rejections)
- Full JS AST parsing (explicitly best-effort string/regex per `project/07-FEATURES.md` F5).
- WebSocket/SSE proxying (deferred past v0.1).
- Adding heavy AST/CSS parser dependencies that breach `@cocpit/core` size budget.

# Packages / files touched
- `packages/core/src/rewrite/{css.ts,js.ts,index.ts}` — CSS/JS rewriters
- `packages/core/src/engine.ts` — invoke CSS/JS rewriters by `Content-Type`
- `packages/core/src/rewrite.test.ts` — CSS and JS test cases
- `project/07-FEATURES.md` — mark F4 and F5 items complete

# Public API surface introduced (if any)
```ts
export function rewriteCss(response: Response, ctx: RewriteContext): Promise<Response>;
export function rewriteJs(response: Response, ctx: RewriteContext): Promise<Response>;
```

# Acceptance criteria (all must be true before marking DONE)
- [ ] `url(/...)` in `text/css` responses rewrites to `publicPrefix` while leaving `data:` and external URLs untouched.
- [ ] Root-relative `/assets/...`, `/static/...`, `/fonts/...` literals in JS responses rewrite best-effort.
- [ ] `@cocpit/core` main entry remains `< 25 KB` gzipped with zero Node-only imports.
- [ ] `pnpm --filter @cocpit/core build`, `test`, `lint`, and `typecheck` pass.

# Tests required
- `packages/core/src/rewrite.test.ts` — CSS `url()` rewriting, `data:` preservation, JS best-effort literal rewriting.

# Size / performance budget (if applicable)
- `@cocpit/core` main entry: `< 25 KB` gzipped.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Regex rewrites false-positive strings in minified JS | Medium | Scope JS patterns to known static prefixes and document best-effort behavior |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-7` absolute `<a href>` rewriting, CSS/JS rewriting items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Add `rewriteCss()` and `rewriteJs()` to `@cocpit/core` and wire them into `createEngine()`.
- DELIVERABLES: `packages/core/src/rewrite/{css,js}.ts`, `engine.ts` update, unit tests, `.changeset/*.md`.
- ACCEPTANCE CRITERIA: Above 4 checkboxes.
- RULES: `notes/05-AGENT-DIRECTION.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
