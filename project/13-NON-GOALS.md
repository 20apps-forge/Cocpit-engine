> Purpose: Explicit out-of-scope list and PR-rejection rules.

# 13 — Non-Goals

Cocpit deliberately does **not** do the following. PRs adding any of these
must be rejected.

## Product non-goals

- **Not a CMS** — no content management, no page builder.
- **Not a plugin marketplace** — no third-party plugin system.
- **Not a build tool** — Cocpit does not build or bundle individual tools.
- **No business-logic changes** — Cocpit never alters a tool's logic.
- **No PII storage by default** — the engine forwards/collects events; it
  does not build user profiles.
- **No iframe embedding** — ever. If a feature seems to need iframes, the
  feature is wrong.
- **No build-pipeline merging** — tools keep their own builds/deploys.

## Reject a PR if it adds

- Express (or any Node-only server framework) inside `@cocpit/core` main
  entry — use Hono; Node bridging stays in `adapters/node.ts` or examples.
- A second config loader, validator, or bundler.
- Any database driver/ORM, or event persistence inside `core`/`sdk`.
- Cookie-based session handling or auth beyond the configured bearer/verifier.
- iframe, `postMessage`-based embedding, or shadow-DOM isolation tricks.
- WebSocket proxying (out of scope for v0.1 — see
  [19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md) OQ-5).
- Features not listed in [07-FEATURES.md](./07-FEATURES.md).

## "Reject" means

Close or request changes with a pointer to this file. If a non-goal seems
wrong for the product, propose it in `project/planning/` first — do not slip
it into code.
