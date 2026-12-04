> Purpose: Phase 04 plan for @cocpit/react provider and hooks.
> Phase: 04 — React bindings
> Status: DONE-WITH-GAPS
> Depends on: 01, 03
> Blocks: 08, 15
> Estimated size: S
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F13) and `project/08-ARCHITECTURE.md` specify `@cocpit/react` to provide ergonomic React context and hooks over `@cocpit/sdk` for React/Next.js tool authors.

# In scope (explicit list)
- Rewrite `packages/react` against `@cocpit/sdk` (`init`, `destroy`, `CocpitClient`).
- Implement `CocpitProvider`, `useCocpit()`, `useTrack()`, `usePageview()`, `useIdentify()`, and `useToolRoute()`.
- Restore `packages/react/package.json` scripts (`build`, `dev`, `test`, `typecheck`) and `tsup.config.ts`.
- Add unit tests under `packages/react/src/__tests__/` and update `packages/react/README.md`.

# Out of scope (explicit rejections)
- Adding state management libraries (e.g. Redux, Zustand) — forbidden by `project/14-CONSTRAINTS.md`.
- Importing `@cocpit/core` or `@cocpit/cli` into `@cocpit/react`.
- Building `examples/nextjs-app` (deferred to Phase 08).

# Packages / files touched
- `packages/react/src/{context.ts,CocpitProvider.tsx,useCocpit.ts,useTrack.ts,usePageview.ts,useIdentify.ts,useToolRoute.ts,index.ts}`
- `packages/react/src/__tests__/{provider,useTrack,usePageview,useToolRoute}.test.tsx`
- `packages/react/{package.json,tsconfig.json,tsup.config.ts,README.md}`
- `.changeset/react-bindings.md`, `project/07-FEATURES.md`

# Public API surface introduced (if any)
```ts
export function CocpitProvider(props: CocpitProviderProps): JSX.Element;
export function useCocpit(): CocpitClient;
export function useTrack(): (name: string, props?: Record<string, unknown>) => void;
export function usePageview(): () => void;
export function useIdentify(): (id: string, traits?: Record<string, unknown>) => void;
export function useToolRoute(): ToolRouteInfo;
```

# Acceptance criteria (all must be true before marking DONE)
- [x] `packages/react/` source files, tests, `package.json`, `tsup.config.ts`, `tsconfig.json`, and `README.md` committed on `main`.
- [ ] `pnpm --filter @cocpit/react build`, `test`, `lint`, and `typecheck` pass (skipped per user instruction to defer tests/CI until all code is implemented).

# Tests required
- `packages/react/src/__tests__/provider.test.tsx` — children render, mount/unmount lifecycle, StrictMode, `fetchImpl`.
- `packages/react/src/__tests__/useTrack.test.tsx` — `client.track()`, stable ref, provider error.
- `packages/react/src/__tests__/usePageview.test.tsx` — mount pageview, StrictMode, manual trigger.
- `packages/react/src/__tests__/useToolRoute.test.tsx` — root/tool/nested/non-tool paths and SSR.

# Size / performance budget (if applicable)
- Small footprint with zero external state-library dependencies (`project/14-CONSTRAINTS.md`).

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| React 19 SSR hydration mismatch | Medium | Guard `window`/`document` reads inside `useEffect` and safe `typeof window` checks |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] React Server Components variant, `<CocpitProvider>` global-singleton alternative, React 19 concurrent features ([`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md)).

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
- [ ] Run `pnpm install`, `pnpm --filter @cocpit/react build`, `pnpm --filter @cocpit/react test`, `pnpm lint`, and `pnpm typecheck` once verification is re-enabled.


## FINAL-RECOVERY-01 reconciliation — 2026-12-04

React lifecycle/hooks tests passed on Phase 01 and first versioned run. No new RSC/React 19 or alternative singleton qualification.

Historical checklist retained without silently marking conflicting criteria complete. Final exact versioned status and artifact provenance are controlled by [the recovery acceptance record](../FINAL-RECOVERY-01.md) and [resume gate](../007_FINAL_ACCEPTANCE_AND_RESUME.md). Existing open questions remain open unless explicitly resolved with evidence.
