> Purpose: Entry point, reading order, quick links, and fast checklist for the Cocpit implementation plan.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Cocpit Implementation Plan Index

Cocpit is a **multi-domain tool orchestration engine** that lets a single main website natively serve tools and pages that physically live on completely different domains or subdomains — without iframes, without losing SEO, and without breaking ad networks.

## Current phase

- **Next active phase:** [Phase 04 — React bindings](./phases/phase-04-react-bindings.md) (`PLANNED`)
- **Carried-forward verification:** Phases 02 and 03 are `DONE-WITH-GAPS` pending `pnpm install`, build, test, lint, and size-limit verification in an environment with registry access.

## Reading order

1. `notes/00-INDEX.md` (this file)
2. [`notes/01-CURRENT-STATE.md`](./01-CURRENT-STATE.md) — factual snapshot of packages, examples, apps, and verified commands
3. [`notes/02-PHASE-OVERVIEW.md`](./02-PHASE-OVERVIEW.md) — master phase table, critical path, and execution order
4. [`notes/03-SCOPE-LOCK.md`](./03-SCOPE-LOCK.md) — immutable scope contract and rejections
5. [`notes/04-DEPENDENCY-GRAPH.md`](./04-DEPENDENCY-GRAPH.md) — phase dependencies and forbidden package dependencies
6. [`notes/05-AGENT-DIRECTION.md`](./05-AGENT-DIRECTION.md) — mandatory rules for any AI agent
7. [`notes/06-SESSION-CHECKLIST.md`](./06-SESSION-CHECKLIST.md) — pre-session, during-session, and post-session checks
8. [`notes/phases/phase-XX-*.md`](./phases/phase-04-react-bindings.md) — the specific phase being executed

## Quick links

| File | Purpose | When to read |
| --- | --- | --- |
| [`01-CURRENT-STATE.md`](./01-CURRENT-STATE.md) | Snapshot of packages, examples, tooling, and command status | Before starting any session |
| [`02-PHASE-OVERVIEW.md`](./02-PHASE-OVERVIEW.md) | Master table of all 16 phases (00-15) | Planning or selecting next phase |
| [`03-SCOPE-LOCK.md`](./03-SCOPE-LOCK.md) | Locked stack, APIs, v0.1 DoD, and rejections | Before writing any code or docs |
| [`04-DEPENDENCY-GRAPH.md`](./04-DEPENDENCY-GRAPH.md) | ASCII phase dependency graph and package boundaries | Checking parallelism or imports |
| [`05-AGENT-DIRECTION.md`](./05-AGENT-DIRECTION.md) | 10 mandatory rules with enforcement methods | Every AI coding session |
| [`06-SESSION-CHECKLIST.md`](./06-SESSION-CHECKLIST.md) | Pre/during/post-session operational checklist | Start and end of every session |
| [`07-COMMIT-CONVENTION.md`](./07-COMMIT-CONVENTION.md) | Branch naming and conventional commit rules | Before committing or branching |
| [`08-CHANGELOG-BRIEF.md`](./08-CHANGELOG-BRIEF.md) | Running per-phase session log | End of every session |
| [`09-RISK-REGISTER.md`](./09-RISK-REGISTER.md) | Project risks, likelihood, impact, and mitigations | Phase planning and reviews |
| [`99-OPEN-QUESTIONS.md`](./99-OPEN-QUESTIONS.md) | Aggregated open questions (blocking, per-phase, long-tail) | When blocked or scoping a phase |
| [`templates/PHASE-TEMPLATE.md`](./templates/PHASE-TEMPLATE.md) | Canonical template for phase files | Adding an approved phase |
| [`templates/SESSION-PROMPT-TEMPLATE.md`](./templates/SESSION-PROMPT-TEMPLATE.md) | Prompt template for launching a new phase session | Starting a new AI session |

## Fast checklist for a fresh agent

- Read [`03-SCOPE-LOCK.md`](./03-SCOPE-LOCK.md)
- Read the current [`phases/phase-XX-*.md`](./phases/phase-04-react-bindings.md)
- Run the pre-session checklist in [`06-SESSION-CHECKLIST.md`](./06-SESSION-CHECKLIST.md)
- Execute only the phase's In-scope items
- Run the post-session checklist in [`06-SESSION-CHECKLIST.md`](./06-SESSION-CHECKLIST.md)

## What NOT to do

- Do NOT add any form of iframe-based embedding.
- Do NOT perform package publishing, registry setup, or release automation.
- Do NOT add telemetry, tracking, or PII capture beyond `@cocpit/sdk`.
- Do NOT change the locked tech stack (Hono, TypeScript, pnpm, Turborepo, Biome, Vitest, tsup, cosmiconfig, zod, cheerio).
- Do NOT add new external runtime dependencies in `@cocpit/core` or `@cocpit/sdk` beyond what `project/09-TECH-STACK.md` allows.
