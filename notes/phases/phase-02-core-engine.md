> Purpose: Phase 02 record for @cocpit/core Hono engine, HTML rewriter, adapters, and initial examples.
> Phase: 02 — Core engine
> Status: DONE-WITH-GAPS
> Depends on: 01
> Blocks: 03, 05, 06, 08, 10, 11
> Estimated size: L
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/06-HOW-IT-WORKS.md`, `project/08-ARCHITECTURE.md`, and `project/09-TECH-STACK.md` mandate a portable Hono-based orchestration engine with path routing, reverse proxying, HTML rewriting (`HTMLRewriter` on Cloudflare, `cheerio` on Node), and Cloudflare/Node adapters.

# In scope (explicit list)
- Implement `@cocpit/core`: `createEngine()`, `resolveRoute()`, `proxyRequest()`, `rewriteHtml()`, `createWorkerHandler()`, `serveNode()`, `createConsoleLogger()`, URL utils, and typed errors.
- Unit tests for utils, router, and Node HTML rewriter.
- Runnable `examples/cloudflare-worker` and `examples/node-express`.

# Out of scope (explicit rejections)
- External CSS/JS bundle rewriting (deferred to Phase 06).
- Auth and CORS middleware inside `@cocpit/core` (non-goal / deferred).
- Using Express inside `@cocpit/core` (forbidden by `project/09-TECH-STACK.md`).

# Packages / files touched
- `packages/core/**` — engine, router, proxy, HTML rewriter, CF/Node adapters, tests, README
- `examples/cloudflare-worker/**` — Worker example
- `examples/node-express/**` — Node example
- `project/19-OPEN-QUESTIONS.md` — deferred Session 2 items

# Public API surface introduced (if any)
```ts
export function createEngine(opts: EngineOptions): Hono;
export function resolveRoute(pathname: string, routes: ToolRoute[]): ResolvedRoute | null;
export function proxyRequest(opts: ProxyOptions): Promise<Response>;
export function rewriteHtml(response: Response, ctx: RewriteContext): Promise<Response>;
// Subpaths: @cocpit/core/cloudflare (createWorkerHandler), @cocpit/core/node (serveNode)
```

# Acceptance criteria (all must be true before marking DONE)
- [x] Source code, tests, examples, README, and `.changeset/core-engine.md` committed on `feat/core-engine` (PR #1).
- [ ] `pnpm install` updates `pnpm-lock.yaml` and `pnpm --filter @cocpit/core build` succeeds.
- [ ] `grep -r "node:" packages/core/dist/index.js` and `grep -r "cheerio" packages/core/dist/index.js` return empty.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, and example typechecks pass.

# Tests required
- `packages/core/src/utils.test.ts` — `matchesPath`, `stripPrefix`, `joinUrl`.
- `packages/core/src/router.test.ts` — longest-prefix-wins, `stripPrefix`, immutability.
- `packages/core/src/rewrite.test.ts` — canonical injection, root-relative asset rewriting, non-HTML passthrough.

# Size / performance budget (if applicable)
- `@cocpit/core` main entry target: `< 25 KB` gzipped.

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Node-only APIs leak into Workers bundle | Medium | Dynamic imports for `@hono/node-server` and `cheerio`; grep check on `dist/index.js` |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] CF-native `HTMLRewriter` tests, external CSS/JS rewriting, request timeouts, redirect handling ([`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md)).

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
- [ ] Run `pnpm install` in an online environment to update `pnpm-lock.yaml` for `hono`, `@hono/node-server`, `cheerio`, `@cloudflare/workers-types`, and `wrangler`.
- [ ] Verify `pnpm --filter @cocpit/core build`, `grep` checks on `dist/index.js`, `pnpm test`, `pnpm lint`, `pnpm typecheck`, and example typechecks.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

Existing engine/router/Node/Worker behavior qualified by Phase 01 core and native fixture suites. Dedicated Worker conditional export replaces the obsolete ordinary-index grep criterion; Node build intentionally retains Node fallback. Automatic SDK/custom injection, general auth/CORS middleware and operator-owned target/SSRF scope conflicts remain explicit; not implemented by recovery.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
