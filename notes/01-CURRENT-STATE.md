> Purpose: Factual snapshot of the repository's current packages, examples, apps, tooling, deferrals, and command verification status.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Current State

Snapshot based on `main` after Phase 14 implementation (verification deferred per user instruction).

## Section A — Packages

| Package | Version | Status | What it exports | Test count | Gaps |
| --- | --- | --- | --- | --- | --- |
| `@cocpit/types` | `0.0.0` | DONE-WITH-GAPS | `ToolRoute`, `ToolCookiePolicy`, `SdkOptions`, `CocpitConfig`, `RuntimeKind`, `BaseEvent`, `PageviewEvent`, `ClickEvent`, `ErrorEvent`, `CustomEvent`, `CocpitEvent`, `ToolMeta`, `ToolContext` | 0 (types-only) | Pending `build`/`typecheck` after Phase 12 additions |
| `@cocpit/config` | `0.0.0` | DONE-WITH-GAPS | `defineConfig`, `loadConfig`, `loadConfigOrNull`, `CocpitConfigNotFoundError`, `CocpitConfigSchema`, `ToolRouteSchema`, `SdkOptionsSchema`, `CollectorHmacSchema`, `parseConfig`, `applyEnvOverrides` | 12 (`schema.test.ts`) | Pending `build`/`typecheck` after Phase 12 additions |
| `@cocpit/core` | `0.0.0` | DONE-WITH-GAPS | `createEngine`, `applyRewriters`, `createCollector`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `rewriteCss`, `rewriteSourcemapComment`, `withRetries`, `DEFAULT_RETRY`, `decompressResponse`, `canDecode`, `normalizeEncoding`, `generateRequestId`, `resolveRequestId`, `stampResponse`, `noopCircuitBreaker`, `resolveCookiePolicy`, `rewriteSetCookie`, `preserveSecurityHeaders`, `rewriteCspForPrefix`, `rewriteCspHeaders`, `SECURITY_HEADERS`, `signHmac`, `verifyHmac`, `decodeSecret`, `constantTimeEqual`, `createConsoleLogger`, `noopLogger`, `joinUrl`, `stripPrefix`, `matchesPath`, errors; `./node` (`serveNode`); `./cloudflare` (`createWorkerHandler`) | 115+ written across `utils`, `router`, `collector`, `hmac`, `cookies`, `headers`, `rewrite/*`, `parity`, `request-id`, `retry`, `decompress`, `circuit-breaker`, `proxy`, `engine` | Pending `pnpm install` + build/test/parity/lint/typecheck/size verification |
| `@cocpit/sdk` | `0.0.0` | DONE-WITH-GAPS | `CocpitClient`, `init`, `track`, `identify`, `pageview`, `flush`, `destroy`, `version`, event types, `TransportHmac`; `./auto` IIFE auto-init | 19 written (`config.test.ts`, `queue.test.ts`, `transport.test.ts`) | Pending `pnpm install` + build/size-limit/test/lint/typecheck verification |
| `@cocpit/react` | `0.0.0` | DONE-WITH-GAPS | `CocpitProvider`, `useCocpit`, `useTrack`, `usePageview`, `useIdentify`, `useToolRoute` | 14 written (`__tests__/*.test.tsx`) | Pending `pnpm install` + build/test/lint/typecheck verification |
| `@cocpit/cli` | `0.0.0` | DONE-WITH-GAPS | `cocpit` CLI (`init`, `add-route`, `dev`, `prepare`) | 6 test files (`__tests__/*.test.ts`) | Pending `pnpm install` + build/test/lint/typecheck verification |

## Section B — Examples

| Example | Location | Language/Platform | Runnable today? | Verified locally? |
| --- | --- | --- | --- | --- |
| `@cocpit-examples/cloudflare-worker` | `examples/cloudflare-worker` | TypeScript / Cloudflare Workers | Pending `pnpm install` | No |
| `@cocpit-examples/node-express` | `examples/node-express` | TypeScript / Node.js (`>=20`) | Pending `pnpm install` | No |
| PHP site | `examples/php-site` | PHP 8+ / Browser IIFE | Yes | No |
| Next.js app | `examples/nextjs-app` | TypeScript / Next.js | Pending `pnpm install` | No |
| Docker / VPS | `examples/docker-vps` | Docker / Node.js | Pending `pnpm install` | No |
| Coolify | `examples/coolify` | Coolify / Docker | Pending `pnpm install` | No |

## Section C — Apps

| App | Location | Purpose | Status |
| --- | --- | --- | --- |
| `@cocpit-docs/docs` | `apps/docs` | Astro Starlight documentation site (30 pages) | `DONE-WITH-GAPS` (Phase 09) |
| `@cocpit-playground/playground` | `apps/playground` | Vite 5 + React 18 local dev route/rewriter harness | `DONE-WITH-GAPS` (Phase 10) |
| `@cocpit-dashboard/dashboard` | `apps/dashboard` | Vite + React, dev-only, 4 test files, JSONL storage | `DONE-WITH-GAPS` (Phase 13) |

## Section F — Benchmarks

| Command | Purpose | Current p50 / Status |
| --- | --- | --- |
| `pnpm bench` | Run bundle-size, Node cold-start, Node latency, and CF latency benchmarks | Pending initial CI/online run |
| `pnpm bench:update-baseline` | Capture initial `scripts/bench/baselines.json` values | Pending initial CI/online run |
| `pnpm bench:report` | Regenerate `docs/BENCHMARKS.md` from latest `notes/benchmarks/*.json` | Pending initial CI/online run |


## Phase 02 / PATCH-02 execution checkpoint — 2026-12-04

Entry 294a7badec5488a8349bd1d048fa0e8b9e46eaa0 / bc98f98ceb639b38c41c3ec04c76291abb9c44ee; approved prior CI 47222965398. Current exact qualification candidate e1339703fdf0fb6cae000d7afddd3d125565f5a3 / 6413f07b2a7d9ffbbfa00613766deee65062a88c; [CI 47229103832](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229103832) in progress at checkpoint. Candidate qualification remains OPEN until terminal evidence; do not merge, publish, deploy or freeze as accepted prematurely.

- R17 implementation: six public manifests and SDK export prepared at 0.1.0; package metadata comparison proves only version changes, dependency lock identical. 15 historical changesets consumed into changelogs; manual exact preparation, no tag and no version command, private workspace versions unchanged. Packed version and Changesets plan passed CI 47228301668.
- R15 evidence: baseline reference from verified Phase 01 archive, existing tolerance unchanged; real benchmark and report gates. First versioned sample cold p50 40.257 ms passes; second 42.065 ms fails threshold 41.0904 ms. All other measured latency and size thresholds pass second run; no claim that cold failure is conclusively harmless. Eight exact Chromium Toast visual pairs, dashboard seed 100, local runtime gates pass on both versioned runs. Latest CI must qualify again.
- R16: all 16 original phase records reconciled with evidence and remaining scope conflicts. 114 direct directory/root README/MANIFEST pairs plus one Astro content-root inventory embedded in parent README (Astro rejects root Markdown files). Verified 30 generated documentation pages. Unpublished-version guide correction, actual local fixture, no registry/live claim. Existing test files unchanged. Original conflicting requirements (automatic SDK/custom injection, general auth/CORS, deploy vs prepare-only, SSRF vs operator-owned targets) remain recorded; no unapproved implementation.
- CI 47226537276 and 47226718283 invalid workflow before job scheduling (oversized shell block/duplicate YAML tail); both corrected without removing gates. CI 47226923519: 29/35 gates, 278/279 regression, Docker 3/3, verified check ZIP 15784920737 SHA256 8e71a2d15cc8fdd486ec0b1de9bccad98a99a14d7e78dc56ac336cd08c20ea86 and Docker ZIP 15784142933 SHA256 5ec16b86fe16f86c10637ef6d2bc3c45c176ab76f60da83167e8bdf4aaa452eb. CI 47228301668: 32/35, 277/279, Docker 3/3, check ZIP 15785401391 SHA256 7af9ef1dbf68625cd9684d86aadb536b28ee5f72f573faddeae95d9c84009e62 and Docker ZIP 15785466481 SHA256 acffa7a9e1ece560d50dac1a10fc8d5711c163fc2254f9acb0475426378a7808. All four ZIPs downloaded and checkout identities verified. Docs content/links corrected without altering tests; full exact rerun required.
- Scope audit: 265 changed paths vs entry, zero outside 289-path allowlist, 43 original test paths/blob identities unchanged, dependency lock unchanged, 15 intentional historical changeset removals only. 644 tracked blobs/758 entries. Main remains 529d3c6e15d2e089429655be146a248603b7990a; no external changes.

Final local qualification and R18 accepted freeze pending. External live qualification, independent human review and unresolved product scope decisions remain separate gates; production NO-GO. Main synchronization requires separate approval.
