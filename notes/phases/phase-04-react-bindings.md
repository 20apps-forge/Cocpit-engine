> Purpose: Phase 04 plan for @cocpit/react provider and hooks.
> Phase: 04 — React bindings
> Status: PLANNED
> Depends on: 01, 03
> Blocks: 08, 15
> Estimated size: S
> Owner: impl
> Last updated: 2026-12-03

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
`project/07-FEATURES.md` (F13) and `project/08-ARCHITECTURE.md` specify `@cocpit/react` to provide ergonomic React context and hooks over `@cocpit/sdk` for React/Next.js tool authors.

# In scope (explicit list)
- Rewrite `packages/react` against the current `@cocpit/sdk` (`CocpitClient` / `ClientInitOptions`) API.
- Implement `CocpitProvider` (SSR-safe mount/unmount lifecycle), `useTrack()`, and `useToolRoute()`.
- Restore `packages/react/package.json` scripts (`build`, `dev`, `test`, `typecheck`) and `tsup.config.ts`.
- Add unit tests (Vitest + `happy-dom` / React test utilities) and update `packages/react/README.md`.

# Out of scope (explicit rejections)
- Adding state management libraries (e.g. Redux, Zustand) — forbidden by `project/14-CONSTRAINTS.md`.
- Importing `@cocpit/core` or `@cocpit/cli` into `@cocpit/react`.
- Building `examples/nextjs-app` (deferred to Phase 08).

# Packages / files touched
- `packages/react/src/{CocpitProvider.tsx,useTrack.ts,useToolRoute.ts,index.ts,react.test.tsx}` — implementation + tests
- `packages/react/{package.json,tsconfig.json,tsup.config.ts,README.md}` — build & docs
- `project/07-FEATURES.md` — mark F13 items complete

# Public API surface introduced (if any)
```ts
export function CocpitProvider(props: CocpitProviderProps): ReactNode;
export function useTrack(): (name: string, props?: Record<string, unknown>) => void;
export function useToolRoute(): ToolRouteInfo;
```

# Acceptance criteria (all must be true before marking DONE)
- [ ] `CocpitProvider` initializes `CocpitClient` on client mount and cleans up on unmount without SSR errors.
- [ ] `useTrack()` records custom events via the provider's client.
- [ ] `useToolRoute()` resolves route prefix and `assetUrl()` safely in SSR and browser.
- [ ] `pnpm --filter @cocpit/react build`, `test`, `lint`, and `typecheck` pass.

# Tests required
- `packages/react/src/react.test.tsx` — provider lifecycle, `useTrack` event dispatch, `useToolRoute` prefix/asset helpers, SSR safety.

# Size / performance budget (if applicable)
- Small footprint with zero external state-library dependencies (`project/14-CONSTRAINTS.md`).

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| React 19 SSR hydration mismatch | Medium | Guard `window`/`document` reads inside `useEffect` and safe `typeof window` checks |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] `OQ-8` SPA framework coverage in [`99-OPEN-QUESTIONS.md`](../99-OPEN-QUESTIONS.md).

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. Fill:
- SESSION GOAL: Implement `@cocpit/react` (`CocpitProvider`, `useTrack`, `useToolRoute`) aligned with `@cocpit/sdk`.
- DELIVERABLES: `packages/react/**`, unit tests, README, `.changeset/*.md`, `project/07-FEATURES.md` update.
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
