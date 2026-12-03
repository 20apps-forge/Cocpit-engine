> Dev analytics dashboard: [`/apps/dashboard`](../apps/dashboard).

> Local dev harness: [`/apps/playground`](../apps/playground).

> Public docs site: [`/apps/docs`](../apps/docs).

> Implementation phases live in [`/notes`](../notes/00-INDEX.md).

> Purpose: Master index of the Cocpit A–Z project brief — reading order and quick links.

# Cocpit — Project Brief Index

This folder is the **single source of truth** for building Cocpit. Any AI agent
or developer must read these files before writing code. Do not invent features;
if something is ambiguous, check [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md).

## Reading order

| # | File | What it answers |
| --- | --- | --- |
| 1 | [01-MISSION.md](./01-MISSION.md) | Why Cocpit exists, the problem, the vision |
| 2 | [02-IDENTITY.md](./02-IDENTITY.md) | Name, tagline, scope, `@cocpit/*` package scope |
| 3 | [03-AUDIENCE.md](./03-AUDIENCE.md) | Personas: engine operator, tool developer, end user |
| 4 | [04-USE-CASES.md](./04-USE-CASES.md) | Real scenarios with before/after |
| 5 | [05-WHERE-WHEN.md](./05-WHERE-WHEN.md) | Deployment targets and runtime compatibility matrix |
| 6 | [06-HOW-IT-WORKS.md](./06-HOW-IT-WORKS.md) | Full request lifecycle + sequence diagram |
| 7 | [07-FEATURES.md](./07-FEATURES.md) | Complete feature list with acceptance criteria |
| 8 | [08-ARCHITECTURE.md](./08-ARCHITECTURE.md) | Package graph, adapters, data flow |
| 9 | [09-TECH-STACK.md](./09-TECH-STACK.md) | Locked stack, rationale, forbidden alternatives |
| 10 | [10-CONFIG-REFERENCE.md](./10-CONFIG-REFERENCE.md) | Full `cocpit.config.ts` schema |
| 11 | [11-SDK-REFERENCE.md](./11-SDK-REFERENCE.md) | SDK public API reference |
| 12 | [12-EXAMPLES.md](./12-EXAMPLES.md) | Runnable examples per platform |
| 13 | [13-NON-GOALS.md](./13-NON-GOALS.md) | Explicit out-of-scope list |
| 14 | [14-CONSTRAINTS.md](./14-CONSTRAINTS.md) | Size budgets, performance, CI rules |
| 15 | [15-CODING-STANDARDS.md](./15-CODING-STANDARDS.md) | File naming, TS patterns, tests, TSDoc |
| 16 | [16-AI-AGENT-GUIDELINES.md](./16-AI-AGENT-GUIDELINES.md) | Mandatory rules for AI agents |
| 17 | [17-ROADMAP.md](./17-ROADMAP.md) | v0.1 → v1.0 milestones and DoD |
| 18 | [18-GLOSSARY.md](./18-GLOSSARY.md) | Every project term defined |
| 19 | [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md) | Ambiguities — check before assuming |
| 20 | [20-CHANGELOG-BRIEF.md](./20-CHANGELOG-BRIEF.md) | How future changes must be logged |

## Quick links

- User-facing docs: [`../docs/`](../docs/index.md)
- Dev-time notes: [`../notes/`](../notes/README.md)
- Feature deep-dives: [`./features/`](./features/README.md)
- Phase logs: [`./logs/`](./logs/README.md)
- Plans & decisions: [`./planning/`](./planning/README.md)
