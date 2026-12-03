> Purpose: Canonical prompt template for launching future AI coding sessions for a specific phase.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

```markdown
# SESSION CONTEXT
You are working on the Cocpit project, executing Phase <NN> — <name>.
Read: notes/00-INDEX.md, notes/03-SCOPE-LOCK.md, notes/05-AGENT-DIRECTION.md,
      notes/phases/phase-<NN>-<slug>.md, notes/06-SESSION-CHECKLIST.md.

# SESSION GOAL
<pre-filled from phase file>

# IN SCOPE
<pre-filled from phase file>

# OUT OF SCOPE
<pre-filled from phase file>

# DELIVERABLES
<pre-filled from phase file>

# RULES
<pre-filled from notes/05-AGENT-DIRECTION.md>

# ACCEPTANCE CRITERIA
<pre-filled from phase file>

# PRE-SESSION CHECK
Run: pnpm install && pnpm build && pnpm test && pnpm lint && pnpm typecheck.
If any fail, STOP and report.

# POST-SESSION CHECK
Execute notes/06-SESSION-CHECKLIST.md (Post-session section).

Begin now.
```
