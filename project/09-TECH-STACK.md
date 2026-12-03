> Purpose: Locked tech stack, rationale per choice, and forbidden alternatives.

# 09 — Tech Stack (Locked — Do Not Change)

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript (ESM-first) | Type safety across monorepo; ESM matches Workers/modern runtimes |
| Runtime framework | **Hono** | One API on CF Workers, Node, Bun, Deno; Web-standard `Request`/`Response`; tiny |
| Monorepo | pnpm workspaces + Turborepo | Fast installs, strict dependency isolation, cached pipelines |
| Versioning | Changesets | Independent per-package semver; required for publishable libs |
| Config discovery | cosmiconfig | Standard multi-format discovery incl. TS configs |
| Config validation | zod | Precise runtime errors for operator-facing config |
| Bundler | tsup | Single config → ESM + CJS + IIFE + `.d.ts` (SDK needs all three) |
| HTML rewriting | `HTMLRewriter` (CF) / `cheerio` (Node fallback) | Streaming on edge; mature fallback elsewhere |
| Testing | Vitest | Workspace-wide, fast, ESM-native |
| Lint/format | Biome | Single fast tool replacing ESLint+Prettier |
| CI/CD | GitHub Actions | Already configured: ci/release/deploy-worker |
| Registry | GitHub Packages (private) | Private-first; public npm optional later |

## Forbidden alternatives

- **Do NOT introduce Express in `@cocpit/core`** — Node-only; breaks Workers.
  Express may appear only in `examples/node-express`.
- **Do NOT add webpack/rollup/esbuild configs** — tsup is the only bundler.
- **Do NOT add a second config library** (rc, lilconfig, etc.) — cosmiconfig only.
- **Do NOT add ORMs, DB drivers, or PII storage** in core — non-goal.
- **Do NOT add iframe-based embedding** anywhere — explicitly rejected.
- **Do NOT add heavy deps to `@cocpit/sdk`** — IIFE budget is 15 KB gz.
- **Do NOT use Node-only APIs** (`fs`, `http`, `Buffer`) in code reachable
  from the Workers entry — isolate them under `adapters/node.ts`.

If a new dependency seems necessary, add a note to
[19-OPEN-QUESTIONS.md](./19-OPEN-QUESTIONS.md) before adding it.
