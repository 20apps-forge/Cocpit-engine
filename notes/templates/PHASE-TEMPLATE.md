> Purpose: Canonical template for every phase file under notes/phases/.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

```markdown
> Purpose: <one line>
> Phase: <NN> — <name>
> Status: DONE | IN-PROGRESS | PLANNED | BLOCKED | DONE-WITH-GAPS
> Depends on: <list of phase numbers>
> Blocks: <list of phase numbers>
> Estimated size: <S | M | L | XL>  (S = <1 day of AI session, XL = 4+ sessions)
> Owner: <impl | plan | shared>
> Last updated: <YYYY-MM-DD>

Cross-links: [Phase Overview](../02-PHASE-OVERVIEW.md) | [Dependency Graph](../04-DEPENDENCY-GRAPH.md)

# Why this phase exists
<2-4 sentences referencing the /project doc that mandates this.>

# In scope (explicit list)
- <item>
- <item>

# Out of scope (explicit rejections)
- <item>
- <item>
- <item>

# Packages / files touched
- `packages/...` — <what changes>
- `examples/...` — <what changes>
- `project/...` — <which docs to update>

# Public API surface introduced (if any)
```ts
// signatures only, no implementation
```

# Acceptance criteria (all must be true before marking DONE)
- [ ] <criterion>
- [ ] <criterion>

# Tests required
- `<test file path>` — <what it covers>

# Size / performance budget (if applicable)
- <budget>

# Risks & mitigations
| Risk | Likelihood | Mitigation |
| --- | --- | --- |

# Open questions (link to 99-OPEN-QUESTIONS.md)
- [ ] <question>

# Session prompt template
See `notes/templates/SESSION-PROMPT-TEMPLATE.md`. When someone wants to execute this phase, they must copy the template and fill in:
- SESSION GOAL: <pre-filled for this phase>
- DELIVERABLES: <pre-filled, from "In scope">
- ACCEPTANCE CRITERIA: <pre-filled>
- RULES: <pre-filled>

# Definition of Done (final, external)
- [ ] All acceptance criteria met
- [ ] All tests green
- [ ] `pnpm lint` clean
- [ ] `pnpm typecheck` clean
- [ ] README updated
- [ ] `project/` docs updated where drift occurred
- [ ] Changeset entry added
- [ ] Phase status updated to DONE in `notes/02-PHASE-OVERVIEW.md`
```
