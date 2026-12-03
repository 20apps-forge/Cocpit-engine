> Purpose: Phase 06 plan for external CSS url()/@import, sourcemap comments, and complete HTML asset rewriting in @cocpit/core.
> Phase: 06 — Full CSS/JS rewriting
> Status: DONE-WITH-GAPS
> Depends on: 02
> Blocks: 07, 14, 15
> Estimated size: M
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F3, F4) requires rewriting `url(...)` and `@import` references inside external `text/css` responses, `sourceMappingURL` comments in CSS/JS responses, and complete `srcset`, `preload`, `modulepreload`, and inline `<style>` handling in HTML.

# In scope (explicit list)
- Add `packages/core/src/rewrite/css.ts` (`rewriteCss`, `rewriteCssString`, `rewriteCssInlineInHtml`).
- Add `packages/core/src/rewrite/sourcemap.ts` (`rewriteSourcemapComment`).
- Extend `packages/core/src/rewrite/html.ts` (`srcset` comma-safe parsing, `<link rel="preload|modulepreload">`, inline `<style>` rewriting, `RewriteContext.runtime`/`debug`).
- Extract `applyRewriters()` in `packages/core/src/engine.ts` dispatching by `Content-Type` and skipping encoded bodies.
- Add unit tests (`html.test.ts`, `css.test.ts`, `sourcemap.test.ts`, `engine.test.ts`) and `examples/node-express/__tests__/integration.test.ts`.

# Out of scope (explicit rejections)
- JS source-code rewriting (`import()`, `fetch()`, WebSocket URLs).
- Decompression of `gzip`/`br` responses (deferred to Phase 11).
- HTMLRewriter vs cheerio parity tests (Phase 07).

# Packages / files touched
- `packages/core/src/rewrite/{css.ts,sourcemap.ts,html.ts,index.ts,html.test.ts,css.test.ts,sourcemap.test.ts}`
- `packages/core/src/{engine.ts,engine.test.ts,index.ts}`, `packages/core/README.md`
- `examples/node-express/{__tests__/integration.test.ts,fixtures/*,package.json}`
- `.changeset/css-js-rewriting.md`, `project/07-FEATURES.md`

# Public API surface introduced (if any)
```ts
export function rewriteCss(response: Response, ctx: RewriteContext): Promise<Response>;
export function rewriteSourcemapComment(response: Response, ctx: RewriteContext): Promise<Response>;
export function applyRewriters(response: Response, ctx: RewriteContext, contentType: string, logger?: Logger): Promise<Response>;
```

# Acceptance criteria (all must be true before marking DONE)
- [x] `css.ts`, `sourcemap.ts`, extended `html.ts`, `applyRewriters()`, unit tests, and `node-express` integration test committed on `main`.
- [ ] `pnpm --filter @cocpit/core build`, `test`, `lint`, `typecheck`, `node-express` integration test, and `< 25 KB` gz check pass (skipped per user instruction).

# Tests required
- `packages/core/src/rewrite/{html,css,sourcemap}.test.ts` and `packages/core/src/engine.test.ts`.
- `examples/node-express/__tests__/integration.test.ts` — local origin server + Cocpit Node proxy.

# Size / performance budget (if applicable)
- `@cocpit/core` main entry: `< 25 KB` gzipped.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Regex rewrites false-positive strings in JS/CSS | Medium | Skip CSS comments; document sourcemap string-literal limitation in README |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] 6 Session-6 items in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`.

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [x] README updated
- [x] `project/` docs updated where drift occurred
- [x] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`

# Gaps carried forward
- [ ] Run `pnpm install`, `pnpm --filter @cocpit/core build`, `pnpm --filter @cocpit/core test`, `pnpm --filter @cocpit-examples/node-express test`, `pnpm lint`, `pnpm typecheck`, and `gzip -c packages/core/dist/index.js | wc -c` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Strict HTML/CSS/sourcemap fixture behavior and actual shared-chunk gzip budget passed. Whole JavaScript rewriting is not implemented; bounded Worker inline style passthrough is documented.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
