# 006 — Exact file scope and code patch reference

> **Current status (S06 consolidated qualification, 2026-12-04):** main integration completed; CI 47235682442 failed the strict benchmark (35/36 gates); existing 279 tests, 40 parity and Docker passed. Approved qualification integrity patch pending fresh CI. No controlled runner or complete live qualification established. D01–D08 remain deferred; production NO-GO. See FINAL-RECOVERY-01 and notes/007 for resume. Prior freeze records remain immutable.


Source 48dc857595be7088296cc21c23449f78463fd256/fc32de6b75a7d45afef1b94e22f62e5318b5acb5. Proposed snippets are not applied or tested. Current excerpts were read from immutable candidate, indentation abbreviated, ellipses explicitly denote omitted lines. Exact lock supersedes broad directory permission. If new in-scope defect/path arises, record ID/reproduction/path/patch/gate in FINAL-RECOVERY-01 and this document in a pre-source commit; no repeated approval for in-scope fixes. No wildcard source writes.

## Phase 01 per finding
| ID | Exact paths |
|---|---|
| R01 | packages/core/src/index.ts; packages/core/src/rewrite/css.ts; packages/core/src/rewrite/html.ts |
| R02 | packages/core/src/adapters/cloudflare.ts; packages/core/src/proxy/decompress.test.ts; packages/core/test/helpers/node-rewrite.ts |
| R03 | packages/sdk/src/config.ts; packages/sdk/src/client.ts; packages/sdk/src/config.test.ts; packages/sdk/src/auto.ts; examples/nextjs-app/app/layout.tsx |
| R04 | apps/docs/package.json; apps/docs/tsconfig.json; apps/docs/scripts/generate-config-reference.ts; pnpm-lock.yaml; package.json |
| R05 | packages/react/src/CocpitProvider.tsx; packages/react/src/context.ts; packages/react/src/usePageview.ts; packages/react/src/useTrack.ts; packages/react/src/useIdentify.ts; packages/react/src/__tests__/provider.test.tsx; packages/react/src/__tests__/usePageview.test.tsx; packages/react/src/__tests__/useTrack.test.tsx; packages/react/src/__tests__/useToolRoute.test.tsx |
| R06 | packages/core/test/helpers/miniflare.ts; packages/core/test/fixtures/rewriter-worker.mjs; packages/core/test/helpers/node-rewrite.ts; packages/core/src/rewrite/parity.test.ts; packages/core/tsup.config.ts; examples/cloudflare-worker/package.json; examples/cloudflare-worker/src/index.ts; examples/cloudflare-worker/wrangler.toml; scripts/bench/latency.cf.ts; scripts/bench/fixtures/cf-worker.mjs |
| R07 | packages/core/src/adapters/node.ts; examples/node-express/__tests__/integration.test.ts; apps/dashboard/tests/api-integration.test.ts; scripts/bench/latency.node.ts; scripts/bench/cold-start.node.ts |
| R08 | apps/docs/src/content/docs/limitations/rewriter-limitations.md; apps/docs/tests/link-integrity.test.ts; packages/core/PARITY.md |
| R09 | scripts/bench/fixtures/cold-start-child.mjs; scripts/bench/fixtures/cf-worker.mjs; scripts/bench/cold-start.node.ts; scripts/bench/latency.cf.ts; scripts/bench/latency.node.ts; scripts/bench/run-all.ts; scripts/bench/report.ts; scripts/bench/size-limit.config.json |
| R10 | docker/Dockerfile; docker/docker-compose.yml; docker/README.md; examples/docker-vps/Dockerfile; examples/docker-vps/package.json; examples/docker-vps/tsconfig.json; examples/docker-vps/src/server.ts; examples/docker-vps/docker-compose.yml; examples/docker-vps/__tests__/structure.test.ts; examples/coolify/Dockerfile; examples/coolify/docker-compose.yml; examples/coolify/__tests__/structure.test.ts; examples/node-express/package.json; examples/node-express/src/server.ts; examples/node-express/tsconfig.json; packages/cli/src/templates/Dockerfile.tpl; packages/cli/src/__tests__/template.test.ts |
| R11 | packages/core/src/rewrite/html.ts; packages/core/src/rewrite/html.test.ts; packages/core/src/rewrite/parity.test.ts; packages/core/src/rewrite/css.ts; packages/core/src/rewrite/css.test.ts; packages/core/src/engine.ts; packages/core/src/engine.test.ts |
| R12 | packages/core/src/collector.ts; packages/core/src/collector.test.ts; packages/core/src/engine.ts; packages/core/src/engine.test.ts; packages/core/src/proxy.ts; packages/core/src/proxy.test.ts; packages/core/src/proxy/retry.ts; packages/core/src/proxy/retry.test.ts; packages/core/src/proxy/decompress.ts; packages/core/src/proxy/decompress.test.ts; packages/core/src/errors.ts; packages/core/SECURITY.md |
| R13 | LINT APPENDIX |
| R14 | .github/workflows/ci.yml; .github/workflows/release.yml; .github/workflows/deploy-worker.yml; .github/workflows/bench.yml |
| R15 | packages/core/package.json; packages/config/package.json; packages/types/package.json; packages/sdk/package.json; packages/react/package.json; packages/cli/package.json; packages/core/tsup.config.ts; packages/sdk/tsup.config.ts; scripts/bench/baselines.json; docs/BENCHMARKS.md; packages/core/PARITY.md; vitest.config.ts; turbo.json |
| R16 | project/07-FEATURES.md; project/06-HOW-IT-WORKS.md; project/10-CONFIG-REFERENCE.md; project/14-CONSTRAINTS.md; project/19-OPEN-QUESTIONS.md; notes/audit/known-issues.md; apps/docs/src/content/docs/reference/config-reference.md; apps/docs/src/content/docs/concepts/how-it-works.md; apps/docs/src/content/docs/reference/core-api.md; apps/docs/src/content/docs/reference/sdk-api.md; packages/core/README.md; packages/sdk/README.md; packages/react/README.md; packages/cli/README.md; docs/guides/config-reference.md; docs/guides/deployment.md; docs/guides/sdk-reference.md |

### Phase 01 consolidated allowlist (154 paths)
```text
.github/workflows/bench.yml
.github/workflows/ci.yml
.github/workflows/deploy-worker.yml
.github/workflows/release.yml
apps/dashboard/src/server/aggregator.ts
apps/dashboard/src/server/api.ts
apps/dashboard/src/server/seeder.ts
apps/dashboard/src/state/filter-store.ts
apps/dashboard/src/ui/FilterBar.tsx
apps/dashboard/src/ui/SummaryPanel.tsx
apps/dashboard/src/ui/Toast.tsx
apps/dashboard/tests/api-integration.test.ts
apps/docs/package.json
apps/docs/scripts/generate-config-reference.ts
apps/docs/src/content/config.ts
apps/docs/src/content/docs/concepts/how-it-works.md
apps/docs/src/content/docs/limitations/rewriter-limitations.md
apps/docs/src/content/docs/reference/config-reference.md
apps/docs/src/content/docs/reference/core-api.md
apps/docs/src/content/docs/reference/sdk-api.md
apps/docs/tests/link-integrity.test.ts
apps/docs/tsconfig.json
apps/playground/src/lib/api-client.ts
apps/playground/src/server/api.ts
apps/playground/src/server/presets.ts
apps/playground/src/server/vite-plugin.ts
apps/playground/src/state/routes-store.tsx
apps/playground/src/ui/IframePreview.tsx
apps/playground/src/ui/Toast.tsx
docker/Dockerfile
docker/README.md
docker/docker-compose.yml
docs/BENCHMARKS.md
docs/guides/config-reference.md
docs/guides/deployment.md
docs/guides/sdk-reference.md
examples/cloudflare-worker/package.json
examples/cloudflare-worker/src/index.ts
examples/cloudflare-worker/wrangler.toml
examples/coolify/Dockerfile
examples/coolify/__tests__/structure.test.ts
examples/coolify/docker-compose.yml
examples/docker-vps/Dockerfile
examples/docker-vps/__tests__/structure.test.ts
examples/docker-vps/docker-compose.yml
examples/docker-vps/package.json
examples/docker-vps/src/server.ts
examples/docker-vps/tsconfig.json
examples/nextjs-app/app/layout.tsx
examples/nextjs-app/tsconfig.json
examples/node-express/__tests__/integration.test.ts
examples/node-express/package.json
examples/node-express/src/server.ts
examples/node-express/tsconfig.json
notes/001_PRODUCTION_FORENSIC_AUDIT.md
notes/002_PRODUCTION_UPDATE_ROADMAP.md
notes/003_PHASE_PROGRESS_LOG.md
notes/004_ERROR_HANDLING_AUDIT.md
notes/005_ACTUAL_IMPLEMENTATION_LEDGER.md
notes/006_EXACT_SCOPE_AND_CODE_PATCH_REFERENCE.md
notes/007_FINAL_ACCEPTANCE_AND_RESUME.md
notes/FINAL-RECOVERY-01.md
notes/MANIFEST.md
notes/audit/known-issues.md
package.json
packages/cli/README.md
packages/cli/package.json
packages/cli/src/__tests__/add-route.test.ts
packages/cli/src/__tests__/edit-config.test.ts
packages/cli/src/__tests__/init.test.ts
packages/cli/src/__tests__/prepare.test.ts
packages/cli/src/__tests__/template.test.ts
packages/cli/src/commands/prepare.ts
packages/cli/src/index.ts
packages/cli/src/templates/Dockerfile.tpl
packages/config/package.json
packages/config/src/schema.test.ts
packages/config/src/schema.ts
packages/core/PARITY.md
packages/core/README.md
packages/core/SECURITY.md
packages/core/package.json
packages/core/src/adapters/cloudflare.ts
packages/core/src/adapters/node.ts
packages/core/src/collector.test.ts
packages/core/src/collector.ts
packages/core/src/collector/hmac.ts
packages/core/src/cookies.test.ts
packages/core/src/cookies.ts
packages/core/src/engine.test.ts
packages/core/src/engine.ts
packages/core/src/errors.ts
packages/core/src/headers.test.ts
packages/core/src/index.ts
packages/core/src/proxy.test.ts
packages/core/src/proxy.ts
packages/core/src/proxy/decompress.test.ts
packages/core/src/proxy/decompress.ts
packages/core/src/proxy/retry.test.ts
packages/core/src/proxy/retry.ts
packages/core/src/rewrite/css.test.ts
packages/core/src/rewrite/css.ts
packages/core/src/rewrite/html.test.ts
packages/core/src/rewrite/html.ts
packages/core/src/rewrite/parity.test.ts
packages/core/src/rewrite/sourcemap.ts
packages/core/test/fixtures/rewrite/10-external-css.css
packages/core/test/fixtures/rewrite/11-css-import.css
packages/core/test/fixtures/rewrite/12-sourcemap-css.css
packages/core/test/fixtures/rewriter-worker.mjs
packages/core/test/helpers/miniflare.ts
packages/core/test/helpers/node-rewrite.ts
packages/core/tsup.config.ts
packages/react/README.md
packages/react/package.json
packages/react/src/CocpitProvider.tsx
packages/react/src/__tests__/provider.test.tsx
packages/react/src/__tests__/usePageview.test.tsx
packages/react/src/__tests__/useToolRoute.test.tsx
packages/react/src/__tests__/useTrack.test.tsx
packages/react/src/context.ts
packages/react/src/useIdentify.ts
packages/react/src/usePageview.ts
packages/react/src/useTrack.ts
packages/sdk/README.md
packages/sdk/package.json
packages/sdk/src/auto.ts
packages/sdk/src/client.ts
packages/sdk/src/config.test.ts
packages/sdk/src/config.ts
packages/sdk/src/events/error.ts
packages/sdk/src/hmac.ts
packages/sdk/tsup.config.ts
packages/types/package.json
packages/types/src/config.ts
pnpm-lock.yaml
project/06-HOW-IT-WORKS.md
project/07-FEATURES.md
project/10-CONFIG-REFERENCE.md
project/14-CONSTRAINTS.md
project/19-OPEN-QUESTIONS.md
project/FINAL-RECOVERY-01.md
project/MANIFEST.md
scripts/bench/baselines.json
scripts/bench/cold-start.node.ts
scripts/bench/fixtures/cf-worker.mjs
scripts/bench/fixtures/cold-start-child.mjs
scripts/bench/latency.cf.ts
scripts/bench/latency.node.ts
scripts/bench/report.ts
scripts/bench/run-all.ts
scripts/bench/size-limit.config.json
turbo.json
vitest.config.ts
```
Optional new bench workflow only if existing CI cannot cover it. All listed edits conditional to stated defect; root manifest/lock only proven compatibility. Lint-only files restricted to formatting/import or actual listed rule. No blanket --write on unrestricted tree. Add exact new regression filename before writing if necessary.

## Phase 02 allowlist (224 paths, mostly conditional documentation)
```text
.changeset/MANIFEST.md
.changeset/analytics-dashboard.md
.changeset/cf-parity.md
.changeset/cli-package.md
.changeset/core-engine.md
.changeset/css-js-rewriting.md
.changeset/docs-site.md
.changeset/example-expansion.md
.changeset/performance-benchmarks.md
.changeset/playground-app.md
.changeset/production-hardening.md
.changeset/react-bindings.md
.changeset/sdk-collector.md
.changeset/security-and-auth.md
.changeset/v0-1-0.md
.changeset/witty-pandas-foundation.md
.github/MANIFEST.md
.github/README.md
.github/workflows/MANIFEST.md
.github/workflows/README.md
CHANGELOG.md
apps/dashboard/.dashboard/MANIFEST.md
apps/dashboard/.dashboard/README.md
apps/dashboard/MANIFEST.md
apps/dashboard/scripts/MANIFEST.md
apps/dashboard/scripts/README.md
apps/dashboard/src/MANIFEST.md
apps/dashboard/src/README.md
apps/dashboard/src/lib/MANIFEST.md
apps/dashboard/src/lib/README.md
apps/dashboard/src/server/MANIFEST.md
apps/dashboard/src/server/README.md
apps/dashboard/src/state/MANIFEST.md
apps/dashboard/src/state/README.md
apps/dashboard/src/ui/MANIFEST.md
apps/dashboard/src/ui/README.md
apps/dashboard/tests/MANIFEST.md
apps/dashboard/tests/README.md
apps/docs/public/MANIFEST.md
apps/docs/public/README.md
apps/docs/scripts/MANIFEST.md
apps/docs/scripts/README.md
apps/docs/src/MANIFEST.md
apps/docs/src/README.md
apps/docs/src/assets/MANIFEST.md
apps/docs/src/assets/README.md
apps/docs/src/content/MANIFEST.md
apps/docs/src/content/README.md
apps/docs/src/content/docs/MANIFEST.md
apps/docs/src/content/docs/README.md
apps/docs/src/content/docs/concepts/MANIFEST.md
apps/docs/src/content/docs/concepts/README.md
apps/docs/src/content/docs/contributing/MANIFEST.md
apps/docs/src/content/docs/contributing/README.md
apps/docs/src/content/docs/deployment/MANIFEST.md
apps/docs/src/content/docs/deployment/README.md
apps/docs/src/content/docs/getting-started/MANIFEST.md
apps/docs/src/content/docs/getting-started/README.md
apps/docs/src/content/docs/guides/MANIFEST.md
apps/docs/src/content/docs/guides/README.md
apps/docs/src/content/docs/limitations/MANIFEST.md
apps/docs/src/content/docs/limitations/README.md
apps/docs/src/content/docs/packages/MANIFEST.md
apps/docs/src/content/docs/packages/README.md
apps/docs/src/content/docs/reference/MANIFEST.md
apps/docs/src/content/docs/reference/README.md
apps/docs/tests/MANIFEST.md
apps/docs/tests/README.md
apps/playground/.playground/MANIFEST.md
apps/playground/.playground/README.md
apps/playground/fixtures/MANIFEST.md
apps/playground/fixtures/README.md
apps/playground/src/MANIFEST.md
apps/playground/src/README.md
apps/playground/src/lib/MANIFEST.md
apps/playground/src/lib/README.md
apps/playground/src/server/MANIFEST.md
apps/playground/src/server/README.md
apps/playground/src/state/MANIFEST.md
apps/playground/src/state/README.md
apps/playground/src/ui/MANIFEST.md
apps/playground/src/ui/README.md
apps/playground/tests/MANIFEST.md
apps/playground/tests/README.md
examples/cloudflare-worker/src/MANIFEST.md
examples/cloudflare-worker/src/README.md
examples/coolify/__tests__/MANIFEST.md
examples/coolify/__tests__/README.md
examples/docker-vps/__tests__/MANIFEST.md
examples/docker-vps/__tests__/README.md
examples/docker-vps/nginx/MANIFEST.md
examples/docker-vps/nginx/README.md
examples/docker-vps/src/MANIFEST.md
examples/docker-vps/src/README.md
examples/nextjs-app/__tests__/MANIFEST.md
examples/nextjs-app/__tests__/README.md
examples/nextjs-app/app/MANIFEST.md
examples/nextjs-app/app/README.md
examples/nextjs-app/app/api/MANIFEST.md
examples/nextjs-app/app/api/README.md
examples/nextjs-app/app/api/collect/MANIFEST.md
examples/nextjs-app/app/api/collect/README.md
examples/nextjs-app/app/tools/MANIFEST.md
examples/nextjs-app/app/tools/README.md
examples/nextjs-app/app/tools/[...path]/MANIFEST.md
examples/nextjs-app/app/tools/[...path]/README.md
examples/node-express/__tests__/MANIFEST.md
examples/node-express/__tests__/README.md
examples/node-express/fixtures/MANIFEST.md
examples/node-express/fixtures/README.md
examples/node-express/src/MANIFEST.md
examples/node-express/src/README.md
notes/00-INDEX.md
notes/001_PRODUCTION_FORENSIC_AUDIT.md
notes/002_PRODUCTION_UPDATE_ROADMAP.md
notes/003_PHASE_PROGRESS_LOG.md
notes/004_ERROR_HANDLING_AUDIT.md
notes/005_ACTUAL_IMPLEMENTATION_LEDGER.md
notes/006_EXACT_SCOPE_AND_CODE_PATCH_REFERENCE.md
notes/007_FINAL_ACCEPTANCE_AND_RESUME.md
notes/01-CURRENT-STATE.md
notes/02-PHASE-OVERVIEW.md
notes/03-SCOPE-LOCK.md
notes/08-CHANGELOG-BRIEF.md
notes/09-RISK-REGISTER.md
notes/99-OPEN-QUESTIONS.md
notes/BASELINE/MANIFEST.md
notes/FINAL-RECOVERY-01.md
notes/MANIFEST.md
notes/audit/MANIFEST.md
notes/audit/README.md
notes/audit/final-green-run.md
notes/audit/freeze-declaration.md
notes/audit/phase-audit-report.md
notes/audit/public-api-verification.md
notes/benchmarks/MANIFEST.md
notes/phases/MANIFEST.md
notes/phases/README.md
notes/phases/phase-00-project-brief.md
notes/phases/phase-01-workspace-foundation.md
notes/phases/phase-02-core-engine.md
notes/phases/phase-03-browser-sdk.md
notes/phases/phase-04-react-bindings.md
notes/phases/phase-05-cli.md
notes/phases/phase-06-full-css-js-rewriting.md
notes/phases/phase-07-cf-native-rewriter-tests.md
notes/phases/phase-08-example-expansion.md
notes/phases/phase-09-docs-site.md
notes/phases/phase-10-playground.md
notes/phases/phase-11-production-hardening.md
notes/phases/phase-12-security-and-auth.md
notes/phases/phase-13-sdk-analytics-dashboard.md
notes/phases/phase-14-performance-benchmarks.md
notes/phases/phase-15-v01-freeze-and-audit.md
notes/templates/MANIFEST.md
notes/templates/README.md
packages/cli/CHANGELOG.md
packages/cli/package.json
packages/cli/src/MANIFEST.md
packages/cli/src/README.md
packages/cli/src/__tests__/MANIFEST.md
packages/cli/src/__tests__/README.md
packages/cli/src/commands/MANIFEST.md
packages/cli/src/commands/README.md
packages/cli/src/lib/MANIFEST.md
packages/cli/src/lib/README.md
packages/cli/src/templates/MANIFEST.md
packages/cli/src/templates/README.md
packages/cli/src/templates/worker/MANIFEST.md
packages/cli/src/templates/worker/README.md
packages/config/CHANGELOG.md
packages/config/package.json
packages/config/src/MANIFEST.md
packages/config/src/README.md
packages/core/CHANGELOG.md
packages/core/package.json
packages/core/src/MANIFEST.md
packages/core/src/README.md
packages/core/src/adapters/MANIFEST.md
packages/core/src/adapters/README.md
packages/core/src/collector/MANIFEST.md
packages/core/src/collector/README.md
packages/core/src/middleware/MANIFEST.md
packages/core/src/middleware/README.md
packages/core/src/proxy/MANIFEST.md
packages/core/src/proxy/README.md
packages/core/src/rewrite/MANIFEST.md
packages/core/src/rewrite/README.md
packages/core/src/utils/MANIFEST.md
packages/core/src/utils/README.md
packages/core/test/MANIFEST.md
packages/core/test/README.md
packages/core/test/fixtures/MANIFEST.md
packages/core/test/fixtures/README.md
packages/core/test/fixtures/rewrite/MANIFEST.md
packages/core/test/fixtures/rewrite/README.md
packages/core/test/helpers/MANIFEST.md
packages/core/test/helpers/README.md
packages/react/CHANGELOG.md
packages/react/package.json
packages/react/src/MANIFEST.md
packages/react/src/README.md
packages/react/src/__tests__/MANIFEST.md
packages/react/src/__tests__/README.md
packages/sdk/CHANGELOG.md
packages/sdk/package.json
packages/sdk/src/MANIFEST.md
packages/sdk/src/README.md
packages/sdk/src/events/MANIFEST.md
packages/sdk/src/events/README.md
packages/sdk/src/index.ts
packages/sdk/src/utils/MANIFEST.md
packages/sdk/src/utils/README.md
packages/types/CHANGELOG.md
packages/types/package.json
packages/types/src/MANIFEST.md
packages/types/src/README.md
pnpm-lock.yaml
project/17-ROADMAP.md
project/FINAL-RECOVERY-01.md
project/MANIFEST.md
scripts/bench/MANIFEST.md
scripts/bench/fixtures/MANIFEST.md
scripts/bench/fixtures/README.md
```
R17 version/changelogs/changesets; R18 records; R16 exact missing folder docs (79 manifests, 75 readmes). Residual Phase 01 paths permitted only with evidence amendment before source changes. Register exact final dated freeze and measured archive filename before creation; register actual parent manifests before update. Preserve prior frozen records; no fabricated folder descriptions; review changeset output before application, preserve historical evidence. Do not modify application source or versions during planning.

## Exact 47-path lint scope
| File | Diagnostics |
|---|---|
| `examples/nextjs-app/tsconfig.json` | format |
| `scripts/bench/size-limit.config.json` | format |
| `scripts/bench/run-all.ts` | format; useTemplate L154 |
| `scripts/bench/report.ts` | organizeImports; format |
| `apps/dashboard/src/server/api.ts` | format |
| `apps/dashboard/src/server/seeder.ts` | format |
| `apps/dashboard/src/server/aggregator.ts` | format |
| `apps/dashboard/src/state/filter-store.ts` | organizeImports; format |
| `apps/dashboard/src/ui/FilterBar.tsx` | format |
| `apps/dashboard/src/ui/SummaryPanel.tsx` | format |
| `apps/dashboard/src/ui/Toast.tsx` | useSemanticElements L18 |
| `scripts/bench/cold-start.node.ts` | format |
| `scripts/bench/baselines.json` | format |
| `apps/docs/scripts/generate-config-reference.ts` | useOptionalChain L27; format |
| `apps/docs/tests/link-integrity.test.ts` | organizeImports |
| `apps/playground/src/lib/api-client.ts` | format |
| `apps/playground/src/server/presets.ts` | organizeImports |
| `apps/playground/src/server/vite-plugin.ts` | organizeImports |
| `apps/playground/src/server/api.ts` | format |
| `apps/playground/src/state/routes-store.tsx` | organizeImports; format |
| `apps/playground/src/ui/IframePreview.tsx` | format |
| `apps/playground/src/ui/Toast.tsx` | useSemanticElements L11 |
| `packages/sdk/src/hmac.ts` | format |
| `packages/sdk/src/events/error.ts` | format |
| `packages/cli/src/__tests__/add-route.test.ts` | format |
| `packages/cli/src/__tests__/init.test.ts` | format |
| `packages/cli/src/__tests__/edit-config.test.ts` | format |
| `packages/cli/src/__tests__/prepare.test.ts` | format |
| `packages/cli/src/commands/prepare.ts` | format |
| `packages/cli/src/index.ts` | format |
| `packages/config/src/schema.ts` | format |
| `packages/core/src/collector/hmac.ts` | format |
| `packages/core/src/collector.test.ts` | format |
| `packages/core/src/collector.ts` | format |
| `packages/core/src/cookies.test.ts` | format |
| `packages/core/test/helpers/node-rewrite.ts` | noDelete L35 |
| `packages/core/src/errors.ts` | format |
| `packages/core/src/engine.ts` | format |
| `packages/core/src/headers.test.ts` | organizeImports; format |
| `packages/core/test/fixtures/rewriter-worker.mjs` | noDelete L25 |
| `packages/core/test/fixtures/rewrite/12-sourcemap-css.css` | format |
| `packages/core/test/fixtures/rewrite/11-css-import.css` | format |
| `packages/core/test/fixtures/rewrite/10-external-css.css` | format |
| `packages/core/src/engine.test.ts` | format |
| `packages/core/src/rewrite/sourcemap.ts` | format |
| `packages/core/src/rewrite/css.test.ts` | format |
| `packages/core/src/rewrite/html.test.ts` | format |

## Actual code evidence and proposed patch references
### R01 — `packages/core/src/index.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/index.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
export type { RewriteOptions } from "./rewrite/css";
```
Proposed correction/design reference (NOT implemented or tested):
```text
export type { RewriteContext as RewriteOptions } from "./rewrite/html"; // proposed only if historical type contract matches; keep RewriteContext export
```

### R02 — `packages/core/src/adapters/cloudflare.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/adapters/cloudflare.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
fetch(request: Request, _env: unknown, _ctx: { waitUntil(p: Promise<unknown>): void }) {
  return app.fetch(request);
},
```
Proposed correction/design reference (NOT implemented or tested):
```text
async fetch(request: Request, _env: unknown, _ctx: { waitUntil(p: Promise<unknown>): void }) {
  return app.fetch(request);
},
```

### R02 — `packages/core/src/proxy/decompress.test.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/proxy/decompress.test.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
async function compress(text: string, format: CompressionFormat): Promise<Uint8Array> {
```
Proposed correction/design reference (NOT implemented or tested):
```text
async function compress(text: string, format: CompressionFormat): Promise<Uint8Array<ArrayBuffer>> { // existing body returns new Uint8Array(buf)
```

### R02/R13 — `packages/core/test/helpers/node-rewrite.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/test/helpers/node-rewrite.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
const headers = Object.fromEntries(out.headers.entries());
delete headers["content-length"];
```
Proposed correction/design reference (NOT implemented or tested):
```text
const headers: Record<string, string> = {};
out.headers.forEach((value, key) => {
  if (key !== "content-length") headers[key] = value;
});
```

### R03 — `packages/sdk/src/config.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/sdk/src/config.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
export function resolveConfig(
  options?: Partial<ResolvedSdkConfig>,
  global?: Window & { __COCPIT__?: Partial<ResolvedSdkConfig> },
): ResolvedSdkConfig {
```
Proposed correction/design reference (NOT implemented or tested):
```text
export type SdkConfigInput = Omit<Partial<ResolvedSdkConfig>, "autoTrack"> & {
  autoTrack?: Partial<ResolvedSdkConfig["autoTrack"]>;
};
// Use input type in resolveConfig, global and ClientInitOptions; preserve fully required output.
```

### R04 — `apps/docs/scripts/generate-config-reference.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/apps/docs/scripts/generate-config-reference.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
import type { ZodTypeAny } from "zod";
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Add direct zod devDependency ^3.23.8 (existing config range), reviewed frozen lockfile. Diagnose Starlight dependency types before any pin.
```

### R05 — `packages/react/src/CocpitProvider.tsx`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/react/src/CocpitProvider.tsx) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
return () => {
  if (initializedRef.current) {
    initializedRef.current = false;
    destroy();
    setClient(null);
  }
};
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Design: cancellable generation token for StrictMode cleanup/setup; semantic config changes reinit; actual unmount destroys once. Expose readiness internally; don't change public provider props.
```

### R05 — `packages/react/src/usePageview.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/react/src/usePageview.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
if (!firedRef.current) {
  firedRef.current = true;
  client.pageview();
}
```
Proposed correction/design reference (NOT implemented or tested):
```text
// ready is proposed internal context field.
if (!ready || firedRef.current) return;
firedRef.current = true;
client.pageview();
```

### R05 — `packages/react/src/useTrack.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/react/src/useTrack.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
return useCallback(
  (name: string, props?: Record<string, unknown>) => {
    if (typeof window === "undefined") {
      return;
    }
    client.track(name, props);
  },
  [client],
);
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Stable callback reads current ready client via ref; preserve SSR no-op. No stale client or dependency-based identity churn.
```

### R05 — `packages/react/src/__tests__/useToolRoute.test.tsx`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/react/src/__tests__/useToolRoute.test.tsx) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
afterEach(() => {
  window.history.pushState({}, "", "/");
  vi.unstubAllGlobals();
});
```
Proposed correction/design reference (NOT implemented or tested):
```text
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.pushState({}, "", "/");
});
```

### R06 — `packages/core/test/helpers/miniflare.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/test/helpers/miniflare.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
mf = new Miniflare({
  modules: true,
  modulesRoot: CORE_ROOT,
  scriptPath: WORKER_FILE,
  script,
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Proposed first probe; verify installed Miniflare API.
modules: true,
modulesRules: [{ type: "ESModule", include: ["**/*.js", "**/*.mjs"] }],
// Bundle actual dependency graph if required, never mock native rewriter.
```

### R07 — `packages/core/src/adapters/node.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/adapters/node.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
const server = serve({
  fetch: app.fetch,
  port,
  hostname,
});
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Await listening callback or error; read server.address() after readiness; return bound port, not requested port. Add port=0 and listen-failure regression.
```

### R07 — `apps/dashboard/tests/api-integration.test.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/apps/dashboard/tests/api-integration.test.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
const server = serve({ fetch: app.fetch, port: 0, hostname: "127.0.0.1" });
const addr = server.address() as AddressInfo;
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Await actual listening callback/error; assign cleanup handle promptly. No arbitrary delay.
```

### R08 — `apps/docs/src/content/docs/limitations/rewriter-limitations.md`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/apps/docs/src/content/docs/limitations/rewriter-limitations.md) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
> Source: [`packages/core/PARITY.md`](../../../packages/core/PARITY.md).
```
Proposed correction/design reference (NOT implemented or tested):
```text
> Source: [packages/core/PARITY.md](https://github.com/20apps-forge/Cocpit-engine/blob/main/packages/core/PARITY.md).
```

### R09 — `scripts/bench/fixtures/cold-start-child.mjs`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/scripts/bench/fixtures/cold-start-child.mjs) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
import { serveNode } from "../../packages/core/dist/adapters/node.js";
```
Proposed correction/design reference (NOT implemented or tested):
```text
import { serveNode } from "../../../packages/core/dist/adapters/node.js";
```

### R09 — `scripts/bench/fixtures/cf-worker.mjs`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/scripts/bench/fixtures/cf-worker.mjs) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
import { createEngine } from "../../packages/core/dist/index.js";
```
Proposed correction/design reference (NOT implemented or tested):
```text
import { createEngine } from "../../../packages/core/dist/index.js";
```

### R10 — `docker/Dockerfile`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/docker/Dockerfile) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
RUN pnpm install --frozen-lockfile || pnpm install
# ...
CMD ["node", "examples/node-express/dist/index.js"]
```
Proposed correction/design reference (NOT implemented or tested):
```text
RUN pnpm install --frozen-lockfile
# Build dependency graph; start verified artifact or CLI dev with mounted config and complete runtime deps. Not final Dockerfile.
```

### R10 — `examples/docker-vps/package.json`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/examples/docker-vps/package.json) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
"build": "tsc -p tsconfig.json",
"start": "node dist/server.js",
```
Proposed correction/design reference (NOT implemented or tested):
```text
// tsconfig rootDir '.' produces dist/src/server.js; align actual output and ESM imports, verify container. Not path-only fix.
```

### R11 — `packages/core/src/rewrite/html.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/rewrite/html.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
const rawHtml = await response.text();
const prePassedHtml = rewriteCssInlineInHtml(rawHtml, ctx);
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Stream original response through native transform. Bounded per-style chunk accumulation; no full HTML text() prepass; preserve canonical, srcset and CSS.
```

### R12 — `packages/core/src/collector.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/collector.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
const message = err instanceof Error ? err.message : "Collector callback failed";
return c.json({ error: "INTERNAL", message }, 500);
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Proposed after reproducing exposure; safe correlation only in logs.
return c.json({ error: "INTERNAL", message: "Collector callback failed" }, 500);
```

### R12 — `packages/core/src/proxy/decompress.ts`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/packages/core/src/proxy/decompress.ts) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
await reader.cancel();
return { response, decoded: false, encoding };
```
Proposed correction/design reference (NOT implemented or tested):
```text
// Reproduce clone-tee cancellation hang using a deadline; avoid awaiting sibling branch; preserve untouched original response.
```

### R14 — `.github/workflows/ci.yml`
[Exact immutable source](https://github.com/20apps-forge/Cocpit-engine/blob/48dc857595be7088296cc21c23449f78463fd256/.github/workflows/ci.yml) (search for excerpt below; whitespace shortened where needed).

Current code excerpt:
```text
needs: promote-lock
if: github.ref == 'refs/heads/final-recovery-01' && needs.promote-lock.result == 'success'
```
Proposed correction/design reference (NOT implemented or tested):
```text
# Remove temporary promote-lock job/dependency. Push main+candidate, PR main; contents: read; checkout persist-credentials false; frozen install + strict diagnostics; no deploy/publish.
```


## Guard
Verify exact SHA/tree, scope diff, all 43 original test paths and case preservation, no unrelated UI/dependency changes. Hosted CI only; no new features, publishing, deployment, paid resources, force push. Both planned patches remain under existing FINAL-RECOVERY-01.

## Phase 01 residual scope amendment — run 47216212501
Candidate 9499be2b87d034703de325afa7b0db70cb84af90, tree 2ab327a332ba1c26777765fdf2a0446a8138fa4b. CI artifacts 15779427342 SHA256 44db50a5ece3f0523b26d05affd3158b0bd9710d44278e6b38b4751d68e67031 (346217 bytes) and 15780101884 SHA256 90c58c2260265b42b2678c1dfad9c454f03c879962586ab1809acbbf5665ec48 (9895 bytes) independently downloaded, hash and checkout provenance verified. 246/272 root cases PASS, 42/43 files PASS, 26 Worker module failures; React 15/15, SDK 20/20, CLI 18/18, config 12/12, docs 3/3, dashboard 21/21, Node 1/1; package smoke PASS; frozen install PASS. Build 9/13, typecheck 12/18, 55 lint diagnostics, benchmark and all three Docker builds FAIL. 51-file safe Biome correction proposal generated; review exact paths and content before transfer.
R03/R04 residual: TS2322 in Node/Docker/Worker/Next/CLI due Zod optional fields allowing explicit undefined under exactOptionalPropertyTypes. Register exact paths packages/types/src/config.ts and packages/config/src/schema.test.ts: align existing public config optional types with actual schema (no behavior change); compile assignment regression for both defineConfig and parseConfig with explicit undefined; strict compiler retained. R06/R09 residual: ERR_MODULE_RULE for unreachable cheerio dynamic import. Existing paths packages/core/src/rewrite/html.ts, packages/core/package.json, packages/core/test/fixtures/rewriter-worker.mjs, packages/core/test/helpers/miniflare.ts, scripts/bench/fixtures/cf-worker.mjs, scripts/bench/latency.cf.ts: compile dedicated Worker-only artifact with compile-time native-only guard and real esbuild tree shaking, preserve generic Node entry, export Worker condition; parity/benchmark use actual built Worker artifact and native HTMLRewriter. No stub parser, no test comparison downgrade. R13 apply only reviewed safe formatter proposal inside exact allowlist; existing UI toast semantic change needs visual verification. R04 remaining vendor Starlight/i18next/js-yaml types require compatible dependency resolution, not compiler suppression. R12 pending decompression overflow and security negatives; R16 conflicting original roadmap (SDK injection/general CORS/auth/CLI deploy) versus phase-specific deferrals is unresolved; no new feature or live deployment. Phase 01 remains OPEN.

R03/R04 exact-path extension: packages/core/src/cookies.ts (resolveCookiePolicy input accepts explicit undefined consistently with Zod ToolCookiePolicy; normalized output unchanged). This extends the registered optional-property correction only. All three new exact paths included in consolidated allowlist.

## Phase 01 second qualification audit — 47217686350
Exact tested SHA ebeca0377f99551e1be53f8172e5fde01c15121b, tree 7346d23de8e84ad0a67343830e6e941ee4f8a27e. Both jobs FAIL. Independently verified artifact 15780485316 (379064 bytes; SHA256 083469afca2416dc76ca139886d3136f088eca28bde770210077bfc05571674a), Docker artifact 15781175039 (9859 bytes; SHA256 6fccdebb31558261631de1539f17f00c5fb88cb766051f7e6434afd8ea017cdb), both provenance match. Check 18/23 gates PASS; build 13/13 PASS, typecheck 17/18; 265/274 root cases PASS, 42/43 files; CF parity 30/39 (9 body exact-equality failures only; native Worker executes, all headers and other body cases pass). Config typing resolved, benchmark PASS (Node cold p50 33.661ms, Node latency p50 1.371ms/p95 2.574ms, CF latency p50 1.169ms/p95 1.895ms, 1000 samples each). Three Docker images build successfully; all startup requests reset immediately, no container log yet. Do not count startup as PASS. R06: Node Cheerio/parse5 moves whitespace after explicit closing html tag into body; Worker preserves bytes. Preserve source trailing whitespace outside html in Node serialization (no comparison normalization/fixture edits); add regression retaining body whitespace and outside suffix. R04: upstream Starlight 0.28.6 package ships i18n.d.ts augmentation and locals.d.ts, neither included by docs tsconfig. Include real upstream declarations, add pinned @types/js-yaml 4.0.9 root dev-only for actual missing vendor declaration (no compiler suppression). Lock add one package/importer/snapshot; integrity corroborated at https://pigweed.googlesource.com/third_party/github/aspect-build/rules_js/+/refs/heads/upstream/main/pnpm-lock.yaml; frozen hosted install validates. R10: readiness probe must retry reset as well as refused, only pass actual HTTP fixture and rewritten asset; collect container state/logs. R13: exact two formatter fixes in artifact. R15: add strict gzip gate using actual output including shared core chunks, no budget relaxation. All paths already in 153-path allowlist: packages/core/src/rewrite/html.ts, html.test.ts, apps/docs/tsconfig.json, package.json, pnpm-lock.yaml, .github/workflows/ci.yml, packages/config/src/schema.test.ts, packages/types/src/config.ts. R12 security/browser and R16 unresolved contracts remain open; no Phase 02.

### R12 privacy and cancellation follow-up, before source changes
Static source reproduction at 6c90fc18ef0ccd896f6f572c6c86f30f15602c98: proxy.ts error logging includes targetStr (full upstream URL/query) and raw error message; engine.ts forwards err.message for 502/503/504 and raw unknown error to logger; incoming request.signal is not propagated to attempt controller or retry scheduler. Existing collector negative HMAC tests check statuses but not delivery count for future/tampered/wrong-key variants. Exact existing allowlist paths packages/core/src/proxy.ts, proxy.test.ts, engine.ts, engine.test.ts, collector.test.ts. Preserve typed internal errors, status/code/requestId/attempts and timeout/retry policy; redact public proxy error messages and logs, pass request signal to upstream attempts and retry scheduler, remove listener after attempt. Add explicit secret-marker regression, aborted in-flight retry prevention, and no-ingestion HMAC negative matrix. No new security feature or unrelated behavior. No change to 503 semantics or retry budgets without separately reproduced contract evidence.

## Third qualification — 47218731693
Exact tested candidate 6c90fc18ef0ccd896f6f572c6c86f30f15602c98/tree 76595585b067e7fa380f0009d65d2b8bba0c592a. Verified check artifact 15779034326 (373785 bytes, SHA256 c2b7532111f2e4279b14ea0c6a1d6d46dbbd92583c4fec47320e4ee330e3b0b3). 23/24 check gates PASS; 275/275 root cases, 43/43 files, 39/39 actual Worker/Node parity, 13/13 build, zero Biome diagnostics (231 files), package imports/require and actual gzip sizes SDK IIFE 3933 bytes, ESM 3765 bytes, core ESM plus shared chunks 12151 bytes; bench PASS, cold start p50 39.815ms, Node p50 1.547ms/p95 2.760ms, CF p50 1.293ms/p95 1.701ms, 1000 samples each. Frozen install PASS including @types/js-yaml; missing YAML error gone. Only docs typecheck remains (two vendor translation TFunction TS2345 in asides.ts and expressive-code/translations.ts). Previous include entries under node_modules were insufficient. Explicit tsconfig files entries for actual installed Starlight i18n/locals declarations (bypass default discovery exclusion, not compiler errors); add tsc file-inclusion evidence to CI. No weakening strict checks. Exact existing paths apps/docs/tsconfig.json and .github/workflows/ci.yml. Docker job still pending at audit; do not count PASS. Pending source security patch separately staged for next exact candidate.

## Phase 01 remaining acceptance closeout — scope locked 2026-12-04
Entry 41830ebc135ff9bf2c3d915df8f7d5a62a2a47a1/tree 4c83cf6ccb4e123413866baaf41874adc287c681, main unchanged. Rechecked SHA256 of both run 47219526521 artifacts and exact checkout. R04: previous direct files inclusion creates symlink/realpath duplicate modules; actual TS2307 astro-expressive-code/i18next/bcp-47 and secondary TS2578/implicit-any errors. Use existing apps/docs/package.json and tsconfig.json to resolve Starlight declaration root paths with realpathSync via TypeScript compiler API, parse project config, retain all compiler options and all pre-emit diagnostics, hard fail any errors. No suppression or version change. R13 exact runner-proposed engine.ts formatting. R11 existing parity.test.ts, rewriter-worker.mjs and Miniflare helper: actual Worker chunk-fed large HTML, incremental output evidence, oversized style preservation and following style rewrite. Preserve all 39 strict fixture assertions. R12 existing collector.test.ts: missing/invalid signatures must not ingest; actual callback and cancellation regressions retained. R15 existing ci.yml: isolated local hosted browser SDK native ESM/IIFE and browser-bundled CJS, PHP example with local artifact substitution in temporary directory, CLI dev actual loopback smoke; independent gate exit status and artifact evidence. No external live service or new paid resource. R16 existing PARITY.md, rewriter-limitations.md, project/07-FEATURES.md, project/19-OPEN-QUESTIONS.md, notes/audit/known-issues.md: reconcile proven behaviors and explicit deferred features, do not mark unresolved contract conflicts as implemented. UI real-browser visual parity remains separate until actual evidence; no UI source modification. All paths already present in 153-path allowlist. No new file necessary; no changes to dependency resolution, public version, main, deploy/release. New tests only after this committed scope record. Phase 01 OPEN until required evidence.


### R04 residual exact-path lock — 2026-12-04
Run 47221744248 exact source 70c6915150c7ea3ad8741b9748fb0284680bcc43/tree 8b8655f93fdca1481a686d8bfdb224b93d627ec8: 27/28 gates, 279/279 tests, 40/40 parity+streaming, 13/13 build, strict lint and real Chromium SDK/PHP/CLI/apps PASS; Docker 3/3 PASS. Check artifact 15781737149 SHA256 51b3d4fffbacc93d1478cd87bb92bd10ee100892ad76bf2b0f36159186ae90ef; Docker artifact 15782207063 SHA256 b0162ae6810ba2767f6ae58ce3d980288c8ae699ccc1cac16e74208f4de438ba; both downloaded and verified. R04 now only TS2345 in Starlight 0.28.6 asides.ts:171 and expressive-code/translations.ts:32: inferred translation keys empty. Upstream createTranslationSystem.ts unions UserI18nKeys with keyof StarlightApp.I18n; use that supported ambient extension in existing apps/docs/src/content/config.ts, declaring only exact existing built-in translation keys from upstream schema, no index signature, no any, no suppression, no runtime collection or translation edits. Add this one existing file to Phase 01 R04 allowlist before modification. Keep canonical type roots, full diagnostics, dependencies, tests, UI and version unchanged. Requalify exact candidate. Phase 01 remains open pending evidence.


## Phase 01 / PATCH-01 — scoped acceptance CLOSED (2026-12-04, Asia/Dhaka)

Exact qualified source: f64e49a871e7771f22e065a386567b0ad0eccc01; tree 5da983be149b37311d91c4ef0942474a7af3ffba. [CI 47222965398](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47222965398): check job 144669766583 SUCCESS; docker-smoke job 144669767111 SUCCESS. Both downloaded ZIP digests and embedded checkout identity independently verified:
- Check artifact 15781319393, 407218 bytes, SHA256 e548e227be944864eef6556d103036ed9bd94d70caf5a7463506217b19c8ec8c.
- Docker artifact 15780849652, 12459 bytes, SHA256 73eeee9c1810a6d32f062bbccb9429c13b7cb71697cf1004c5c93fb586b48713.
- Node 20.20.2, pnpm 9.15.0; frozen lock SHA256 2ae8ca3106e90c9fc8c14faa5fcde495a14f2be6315811b7330438b54cc40de2.
- 28/28 check gates exit 0; build 13/13, typecheck 18/18 (5 cached prerequisite tasks; docs typecheck actually executed), strict Biome 231 files clean, root 279/279 in 43/43 files, native Worker parity+streaming 40/40. Six tarballs opened independently: every declared export/main/module/types file target present, versions 0.0.0; actual import/require smoke PASS.
- R04: canonical realpath vendor declaration roots, full TS pre-emit diagnostics and 40 actual Starlight 0.28.6 built-in literal translation keys via supported StarlightApp.I18n extension; no compiler suppression, runtime translation/config mutation, dependency upgrade or index-signature bypass. R13 clean. R11: actual 2 MiB chunk-fed native Worker, early output and oversized-style preservation with subsequent rewriting; normal 39 strict assertions unchanged. R12: denied missing/invalid/expired HMAC cannot ingest; security/callback/cancellation and retry regressions pass.
- R15: real Google Chrome 158.0.8127.36; native ESM/IIFE and browser-bundled CJS each delivered 3 events, ignored/password fields excluded. PHP local built-artifact integration (405/400 negatives, real browser event delivery); built CLI init/add-route/prepare four platforms/dev proxy/shutdown; dashboard/playground/docs browser render. Root/Docker VPS/Coolify 3/3 built and running with actual rewritten fixture and canonical URL. Compose 3/3. Startup probes saw transient reset/500 before readiness; bounded retries ultimately succeeded, no uninterrupted startup claim.
- Bench: 9 size targets, 0 failure/0 warning; gzip IIFE 3933 B (<15360), ESM 3765 B (<12288), core ESM+shared 12176 B (<25600). Cold p50/p95 31.608/34.538 ms; Node p50/p95/p99 1.330/2.393/3.614 ms; CF p50/p95/p99 1.138/1.596/4.419 ms, 1000 requests each. Controlled local hosted fixture, not live production measurements.
- Exact scope audit planning 54b0ca9cbe2214a5e11710d7383e5ac3823b100b to qualified source: 110 changed paths, all within amended 154-path allowlist, 0 outside/deleted. Original 43 test paths retained; 20 modified test files reviewed for literal it/test/describe names and skip/only/todo additions: none missing or added skips; root count original 271 + 8 new = 279. Tree 500 blobs/614 entries, not truncated. Main 529d3c6e15d2e089429655be146a248603b7990a unchanged. CI read-only auto push/PR; release/deploy manual main-only explicit confirmation; no publication, release, deployment, paid resource, version promotion, main sync, force push or local heavy build.

R16 corrected actual documentation/ledger (explicit SDK host integration, actual APIs/schema/defaults, bounded streaming, operator-owned target policy). Phase 01 CLOSED for approved existing-code recovery and local hosted qualification; planned patches 1/2. NOT full v0.1 production acceptance. Residual R15/R16 in already-planned Phase 02: final measured benchmark baseline/report, folder README/manifests, original phases 00–15 reconciliation, real-browser visual equivalence of prior Toast semantic change (current app smoke only; no new UI change), broader/external runtime qualification if separately authorized. Immutable original roadmap conflicts remain explicit product decisions: automatic SDK/custom HTML injection, generic CORS/auth middleware vs phase exclusion, deploy vs prepare-only, SSRF guard vs operator-owned targets. No unauthorized feature implementation or silent acceptance of these items. Build warnings remain (Next typedRoutes migration, import-fresh dynamic dependency, Turbo output notices, Vite CJS API deprecation, absent NODE_AUTH_TOKEN for no-publish CI; expected test error logs). These are not failed gates; no blanket warning-free build claim. Phase 02 not started, needs explicit approval. Final production NO-GO until applicable final gates and independent review, required external authorization/contract decisions; do not publish/deploy/merge on Phase 01 evidence. Documentation-only closeout descendant records this exact tested source; it is not a new tested source.


## Phase 02 / PATCH-02 exact execution lock — 2026-12-04
Approved input 294a7badec5488a8349bd1d048fa0e8b9e46eaa0, tree bc98f98ceb639b38c41c3ec04c76291abb9c44ee, main 529d3c6e15d2e089429655be146a248603b7990a; CI 47222965398 success, qualified f64e49a871e7771f22e065a386567b0ad0eccc01. R17: six public package manifests and SDK exported version only, 0.0.0 -> 0.1.0; preserve dependency specifiers/workspace links; consume 14 historical changesets into per-package changelogs and root record without invoking publication or creating tags. Private package versions unchanged. R16: create actual missing README/MANIFEST pairs and reconcile all 115 directory/root manifests against tracked files only; docs collection records have draft:true, no public navigation change. Preserve original phase records and append evidence reconciliation; frozen older baselines read-only. R15: use verified Phase 01 benchmark ZIP sample as initial baseline, preserve tolerance, archive measured payload (or exact verified source subset if raw transfer unavailable), generate report on hosted CI; qualify new version against existing budgets. CI add independent strict package version/packed workspace dependency, folder inventory, and browser Toast comparison (actual old component from immutable 48dc8575 and current, same CSS, local fixture); retain all 28 prior gates and Docker targets, no source/UI modification except SDK version. No new external service, no paid resources, no publish, release, tag or merge. Scope includes exact final freeze path; freeze only after verified exact candidate; independent review/external runtime/product decisions remain separately gated. New measured archive path if needed must be registered before adding. No phase expansion.

### Phase 02 effective exact allowlist (289 paths)
```text
.changeset/MANIFEST.md
.changeset/README.md
.changeset/analytics-dashboard.md
.changeset/cf-parity.md
.changeset/cli-package.md
.changeset/config.json
.changeset/core-engine.md
.changeset/css-js-rewriting.md
.changeset/docs-site.md
.changeset/example-expansion.md
.changeset/performance-benchmarks.md
.changeset/playground-app.md
.changeset/production-hardening.md
.changeset/react-bindings.md
.changeset/sdk-collector.md
.changeset/security-and-auth.md
.changeset/v0-1-0.md
.changeset/witty-pandas-foundation.md
.github/MANIFEST.md
.github/README.md
.github/workflows/MANIFEST.md
.github/workflows/README.md
.github/workflows/ci.yml
CHANGELOG.md
MANIFEST.md
README.md
apps/MANIFEST.md
apps/dashboard/.dashboard/MANIFEST.md
apps/dashboard/.dashboard/README.md
apps/dashboard/MANIFEST.md
apps/dashboard/scripts/MANIFEST.md
apps/dashboard/scripts/README.md
apps/dashboard/src/MANIFEST.md
apps/dashboard/src/README.md
apps/dashboard/src/lib/MANIFEST.md
apps/dashboard/src/lib/README.md
apps/dashboard/src/server/MANIFEST.md
apps/dashboard/src/server/README.md
apps/dashboard/src/state/MANIFEST.md
apps/dashboard/src/state/README.md
apps/dashboard/src/ui/MANIFEST.md
apps/dashboard/src/ui/README.md
apps/dashboard/tests/MANIFEST.md
apps/dashboard/tests/README.md
apps/docs/MANIFEST.md
apps/docs/public/MANIFEST.md
apps/docs/public/README.md
apps/docs/scripts/MANIFEST.md
apps/docs/scripts/README.md
apps/docs/src/MANIFEST.md
apps/docs/src/README.md
apps/docs/src/assets/MANIFEST.md
apps/docs/src/assets/README.md
apps/docs/src/content/MANIFEST.md
apps/docs/src/content/README.md
apps/docs/src/content/docs/MANIFEST.md
apps/docs/src/content/docs/README.md
apps/docs/src/content/docs/concepts/MANIFEST.md
apps/docs/src/content/docs/concepts/README.md
apps/docs/src/content/docs/contributing/MANIFEST.md
apps/docs/src/content/docs/contributing/README.md
apps/docs/src/content/docs/contributing/architecture.md
apps/docs/src/content/docs/deployment/MANIFEST.md
apps/docs/src/content/docs/deployment/README.md
apps/docs/src/content/docs/getting-started/MANIFEST.md
apps/docs/src/content/docs/getting-started/README.md
apps/docs/src/content/docs/getting-started/first-route.md
apps/docs/src/content/docs/getting-started/installation.md
apps/docs/src/content/docs/getting-started/quickstart-cloudflare.md
apps/docs/src/content/docs/guides/MANIFEST.md
apps/docs/src/content/docs/guides/README.md
apps/docs/src/content/docs/limitations/MANIFEST.md
apps/docs/src/content/docs/limitations/README.md
apps/docs/src/content/docs/limitations/rewriter-limitations.md
apps/docs/src/content/docs/packages/MANIFEST.md
apps/docs/src/content/docs/packages/README.md
apps/docs/src/content/docs/packages/cli.md
apps/docs/src/content/docs/packages/config.md
apps/docs/src/content/docs/packages/core.md
apps/docs/src/content/docs/packages/react.md
apps/docs/src/content/docs/packages/sdk.md
apps/docs/src/content/docs/packages/types.md
apps/docs/src/content/docs/reference/MANIFEST.md
apps/docs/src/content/docs/reference/README.md
apps/docs/src/content/docs/reference/cli-reference.md
apps/docs/src/content/docs/reference/core-api.md
apps/docs/src/content/docs/reference/react-api.md
apps/docs/src/content/docs/reference/sdk-api.md
apps/docs/tests/MANIFEST.md
apps/docs/tests/README.md
apps/playground/.playground/MANIFEST.md
apps/playground/.playground/README.md
apps/playground/MANIFEST.md
apps/playground/fixtures/MANIFEST.md
apps/playground/fixtures/README.md
apps/playground/src/MANIFEST.md
apps/playground/src/README.md
apps/playground/src/lib/MANIFEST.md
apps/playground/src/lib/README.md
apps/playground/src/server/MANIFEST.md
apps/playground/src/server/README.md
apps/playground/src/state/MANIFEST.md
apps/playground/src/state/README.md
apps/playground/src/ui/MANIFEST.md
apps/playground/src/ui/README.md
apps/playground/tests/MANIFEST.md
apps/playground/tests/README.md
docker/MANIFEST.md
docs/BENCHMARKS.md
docs/MANIFEST.md
docs/getting-started/MANIFEST.md
docs/getting-started/index.md
docs/guides/MANIFEST.md
docs/guides/deployment.md
docs/guides/sdk-reference.md
docs/help/MANIFEST.md
docs/help/index.md
docs/index.md
docs/settings/MANIFEST.md
docs/settings/index.md
docs/workflows/MANIFEST.md
docs/workflows/index.md
examples/MANIFEST.md
examples/cloudflare-worker/MANIFEST.md
examples/cloudflare-worker/src/MANIFEST.md
examples/cloudflare-worker/src/README.md
examples/coolify/MANIFEST.md
examples/coolify/__tests__/MANIFEST.md
examples/coolify/__tests__/README.md
examples/docker-vps/MANIFEST.md
examples/docker-vps/__tests__/MANIFEST.md
examples/docker-vps/__tests__/README.md
examples/docker-vps/nginx/MANIFEST.md
examples/docker-vps/nginx/README.md
examples/docker-vps/src/MANIFEST.md
examples/docker-vps/src/README.md
examples/nextjs-app/MANIFEST.md
examples/nextjs-app/__tests__/MANIFEST.md
examples/nextjs-app/__tests__/README.md
examples/nextjs-app/app/MANIFEST.md
examples/nextjs-app/app/README.md
examples/nextjs-app/app/api/MANIFEST.md
examples/nextjs-app/app/api/README.md
examples/nextjs-app/app/api/collect/MANIFEST.md
examples/nextjs-app/app/api/collect/README.md
examples/nextjs-app/app/tools/MANIFEST.md
examples/nextjs-app/app/tools/README.md
examples/nextjs-app/app/tools/[...path]/MANIFEST.md
examples/nextjs-app/app/tools/[...path]/README.md
examples/node-express/MANIFEST.md
examples/node-express/__tests__/MANIFEST.md
examples/node-express/__tests__/README.md
examples/node-express/fixtures/MANIFEST.md
examples/node-express/fixtures/README.md
examples/node-express/src/MANIFEST.md
examples/node-express/src/README.md
examples/php-site/MANIFEST.md
infrastructure/MANIFEST.md
infrastructure/cloudflare/MANIFEST.md
infrastructure/coolify/MANIFEST.md
infrastructure/nginx/MANIFEST.md
notes/00-INDEX.md
notes/001_PRODUCTION_FORENSIC_AUDIT.md
notes/002_PRODUCTION_UPDATE_ROADMAP.md
notes/003_PHASE_PROGRESS_LOG.md
notes/004_ERROR_HANDLING_AUDIT.md
notes/005_ACTUAL_IMPLEMENTATION_LEDGER.md
notes/006_EXACT_SCOPE_AND_CODE_PATCH_REFERENCE.md
notes/007_FINAL_ACCEPTANCE_AND_RESUME.md
notes/01-CURRENT-STATE.md
notes/02-PHASE-OVERVIEW.md
notes/03-SCOPE-LOCK.md
notes/08-CHANGELOG-BRIEF.md
notes/09-RISK-REGISTER.md
notes/99-OPEN-QUESTIONS.md
notes/BASELINE/2026-12-04_PHASE02_CANDIDATE_FREEZE.md
notes/BASELINE/MANIFEST.md
notes/FINAL-RECOVERY-01.md
notes/MANIFEST.md
notes/audit/MANIFEST.md
notes/audit/README.md
notes/audit/final-green-run.md
notes/audit/freeze-declaration.md
notes/audit/known-issues.md
notes/audit/phase-audit-report.md
notes/audit/public-api-verification.md
notes/benchmarks/2026-12-03T23-00-50-737Z-f64e49a.json
notes/benchmarks/MANIFEST.md
notes/phases/MANIFEST.md
notes/phases/README.md
notes/phases/phase-00-project-brief.md
notes/phases/phase-01-workspace-foundation.md
notes/phases/phase-02-core-engine.md
notes/phases/phase-03-browser-sdk.md
notes/phases/phase-04-react-bindings.md
notes/phases/phase-05-cli.md
notes/phases/phase-06-full-css-js-rewriting.md
notes/phases/phase-07-cf-native-rewriter-tests.md
notes/phases/phase-08-example-expansion.md
notes/phases/phase-09-docs-site.md
notes/phases/phase-10-playground.md
notes/phases/phase-11-production-hardening.md
notes/phases/phase-12-security-and-auth.md
notes/phases/phase-13-sdk-analytics-dashboard.md
notes/phases/phase-14-performance-benchmarks.md
notes/phases/phase-15-v01-freeze-and-audit.md
notes/templates/MANIFEST.md
notes/templates/README.md
packages/MANIFEST.md
packages/cli/CHANGELOG.md
packages/cli/MANIFEST.md
packages/cli/package.json
packages/cli/src/MANIFEST.md
packages/cli/src/README.md
packages/cli/src/__tests__/MANIFEST.md
packages/cli/src/__tests__/README.md
packages/cli/src/commands/MANIFEST.md
packages/cli/src/commands/README.md
packages/cli/src/lib/MANIFEST.md
packages/cli/src/lib/README.md
packages/cli/src/templates/MANIFEST.md
packages/cli/src/templates/README.md
packages/cli/src/templates/worker/MANIFEST.md
packages/cli/src/templates/worker/README.md
packages/config/CHANGELOG.md
packages/config/MANIFEST.md
packages/config/package.json
packages/config/src/MANIFEST.md
packages/config/src/README.md
packages/core/CHANGELOG.md
packages/core/MANIFEST.md
packages/core/PARITY.md
packages/core/package.json
packages/core/src/MANIFEST.md
packages/core/src/README.md
packages/core/src/adapters/MANIFEST.md
packages/core/src/adapters/README.md
packages/core/src/collector/MANIFEST.md
packages/core/src/collector/README.md
packages/core/src/middleware/MANIFEST.md
packages/core/src/middleware/README.md
packages/core/src/proxy/MANIFEST.md
packages/core/src/proxy/README.md
packages/core/src/rewrite/MANIFEST.md
packages/core/src/rewrite/README.md
packages/core/src/utils/MANIFEST.md
packages/core/src/utils/README.md
packages/core/test/MANIFEST.md
packages/core/test/README.md
packages/core/test/fixtures/MANIFEST.md
packages/core/test/fixtures/README.md
packages/core/test/fixtures/rewrite/MANIFEST.md
packages/core/test/fixtures/rewrite/README.md
packages/core/test/helpers/MANIFEST.md
packages/core/test/helpers/README.md
packages/react/CHANGELOG.md
packages/react/MANIFEST.md
packages/react/package.json
packages/react/src/MANIFEST.md
packages/react/src/README.md
packages/react/src/__tests__/MANIFEST.md
packages/react/src/__tests__/README.md
packages/sdk/CHANGELOG.md
packages/sdk/MANIFEST.md
packages/sdk/package.json
packages/sdk/src/MANIFEST.md
packages/sdk/src/README.md
packages/sdk/src/events/MANIFEST.md
packages/sdk/src/events/README.md
packages/sdk/src/index.ts
packages/sdk/src/utils/MANIFEST.md
packages/sdk/src/utils/README.md
packages/types/CHANGELOG.md
packages/types/MANIFEST.md
packages/types/package.json
packages/types/src/MANIFEST.md
packages/types/src/README.md
pnpm-lock.yaml
project/17-ROADMAP.md
project/FINAL-RECOVERY-01.md
project/MANIFEST.md
project/features/MANIFEST.md
project/logs/MANIFEST.md
project/planning/MANIFEST.md
scripts/MANIFEST.md
scripts/bench/MANIFEST.md
scripts/bench/baselines.json
scripts/bench/fixtures/MANIFEST.md
scripts/bench/fixtures/README.md
```


### Phase 02 residual correction lock — CI 47226923519
Exact tested 6171049bad8055f07d50795dd3ce6bce857223d1/tree 11126ed70d08df8d67b1ff5c1180adae391cfec9. Check artifact 15784920737, 516847 bytes, SHA256 8e71a2d15cc8fdd486ec0b1de9bccad98a99a14d7e78dc56ac336cd08c20ea86 verified, embedded checkout and frozen lock match. 29/35 gate statuses exit 0, six fail: Astro build, dependent typecheck/link tests/root test and browser; Changesets plan. 278/279 root tests, 40/40 parity+streaming, strict lint, six packed 0.1.0 packages, SDK browser delivery, seed 100, eight exact before/after Chromium visual pairs, baseline/report and benchmark PASS. Astro 4 UnknownContentCollectionError caused by root src/content/README.md and MANIFEST.md (collection directory requirement). Remove only these two newly added files; strict explicit exception to every-folder convention, their full direct inventory and purpose embedded in parent src/README.md, parent manifest lists content directory. Preserve draft internal records inside actual docs collection. Inventory gate must verify absence of prohibited root records, exact embedded inventory and actual successful rendered docs dist, not pass vacuously on missing dist. No changes to Astro source/config, tests or dependencies. Changesets config ignore names apps/* and examples/* invalid; replace with exact eight private workspace package names (verified manifests), preserve public registry/access and lock. Empty MANIFEST frontmatter retains existing empty changeset convention, no pending version bumps; document special behavior. R16 public version drift: amend exact additional paths below for correct unpublished candidate version and local built-artifact installation/CLI guidance; update actual phase01 parity evidence, root README CI link and remove unsupported publication/SEO guarantees. No live endpoints, no application logic change. Keep 35 gates and Docker qualification. No new source beyond approved correction. Phase 02 OPEN pending exact qualification.


### Phase 02 residual audit — CI 47228301668
Exact source c00200bf9e255dd85257ed9966252de7b10ca2f2/tree dfc228a3c46cd74e4076173921372976ae1a5fed. Verified check ZIP 15785401391, 524709 bytes, SHA256 7af9ef1dbf68625cd9684d86aadb536b28ee5f72f573faddeae95d9c84009e62; checkout and lock digest match. 32/35 gates pass, build/typecheck, 30 rendered pages/inventory, Changesets plan, packed version, browser and eight visual pairs pass. Root 277/279: CLI page 16 lines violates existing >=20 criterion and local fixture code sample double-quoted src matches strict link checker. Correct only the two already allowed guide paths with substantive CLI usage and a real SVG local fixture using single-quoted HTML attributes; preserve both tests, verify all changed required pages line counts. Benchmark failure cold-start p50 42.065 ms exceeds frozen 31.608 × 1.3 = 41.0904 ms; other measurements pass. Earlier versioned run p50 40.257 ms passed. No benchmark or runtime code, baseline, thresholds, retry policy or dependency changes. Fresh full qualification required for documentation correction; record both measurements, do not assume jitter conclusively proven or accept failed budget. Historical phase records reconciled without marking conflicting product requirements complete.


### R15 benchmark execution-context correction (scope locked before workflow change)
CI 47229103832 exact e1339703fdf0fb6cae000d7afddd3d125565f5a3/tree 6413f07b2a7d9ffbbfa00613766deee65062a88c: independently verified check ZIP 15786400608 (523103 bytes, SHA256 e49dc096544afdea3d202f3e51346204cb7d4a410631bcbf7187e5470f75f433), lock/checkout match. All 34 non-bench gates pass: 279/279, 40/40, 13/13 build, 18/18 typecheck, strict lint, docs 30/30 and 8 visual pairs. Cold p50 43.144 ms > 41.0904 ms, p95 44.962; Node p50/p95/p99 1.601/2.536/4.038; CF 1.401/1.926/5.005; 1000 each, 9 size targets 0 fail/warn. Full qualification FAIL. Compare independently extracted tarballs from accepted Phase01 ZIP 15781319393 and this ZIP: all core dist 24/24, config/types/react/cli dist 6/6 each byte-identical, SDK 10 output files version-related changes. No evidence of changed engine executable causing cold-start regression. Workflow comparison establishes baseline measured bench immediately after original gzip gate, whereas Phase02 added 16 Chromium screenshots, render builds, seeder and other workloads before bench. Runner context is not equivalent; causation not proven. Correct existing allowed .github/workflows/ci.yml only: move baseline report check and benchmark/report to immediately after gzip gate, before added visual/seeder workload (same position as Phase01 benchmark except lightweight report reproducibility check). Capture CPU count/load and process name/CPU counts before and after bench without secrets or command arguments. No benchmark algorithm, sample count, thresholds, frozen baseline, gate exit aggregation, application, UI, dependency or test changes; exactly one strict measurement, no retries, no best-of. Preserve all 35 gates and Docker. If corrected exact qualification fails, record blocker rather than rebaseline or rerun blindly. No freeze until actual full acceptance.


## Phase 02 / PATCH-02 terminal qualification audit — 2026-12-04 (Asia/Dhaka)

**Status: OPEN / BLOCKED — performance acceptance. Production NO-GO. No accepted freeze.**

Exact tested source `780dec067fbbfd7965cd90f0b0869fa8337c0029`, tree `89de307bda2b68ac266fe0769f4c90cc80b5cbec`, branch final-recovery-01; [CI 47229937085](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229937085), check 144694039123 FAILURE, Docker 144694039529 SUCCESS. Both artifacts downloaded, independently SHA256-verified and embedded checkout matches exact source/tree. Check artifact [15785939900](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229937085/artifacts/15785939900), 524310 bytes, SHA256 fd13c0393b595cf34c4da7188b8c92cb148b6f3023611771992f45c94c4b6074; Docker [15786097362](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229937085/artifacts/15786097362), 12472 bytes, SHA256 a7d9213a5125d69fca16b164b4a13a65269556fd83e51eeefe8e53c3f3a6a604. Node v20.20.2, pnpm 9.15.0; unchanged lock SHA256 2ae8ca3106e90c9fc8c14faa5fcde495a14f2be6315811b7330438b54cc40de2.

34/35 check gates PASS (97.14%), only bench exits 1. Regression 279/279 across 43/43 files, native parity+streaming 40/40, build 13/13, typecheck 18/18 (5 prerequisite cached), strict Biome 232 files, six packed 0.1.0 manifests/import and dependency checks, SDK browser ESM/CJS/IIFE, PHP/CLI/apps browser, eight exact before/after Toast comparisons, dashboard seed 100, changeset plan 0 releases, docs 30 real pages and 114 exact README/MANIFEST pairs plus one embedded Astro root exception, 3/3 Compose, 3/3 Docker built/running/rewritten fixture body with canonical link. Actual gzip SDK IIFE 3934 B (<15360), SDK ESM 3769 B (<12288), core ESM+shared 12176 B (<25600). Build warnings remain nonfatal, not blanket warning-free. R17 version preparation and R16 scoped documentation/reconciliation implemented and qualified; R15 functional/browser/size gates pass, performance FAIL; R18 final acceptance/freeze OPEN. Phase01 scoped recovery remains DONE; Phase02 implementation performed, closure blocked; completed planned patches 1/2. No final main sync.

### Preserved benchmark evidence (not accepted baseline)

Raw sample `2026-12-03T23-46-11-827Z-780dec0.json` in check artifact, SHA256 7c332d11d3479508732a4d2e5174d3cb409fa743a541baf61bef09e641ec4640, status fail; full 10 cold and 1000 each latency samples plus generated BENCHMARKS.md in artifact. Do not replace frozen baseline or accepted baseline report with this failed measurement. Exact metrics:

| Metric | Frozen reference | Existing multiplier | Limit ms | Latest ms | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Cold p50 | 31.608 | 1.3 | 41.0904 | 49.810 | FAIL |
| Node p50 | 1.330 | 1.3 | 1.729 | 2.043 | FAIL |
| Node p95 | 2.393 | 1.4 | 3.3502 | 3.251 | PASS |
| CF p50 | 1.138 | 1.3 | 1.4794 | 1.868 | FAIL |
| CF p95 | 1.596 | 1.4 | 2.2344 | 2.292 | FAIL |

Cold p95/p99 53.591/53.591 ms; min/max 48.164/53.591 ms; Node p99 4.721 ms, throughput 461.17 req/s; CF p99 5.586 ms, throughput 512.64 req/s; 100 warmup each, 1000 measured each. All 9 bundle-size targets pass, no warnings. Prior versioned runs 47226923519 cold p50 40.257 PASS, 47228301668 42.065 FAIL, 47229103832 43.144 FAIL. Prior run 47229103832 Docker check artifact 15785087504 12567 bytes SHA256 b82825e202aec5f75219c61d3f384996714f6abbfb670e13695099103b59cbf3 verified checkout and three bodies/running states. Last ordering correction restored bench before new residual workload and recorded runner context. 4 CPUs; loadavg before 5.35/2.57/1.00, after 5.08/2.56/1.01. No Chromium process in captured top process list. Context variance plausible, causation not established; ordering change did not resolve failure. Phase01 accepted and prior exact versioned artifact comparison showed byte-identical dist files core 24/24, config/types/react/cli 6/6 each, SDK version-related changes only. No proven runtime source regression or justified code optimization yet. Do not reset baseline, relax limits, change sample counts or select best-of; no blind rerun. Next targeted forensic qualification should compare immutable Phase01 baseline and versioned artifacts in matched controlled runner context (including CPU/load, cold child and latency samples) and isolate demonstrated cause before any patch, while keeping existing absolute acceptance gate. A fresh exact candidate must pass all mandatory gates before accepted freeze. Existing historical roadmap conflicts, independent human review and external live verification remain explicitly gated and separate approval required for main sync.

Scope vs Phase02 entry: 278 changed paths, zero outside 289-path lock; 43 original test blob identities unchanged; 15 intentional consumed historical changeset files removed, no other removal vs entry. 644 blobs/758 recursive entries; source tree complete. Only public manifests/SDK version, allowed CI/Changesets configuration, initial measured baseline/summary and documentation changed. All six public package manifests differ from entry only by version; lock identical. Main 529d3c6e15d2e089429655be146a248603b7990a unchanged. Release/deploy workflows unchanged and explicit main-only confirmation. No publish, release, tag, live deployment, paid resource creation, local heavy build, force push, main synchronization or accepted freeze. Notes-only checkpoint records the tested source; it is not a new tested source. Do not start a new phase.


## R15/R18 continuation — matched hosted diagnostic scope lock (2026-12-04)
Entry dde44e7b71c86a0051200ceeb9f2d3aea915caf5 / 668052bc4356947c441393adaab0ecc1deba48f1. Phase01 immutable source f64e49a871e7771f22e065a386567b0ad0eccc01 / 5da983be149b37311d91c4ef0942474a7af3ffba (CI 47222965398). Verified current vs Phase01 non-documentary changes limited to six version manifests, SDK constant, Changesets/CI, baseline data and archived summary; benchmark source, runtime engine and lock unchanged. Exact diagnostic write: .github/workflows/ci.yml plus notes/006, notes/FINAL-RECOVERY-01, project/FINAL-RECOVERY-01; closeout existing allowed records only. Add one isolated standard ubuntu-latest job to existing CI; no existing check/Docker job, gate or threshold change. Same runner sequential immutable detached worktrees A=Phase01, B=entry candidate; Node20/pnpm9.15.0, frozen install and forced six public package builds, hash runtime and fixture inputs. Predeclare ABBA sequence, run unchanged pnpm bench once per scheduled block, retain ALL four raw samples and exit codes, evaluate both arms with exact frozen candidate thresholds, no retry/best-of, record CPU model/load/cgroup and scheduler counters before/after. Diagnostic job reports evidence completeness, not an alternative acceptance gate. Existing full qualification runs in parallel on separate hosted runners because this is a workflow change; absolute benchmark remains mandatory. If diagnostic identifies environmental variance but full gate fails, do not accept or change budget; any actual correction must be evidence-driven and separately scope-locked before source write. No branch creation, paid runner, local build, publish/tag/deploy/main change. No accepted freeze without full mandatory pass. This experiment is not itself an application correction.


## Phase 02 / PATCH-02 terminal technical acceptance — 2026-12-04 (Asia/Dhaka)

**Scoped hosted technical acceptance PASS; R15/R18 technical closeout complete; Phase01/02 2/2 done. Unpublished 0.1.0 accepted source frozen. External live verification, independent human review, historical product decisions and main synchronization remain separately gated. No production/live approval.**

Entry dde44e7b71c86a0051200ceeb9f2d3aea915caf5/668052bc4356947c441393adaab0ecc1deba48f1. Exact accepted source 6988a9eb8a49572e7aca0764bf62e4f68797b2f4/ 70930707a7e06527c72dffe40bfea86e5a3a040a; [CI 47232024221](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47232024221) attempt 1 terminal SUCCESS. check 144701313487 SUCCESS; matched-performance 144701313793 SUCCESS (evidence completeness, not absolute pass); Docker 144701313875 SUCCESS. Three downloaded ZIPs independently SHA256 verified and embedded provenance matches.

| Artifact | Bytes | SHA256 |
| --- | ---: | --- |
| [Check 15787227232](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47232024221/artifacts/15787227232) | 523863 | dfc9b7488ebdcea9c05df45dfc6d0fba3e4fc84cf524ffbd809fd5a1f533f9ca |
| [Matched 15786114147](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47232024221/artifacts/15786114147) | 35059 | 7e6b712a4a93da05362e3b8851d018a1d00bbbc28f620e46edf3ca5c86ea1db3 |
| [Docker 15787297846](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47232024221/artifacts/15787297846) | 12470 | 043d800f83daa79773f39d58ea6e4e27afa7721d6bba61dcd947f0ab3ecebed8 |

35/35 original Phase02 gates PASS, 43/43 files, 279/279 tests, 40/40 parity, 13/13 builds (0 cached), 18/18 typechecks (5 prerequisite cached), strict lint 232 files, six 0.1.0 packed versions, SDK ESM/CJS/IIFE, PHP/CLI/apps browser, eight visual pairs, seed 100, Changesets 0 pending releases, 30 docs pages, 114 inventory pairs plus Astro embedded exception, 3/3 compose, 3/3 Docker running and rewritten/canonical response. Actual gzip IIFE 3934 B, ESM 3769 B, core+chunks 12176 B; all budgets pass. Known nonfatal build warnings remain. Node20.20.2/pnpm9.15.0; lock SHA256 2ae8ca3106e90c9fc8c14faa5fcde495a14f2be6315811b7330438b54cc40de2.

### R15 matched-run forensic evidence
Phase01 accepted image 20261122.9 vs prior failed image 20261129.15 (Ubuntu26.04). Historical core 24/24 and types/config/react/cli 24/24 dist byte-identical; SDK 10 output files version-related differences. Matched ABBA on one AMD EPYC 7763 four-CPU runner, image 20261122.9.1, kernel 7.0.0-1020-azure. A=f64e49a871e7771f22e065a386567b0ad0eccc01/tree 5da983be149b37311d91c4ef0942474a7af3ffba; B=dde44e7b71c86a0051200ceeb9f2d3aea915caf5/668052bc4356947c441393adaab0ecc1deba48f1. 68 hashed inputs per arm; only 10 SDK dist files differ; unchanged fixture and lock. Each block 10 cold, 1000 Node and 1000 CF with 100 warmup each. Common frozen limits applied to both. All raw sample hashes independently verified.

| Arm | Cold p50 | Node p50/p95 | CF p50/p95 | Absolute failure |
| --- | ---: | ---: | ---: | --- |
| A1 | 52.797 | 1.937/3.088 | 1.620/2.108 | cold, Node p50, CF p50 |
| B1 | 52.424 | 1.937/3.135 | 1.633/2.168 | cold, Node p50, CF p50 |
| B2 | 53.530 | 1.930/3.074 | 1.687/3.035 | cold, Node p50, CF p50/p95 |
| A2 | 52.966 | 1.906/3.106 | 1.594/2.103 | cold, Node p50, CF p50 |

A original exit 0 because old historical baseline config was not populated; B both exit 1. Matched immutable versions both fail common absolute thresholds; no version-induced runtime regression established. Host-sensitive absolute benchmark reproducibility is demonstrated; specific physical CPU/scheduler/image cause not conclusively isolated, load alone not sufficient (passing full runner load 6.07). No application patch justified/applied. Diagnostic completion is not an alternative gate. All original check/Docker content byte-preserved; one full exact candidate run triggered by diagnostic workflow change independently passes original mandatory gate. No selection/retry to obtain green, no threshold/sample change. Performance reproducibility across arbitrary hosted machines remains explicit operational risk.

### Accepted strict benchmark
Raw 2026-12-03T23-59-22-711Z-6988a9e.json SHA256 8d2d5c6421a9e1f49e1ddd8252870650e9deb4506380719dcbb8b976c4a059bd status ok. 10/1000/1000 samples; cold p50/p95/p99 31.328/33.736/33.736; Node 1.365/2.142/3.171; CF 1.178/1.612/3.903 ms. Existing limits 41.0904, 1.729, 3.3502, 1.4794, 2.2344 all PASS; 9/9 size targets, no fail/warn. Frozen Phase01 baseline/report unchanged, generated latest report and samples in check ZIP. Matched raw hashes A1 57d3fc89254312b7f47d2c2da760f9750c1b5e5e83b18e62fb982a6cf43be5a5; B1 6dc00cde20c56d094c0a38f78c4f88e23211b0d93c671c7a2c1ddbc8c136bfd7; B2 e0932f16fd4db7ec5beb803c57e622f74d0b1458d878f54c654ca5d318f0f123; A2 8c915fce9c3379e3ce07a4a38519caf3ad37f653ba2b8651b4eaafc3530fbc9e. Artifact retention 14 days; preserve downloaded ZIPs independently.

Scope vs Phase02 entry: 278 changed paths, zero outside 289-path allowlist; 43 original test blob identities and lock unchanged; current continuation only four paths before freeze. 644 blobs/114 trees/758 entries. Main 529d3c6e15d2e089429655be146a248603b7990a/552e95237c45dbb9b511c8ce1852176de7797cc6 unchanged. No new branch/phase, local heavy build, publish, release, tag, live deployment, paid resources, force push or main merge. Exact accepted source is tested SHA, not later notes-only record. Freeze: notes/BASELINE/2026-12-04_PHASE02_CANDIDATE_FREEZE.md. Main sync requires separate approval.


## S06 owner-approved permanent performance qualification implementation — 2026-12-04
Scope lock b9edad7126853f6b3b69a24fb4fb6e5d335dc254. Previous failed run 47242196893 36/37; lint/report fixes accepted. No existing controlled runner verified. Apply owner-authorized shared GitHub-hosted isolated ABBA job (not controlled hardware). Functional 35 logical gates unchanged, two performance gates transferred to mandatory matched-performance job. Strict A1/B1/B2/A2, all original five absolute limits and nine size budgets in all four blocks, complete raw arrays and percentile verification, no timing retries (attempt 1 only). Baseline and candidate failure distinguished; neither qualifies. Original measurement code, workloads, thresholds, package/lock bytes, historical reports and evidence untouched. Final-acceptance job requires check, Docker and performance success plus all 37 logical gate records, exact SHA/tree/run/attempt evidence, matching baseline/config raw bytes, per-block raw SHA256 and recomputed metrics, and three container artifacts. Historical baseline-report gate stays functional; fresh benchmark-report is generated after ABBA. Pre-push lightweight tests: exact final four MJS files 14/14 Node tests and Biome 1.9.4 strict check pass (Node v24.22.1, authorized backup environment; no builds or performance test there); exact Python Git blobs 5173dfe00f139e661c9fb4270f5dc46ff50b5bec and 944a10267e52ea9aac7c8400993edd4c2645873c pass 7/7 unit tests in isolated container Python 3.13.5. Full CI acceptance pending one new push. Live helper extended to HTTPS allowlisted manifest probes, explicit method/header/body assertions and redacted failures; HTTP probe evidence cannot certify browser ingestion, runtime restart, or cleanup. Live L01–L16 not executed; free-tier Cloudflare confirmed by owner, subscription API remains 403 billing:read; existing Worker unchanged. No new staging resources, database, release, production deployment, tag or version bump. Render isolated free account and cleanup still unverified; live acceptance remains blocked until actual external runtime and cleanup evidence. All 15 original CI archives preserved with SHA256/CRC. Production NO-GO, no accepted final freeze; D01–D08 unchanged.


## S06 verified technical acceptance and partial external staging qualification — 2026-12-04
Technical source cbd92b04c5a19bf3ccef6c3016f18897c32a10c0; tree 502db1c88a08f2cb00b89e347a2fd4eeb33a46d6; first-attempt CI 47250595855 terminal SUCCESS. All 4 jobs pass (check 144765022787, matched-performance 144765023172, docker-smoke 144765023191, final-acceptance 144767043985). Aggregate evidence: 37/37 logical gates PASS; 14 Node + 7 Python qualification tests; 279/279 regression in 43 files, 40/40 parity, 13/13 build, 18/18 typecheck, 236 files lint checked, six 0.1.0 packages, 3/3 hosted Docker smoke. Exact predeclared ABBA A1/B1/B2/A2 raw timings (cold p50, Node p50/p95, CF p50/p95 ms): 34.534/1.398/2.335/1.189/1.671; 35.106/1.378/2.442/1.213/1.645; 33.609/1.420/2.391/1.208/1.673; 34.395/1.423/2.543/1.170/1.618. All 20 frozen absolute timing checks and 36 size checks pass, 4 raw hashes independently verified, complete counts/percentiles, no timing retries. Frozen baseline SHA256 01a350840c77f6f903fc615d78eddc70e5b2ff326637c03cbac6484aa0cc151d; size config SHA256 225b03b955c856c1e7b5a83a25db9d5ecb11c44acaea39e7a4044be576ec4192. Shared hosted isolated ABBA qualifies under owner-amended policy; not controlled hardware or real production timing. Four original artifacts verified SHA256/CRC: 15799386117 0f00bbcc5f9933064ff1e66678d2f8d5ddf604a92e102e8cfd0cd31e6a558919; 15799280887 aa4a99c05d9b165d6107d6b7c59187175bcd3070a333a287c6f88b298b38f07c; 15803230199 9e33f27fab14d0b78e2b5ec701c072f111f9a05ff07098a3366a475056b4e17a; 15801695679 0cafadf95194b3e1282b1cfc829ce382e1905cfe18b2580fae73a9f7c8a5259d. R15 CI qualification CLOSED under authorized revised policy. No change to thresholds, workloads, package, code or historical archives in this checkpoint.

### Actual Cloudflare Free-tier temporary staging
Owner confirmed Free plan; billing read API remains 403, independent subscription entitlement unavailable. Account Workers API upload and delete verified in practice. Use exact CI-packed core worker module SHA256 3e04c3629be00bbeacc065cb4aa6b3bca0fc333b8c9af33e500848d91151bd03 and SDK IIFE SHA256 393ec928e1e9e4684184de0d1881e804e9780dd7dc519978733a72c060771471; transfer bytes independently hashed before upload, no rebuild. Temporary names cocpit-s06-cbd92b04-origin and cocpit-s06-cbd92b04-proxy. Isolated synthetic upstream + explicit engine wrapper configuration, per-request in-memory event callback (not production storage); temporary auth/HMAC secrets never committed. Initial connector-internal public HTTPS probes all returned 403 without CF-Ray, including direct origin: invalid external test channel. External HTTPS client next confirmed origin 200, 9 forwarded routes 404 and unmatched route + all 8 collector cases passed; browser selector timeout. Root cause same-zone workers.dev public fetch routing configuration. Official Cloudflare docs https://developers.cloudflare.com/workers/previews/resources/ and https://developers.cloudflare.com/workers/configuration/compatibility-flags/ describe global_fetch_strictly_public. Retested same fixture/module bytes with only temporary proxy deployment flag added alongside nodejs_compat, compatibility date 2024-10-01. All 19 external HTTPS probes PASS: direct origin, native HTML/asset rewrite, CSS, JS sourcemap, path/query/POST body, relative/absolute/external redirect, cookie/security headers, stream content, unmatched route 404, method 405, wrong origin 403, auth 401, missing/invalid/expired HMAC 403, malformed signed JSON 400, valid signed event 204. Seven rejection cases verified zero callback count; valid event count one. Real browser Browserless output S06_BROWSER_PASS count=3 types=click,custom,pageview; synthetic ignored/password markers excluded. External HTTP samples have CF-Ray and request IDs; native HTML sample CF-Ray a6476b8089ed0fc4-DAC, request b5bccf23-bd00-4389-89e2-d5f3aa0fc070; valid signed event CF-Ray a6476b82be947703-DAC, request a7fc6532-51f3-4f9e-92e8-ab6a71cd9dce. All task-created Workers deleted after each attempt, inventory confirms zero temporary Workers remaining; existing project-vibtools-main-website unchanged (modified_on 2026-08-18T19:23:38.996973Z). Staging-only compatibility flag not applied to repository wrangler.toml or production resources; same-zone target configurations must select appropriate public-fetch flag or service binding. No new app defect established from this routing result. No production deployment, paid resource, DNS/domain change, release/tag/version change.

### Remaining acceptance / closeout
External Worker runtime, proxy, rewriting, redirects, path/query/method/body, cookie/header, synthetic collector security and callback privacy, real browser SDK and HTTPS evidence verified in staging. External hosted Node readiness, actual hosted Docker restart/readiness, external timeout/retry/cancellation/error-redaction and supported decompression qualification not fully executed. CI Docker smoke is not hosted restart acceptance; streaming content check does not prove decompression or cancellation. Render connector lacks service deletion/suspension action; owner-controlled isolated free Node hosting and cleanup not yet verified, no Render service created here. Live L01–L16 matrix not fully closed. R18 remains OPEN; production NO-GO; no final accepted immutable freeze or release. Technical candidate is cbd92b04c5a19bf3ccef6c3016f18897c32a10c0, not this documentation-only checkpoint. Evidence bundle contains original four verified CI ZIPs and sanitized live result transcription with hashes: Cocpit-S06-47250595855-technical-and-live-evidence.zip SHA256 07801e61f9191924c6e70a72d8b03f5b70706d02114f172179699849393a25e6. Preserve all previous failed evidence. D01–D08 unchanged. No timing-only rerun or new phase.


## S06 live resilience continuation — 2026-12-04
Exact accepted technical source cbd92b04c5a19bf3ccef6c3016f18897c32a10c0 / tree 502db1c88a08f2cb00b89e347a2fd4eeb33a46d6; CI 47250595855 remains SUCCESS. R15 not reopened. Docs-only continuation uses existing S06 scope lock b9edad7126853f6b3b69a24fb4fb6e5d335dc254. No new CI cycle. Reused verified core Worker module SHA256 3e04c3629be00bbeacc065cb4aa6b3bca0fc333b8c9af33e500848d91151bd03, 100353 bytes, no rebuild. Created two task-owned disposable Free-tier Workers cocpit-s06-cbd92b04-resilience-origin/proxy after checking both names absent; compatibility date 2024-10-01, nodejs_compat and proxy-only global_fetch_strictly_public. Synthetic fixture and isolated wrapper only, no repo source change. External HTTPS results: 15 passing checks, 1 failed expectation, 1 runtime-unsupported capability. Origin readiness 200. Engine timeout using 250ms configured timeout and real 1000ms delayed upstream returned HTTP 504 PROXY_TIMEOUT with matching request ID and sanitized response/logs (CF-Ray a64777d2c8877703-DAC, request 655a7a97-05a5-4a3d-8d81-4965c41e8b50); upstream HTTP 503 preserved. Exact exported withRetries helper against actual HTTPS origin recovered on attempt 3, exhausted on attempt 3 (503), did not retry HTTP 500 (1 attempt). Exact proxyRequest helper aborted a real upstream fetch after 150ms via request-level AbortController, PROXY_UPSTREAM_ERROR, cancel log redacted; this proves runtime abort propagation in the helper, NOT external client-disconnect propagation. Native gzip and deflate decompression passed; corrupt gzip returned original response; Brotli native DecompressionStream unsupported, not a failure of supported-codec contract. All three external compressed HTML responses (gzip, deflate, br) successfully returned rewritten asset and fixture content (CF-Rays a64777da3d087703-DAC, a64777da5d257703-DAC, a64777da8d517703-DAC); external br success does not prove native br decompression. Negative DNS test against reserved .invalid target returned actual provider HTTP 530 HTML rather than expected 502 thrown-network-exception JSON (CF-Ray a64777d49ffc0748-DAC, request 1a9acde0-6454-4084-812f-a6c8bf519a0a). Keep failed expectation in evidence; provider HTTP error is not a thrown exception, no new application defect established by this mismatch. Engine-level thrown exception redaction not established by that test. Both temporary Workers deleted successfully; verified inventory zero temporary and existing project-vibtools-main-website unchanged (modified_on 2026-08-18T19:23:38.996973Z). No paid resources, production deployment, DNS change, database, tag, release or version bump. Owner-confirmed Free tier remains the basis, billing read unavailable independently. Evidence bundle Cocpit-S06-live-resilience-evidence.zip SHA256 38acb15336eba603eb1429fc7279eb3063d39d90285a84f26456ada2d3db5415 contains prior independently verified technical/live archive and sanitized resilience result transcription, internal SHA256SUMS and ZIP CRC verified.

Remaining: external hosted Node runtime/readiness, actual hosted Docker restart/readiness, specific engine thrown-network-exception response redaction and end-to-end disconnect proof remain open. Render AC-02 inventory empty, AC-01 unrelated Analyzer service untouched, current Render connector offers no service delete/suspend; no verified project-authorized disposable Node/Docker host with cleanup. Do not use personal PC or existing shared production VPS as substitute. No final accepted freeze; R18 open, production NO-GO. No more timing-only reruns or speculative application patch. Resume remaining live evidence only when suitable isolated host/cleanup capability available. D01–D08 unchanged.


## S06 Render AC-02 live qualification — 2026-12-04 — NEW REPRODUCED BLOCKER
Owner explicitly selected AC-02, authorized temporary free-tier services and manual deletion after testing. Workspace tea-dc8to240916s73faee4g initially empty. Both services free, Singapore, autoDeploy=no, no DB/paid resources/DNS changes. Deployed main 88ffe881a438326b839ae331f069c0cc3fbd73b7, tree 08fe7c3ea36ab7dd9c1a464b303ea77921d8f3f1; independently compared accepted technical cbd92b04c5a19bf3ccef6c3016f18897c32a10c0 tree 502db1c88a08f2cb00b89e347a2fd4eeb33a46d6: nine Markdown differences only, zero executable drift. CI 47250595855 remains historical technical SUCCESS. Native Node service cocpit-s06-node-cbd92b04 / srv-dc92n8s9v7es7391f300 / dep-dc92n949v7es7391f51g terminal LIVE, exact SHA verified, Node 20.20.2, frozen pnpm9.15.0 build and synthetic loopback fixture using actual serveNode. Docker service cocpit-s06-docker-cbd92b04 / srv-dc92mup7lnhs73cnc4o0 / dep-dc92mvh7lnhs73cnc6v0 terminal LIVE, existing examples/docker-vps/Dockerfile/default CMD, actual external grouper.vib.tools. Initial native external readiness+HTML rewrite 200, method/query/body 200, unknown route 404; timeout 504 PROXY_TIMEOUT (request 138d316d-2667-4d9d-a4c9-f1f8b75d3b21) and socket-destroyed upstream 502 PROXY_UPSTREAM_ERROR (f14009e9-c7f5-449a-b656-cca71b511844) both return sanitized JSON and matching request IDs, app logs only requestId/code. Client abort observed after 110ms, server log s06-client-abort-20261204 PROXY_UPSTREAM_ERROR at 02:57:25.053290866Z followed by fixture S06_UPSTREAM_ABORTED at 02:57:25.054261412Z, real disconnect propagation established. Docker same-SHA provider redeploy dep-dc92okm7bikc739gqm80 terminal LIVE; old instance 96kxd graceful shutdown 02:58:59.03931439Z, replacement rq9b8 bound port10000 at 02:58:52.727725985Z; external post-replacement 200 and 404 pass. Provider container replacement, not literal docker restart command. Node startup and Docker replacement readiness verified.

### New live defect S06-F12 — Node native fetch decoded-body / stale encoding metadata
Initial external gzip/deflate client reads failed TypeError: terminated; br HTTP 200 did not rewrite. Reproduced using raw HTTPS bytes: gzip and deflate plain HTML 123 bytes starting hex 3c21646f63747970652068746d6c3e with retained gzip/deflate Content-Encoding when client requests compression, zlib Z_DATA_ERROR (requests 1013a762-63a2-40a7-adcc-e0cb86be44f5 and 04167ffb-c94c-401f-9e1a-10afefba1736). Identity client sees plain but unrewritten HTML for all 3 encodings; Brotli externally decoded body also unrewritten. Independent lightweight Node v22.16.0 native fetch loopback primitive reproduced all three decoded bodies with original wire Content-Encoding and Content-Length retained, even Accept-Encoding identity. This supports observed Node20.20.2 hosted behavior. Source chain: packages/core/src/proxy.ts native fetch returns decoded body with original encoding metadata; stampResponse copies headers and body; engine.ts calls decompressResponse which double-decodes or skips unsupported codec then returns response with stale metadata; applyRewriters skips non-identity encoded responses. No assumption that Worker/custom raw transport behaves identically. Real Docker external Grouper upstream serves br when offered; proxied HTML retained upstream canonical and root-relative /assets/index-CQJr9WKa.js; external root asset 404 (request 634e5ecc-2869-4693-96ff-1901a7cf7443), correctly prefixed asset 200 (7f094305-6d25-40f9-92c7-2f6f9d7244d2). Impact actual broken asset routing and canonical; same symptom before/after container replacement. No speculative source mutation. Existing 37-gate CI lacks real compressed HTTP fixture coverage (mock compressed Response tests do not model native transport auto-decode).

### Proposed minimum exact scope amendment — NOT YET APPROVED
Technical write candidates only: packages/core/src/proxy.ts; packages/core/src/engine.ts; packages/core/src/proxy.test.ts; packages/core/src/engine.test.ts; examples/node-express/__tests__/integration.test.ts; scripts/bench/matched-qualification.py; scripts/bench/matched-qualification.test.py. Last two necessary only to reconcile the existing A/B generated-output identity contract (currently permits SDK dist differences only) with an explicitly authorized core fix; inventory exact generated core artifact names/hashes, allow only measured and explained core outputs, keep all immutable benchmark sources, fixtures, lockfile, sizes, absolute limits, ABBA sequence, 37 mandatory gates and raw validation unchanged. No general allowlist weakening. Reproduce with native HTTP loopback and real adapter under pinned Node20; normalize stale wire encoding and length only at verified native-decoding boundary, before response stamping, preserve raw Worker and custom/mocked response decompression semantics, unknown/mixed encodings, HEAD/bodyless status, binary streaming, headers/security, errors/cancellation. Do not blindly strip headers or merely force Accept-Encoding identity; test gzip/deflate/br, supported stacked encoding contract if applicable, unknown/unsupported raw encoding, identity, non-GET, redirect and no-body behavior. Existing tests preserved; add focused true HTTP regression. One fresh strict 37-gate qualification is necessary after any approved executable change, not a timing-only retry; rerun exact impacted live acceptance on free staging and retain both prior failed and accepted evidence. No new phase, branch, PR, dependency, feature, release or tag. Current approved documentation scope only updated; source amendment requires owner approval per prior S06 instructions. Final accepted freeze forbidden until defect closed, required gates accepted and owner cleanup verified. Production NO-GO. User to delete both temporary Render services manually via dashboard; currently still LIVE, not claimed cleaned. Evidence bundle Cocpit-S06-render-live-evidence.zip SHA256 bf54925e0302a09370454323dd81dc384faad11705cf410d0ffd4c6cbefd2cec (prior evidence archive plus sanitized provider/client result transcription and SHA256SUMS, ZIP integrity verified). No new GitHub CI triggered in this test wave.


## S06-F12 consolidated correction — implemented, qualification pending — 2026-12-04
Scope lock d6f7f33bd06b4f342dddff359feca8c572592b03 from 7508586661166807157baf7603fd2d49b802e561/tree baa0436e66fb14c55f1adae2ab3976172d68f059. Prior accepted CI 47250595855 and all live failures retained. Independent actual loopback HTTP reproduction on pinned Node v20.20.2 / Undici 6.24.1 confirmed gzip/GZIP/x-gzip/deflate/br/gzip,br decoded with retained wire encoding and length even Accept-Encoding identity; x-deflate, gzip+unknown, identity+gzip, malformed trailing comma and identity preserved. proxy.ts captures built-in Node Undici-backed fetch reference only (verified built-in source marker, Node runtime, Worker build exclusion, actual native Response URL); custom/replaced fetch and raw Worker transport unchanged. At final upstream response boundary before stamping, normalize only complete known decoded coding stacks, remove stale encoding/length/digests/strong ETag/encoded byte-range advertisement; keep weak ETag and other headers. Bodyless and HEAD untouched. Identity/raw partial ranges preserved and engine skips partial/bodyless rewriting/decompression; already automatically decoded compressed 206/content-range cannot retain valid encoded byte offsets and fails closed through existing sanitized upstream-error boundary, no retry of deterministic metadata error. This does not implement raw compressed range transport. No public API or dependency change. Built-in fetch provenance check depends on verified Node wrapper contract; custom wrappers deliberately not assumed decoded.

Pre-push exact source test results: Node 20.20.2 Vitest 2.1.9 isolated source-alias preflight on authorized backup device, 58/58 across proxy (25), engine (28), native Node adapter integration (5), 22 new test cases over previous 36 in these files. Actual HTTP codecs/aliases/stacks, unchanged raw transport, binary stream first chunk before upstream completion, HEAD, 204/304, identity range/encoded range fail closed, HTML/CSS/JS canonical/asset rewriting, POST without GET-only rewriting, existing retries/cancellation/security tests. Focused TS5.9.3 no-emit PASS and Biome1.9.4 five TS files PASS. Temporary pinned direct dependency preflight outside repo; not full frozen-lockfile build or CI, no heavy local build/benchmark. Python exact blob hashes 213ff6aa721a3a6fb5ab5147896a0de258878968 and 4d4ca594f4f6292d5e703968c0d3fd07af63b1cc, 11/11 unit tests PASS in isolated container; four new cases include strict generated inventory and source-map/chunk reference negatives. Historical artifact inventory independently recounted: 24 core dist files (correcting prior 23), 10 SDK differences with exact accepted before/after SHA256. Guard requires exact 24-file runtime/declaration inventory, one mapped chunk+map pair, byte-identical eight public declaration files, exact known SDK pairs, immutable other input hashes, exact source diff <= F12 17-path scope, per-map source inventory and actual Git source content, mapped chunk and declaration references. Accepted index.js.map legitimately has no sourcesContent when sources empty; negative test rejects missing content for nonempty map. Historical accepted source map contents independently match all 19 referenced Git source blobs. No blanket core dist allowlist. CI will produce actual new core mapping hashes and verify real generated inventory; preflight synthetic guard tests are not CI build evidence. Original ABBA sequence/workloads/limits/full raw validation/37 gates and workflow untouched. One required fresh CI on consolidated commit. Live corrected candidate retest pending CI, existing AC-02 services reusable only with safe exact provenance; manual cleanup required. No final accepted freeze, publication, production deployment or paid resources. Production NO-GO until all applicable gates pass.


## S06-F12 exact technical acceptance and partial corrected-source external acceptance — 2026-12-04
Technical candidate 46c58116791cd9d7533ee65510936a8e1a1f337b/tree 81cc3d0ed19f669398890e4d63ad8b85eb55dc0d. CI 47259205906 attempt 1 terminal SUCCESS: matched-performance 144794183487, docker-smoke 144794183730, check 144794183832, final-acceptance 144795757648 all success. Aggregate actual 37/37 mandatory logical gates PASS. 301/301 regression (43 test files; original 279 + 22), 25/25 qualification (14 Node +11 Python), 40/40 parity, 13/13 build, 18/18 typecheck, lint236, 3/3 CI Docker smoke, six 0.1.0 packages. All 4 ABBA blocks pass all five original timing limits and nine budgets; A1 32.000/1.240/2.103/1.107/1.478, B1 32.376/1.281/2.176/1.140/1.437, B2 31.894/1.294/2.255/1.141/1.472, A2 32.346/1.292/2.202/1.119/1.500 (cold p50, Node p50/p95, CF p50/p95 ms). Actual per-block raw SHA verified; 24 core output mapping, 13 explained differences, 11 equal, all declarations unchanged; chunk-3H5VUK2A.js -> chunk-DS5HAWE5.js and matched map; all other package/benchmark/lock invariants pass. No timing retries; no workflow change. Four original ZIPs SHA256/CRC verified: 15806230157 5cbd64bc9b70fbd733079af394b5d2c6704eb9f8afcd3c79cb32ca6fee0f6d69, 15805043573 6d76f1678b10feb86833e819d4e837097756de383dd434bc044a0c8b7cf3aaca, 15805038911 3ee1c79864704a6ca25c697de416c3f959b61c898e74e4200dd35c88053bbe26, 15804209700 4f07c488185fa809bce7d7310818a9d5c1d46ecd842b79422623b684cf7673d8. Prior 47250595855 and failed evidence preserved. F12 technical correction qualified, external matrix not yet fully closed.

Render AC-02 reused existing free Docker service srv-dc92mup7lnhs73cnc4o0, auto-deploy off; deploy dep-dc936817lnhs73cp21r0 exact candidate 46c58116791cd9d7533ee65510936a8e1a1f337b, terminal LIVE, new instance hplzx listening 03:29:18.170793744Z; previous instance rq9b8 shutdown 03:15:34.223798694Z. This is corrected candidate provider replacement/readiness, not same-SHA forced restart. External real Grouper checks 8/8 PASS: identity/gzip/deflate/br/mixed Accept-Encoding HTML 200 all decoded correctly, canonical staging URL and prefixed JS/CSS; actual upstream selected gzip/br, identity for deflate offer (not proof actual upstream deflate in this Grouper test). JS 200 339932 decoded bytes request c9a507aa-1a92-4232-ab09-9f1cf45c1eba, CSS 200 61996 bytes request 654cbaff-8c56-48fc-b153-e69fdaaab4a3, unmatched route404. Previous real application broken asset path and canonical no longer reproduced. Existing native service srv-dc92n8s9v7es7391f300 remains old deployment; its build command hardcodes 88ffe881a438326b839ae331f069c0cc3fbd73b7. Render connector cannot change build command or delete service; no unsafe redeploy or replacement before old-resource cleanup. Owner must delete old native service manually (and Docker when no longer needed); owner already authorized new isolated free staging after cleanup. Native standalone live corrected-source compression, 502 and end-to-end client-disconnect retest pending. Historical actual Node20.20.2 504/502/cancel/redaction passed before F12; current focused tests and CI pass, not substituted for exact corrected candidate external acceptance.

Cloudflare corrected CI core module SHA256 51a9b382e5b0259b455c67b432eba3a4c2fbc6185b6c0dbf0df34852075edfa6 and byte-identical SDK IIFE 393ec928e1e9e4684184de0d1881e804e9780dd7dc519978733a72c060771471 verified independently before upload. Temporary first authenticated probe execution blocked by tool safety check, no claim of current external auth/HMAC acceptance. Both resources deleted. Independent public credential-free synthetic fixture with exact modules, compatibility date 2024-10-01 and proxy global_fetch_strictly_public: 16/17 initial checks PASS, HTML/CSS/JS map, POST/query/body, redirects, cookie/security, deflate/br, timeout504/redaction, unmatched404, method405/origin403/malformed400 zero ingestion. Browserless real browser S06_F12_BROWSER_PASS count=3 types=click,custom,pageview, ignored/password markers excluded. Initial raw gzip helper false: independent decoder confirmed fixture CRC corruption, not application defect; initial gzip rewrite result superseded by valid-fixture retest. First valid-fixture attempt client PowerShell quote stripping SyntaxError, no HTTP result; resources deleted. Corrected valid runtime-generated gzip fixture retest external raw helper HTTP200: decoded/exactBody/encodingRemoved/lengthRemoved/invalidCRCRejected all true (CF-Ray a647c640295d1013-DAC); actual external gzip HTML rewrite HTTP200 PASS (CF-Ray a647c64079cd1013-DAC, request fc784601-640b-4090-a0a7-0b6f3a2c74cf). No repo code changed for test fixture/client errors. All eight task-created temporary Workers deleted, verified no remaining temporary Workers, production project-vibtools-main-website unchanged (modified_on 2026-08-18T19:23:38.996973Z). Owner-confirmed Free tier; no paid resources, DNS changes, DB, release or production deploy. Current external authenticated HMAC retest blocked, historical external signed-event/denial evidence and exact candidate CI security regression retained, no fake PASS. Existing prior external retry/cancel verification and fresh CI retained; exact candidate live matrix requires remaining applicable checks.

Sanitized evidence transcription with original four verified fresh CI ZIPs, previous Render evidence archive and SHA256SUMS: Cocpit-S06-F12-47259205906-evidence.zip SHA256 1d1165699bbba51d30f81ddf502456977fda3a9b1cfafc54f0bdb41861bdb117. No new CI rerun. Final accepted freeze not created; R18 and complete external/cleanup acceptance OPEN; production NO-GO. Resume exact corrected candidate live qualification only. Preserve D01–D08, all 17-path scope and immutable baselines.
