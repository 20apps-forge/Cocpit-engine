> Purpose: Who uses Cocpit — personas, roles, and skill levels.

# 03 — Audience

Cocpit has three distinct user roles. Documentation and APIs must serve all
three without confusing them.

## Persona 1 — Engine Operator (primary user)

- **Who:** platform owner / tech lead who owns 2+ tools on 2+ domains.
- **Skill level:** comfortable with TypeScript config files and deployment
  (Cloudflare dashboard, Docker, or a VPS).
- **Needs:** `cocpit.config.ts` schema, deploy guides, route management,
  middleware options, SDK endpoint setup.
- **Does NOT need:** internals of the proxy implementation.

## Persona 2 — Tool Developer (secondary user)

- **Who:** developer of an individual tool (Next.js, Laravel, Express, Django,
  PHP, plain static).
- **Skill level:** any backend/frontend stack; may not know Cocpit exists.
- **Needs:** how to set a base path (`basePath`, `APP_URL`, mount path,
  `FORCE_SCRIPT_NAME`), how to add the SDK `<script>` tag or npm package,
  how events reach the engine.
- **Does NOT need:** engine internals, routing config, deployment of the
  engine itself.

## Persona 3 — End User / Visitor (power user unaware of Cocpit)

- **Who:** anyone visiting `https://vib.tools/tools/<tool>`.
- **Skill level:** irrelevant — they must experience a fast, native site.
- **Needs:** nothing. Cocpit must be invisible: no iframe chrome, no
  cross-domain redirects, no broken assets.
- **Constraint:** Cocpit must never degrade their experience — no layout
  shift from injected tags, no console errors from the SDK.

## Implication for docs

- `docs/getting-started/` targets Persona 1.
- `docs/guides/` has sections for Persona 2 (SDK integration, base path).
- Persona 3 has no docs — correctness is the documentation.
