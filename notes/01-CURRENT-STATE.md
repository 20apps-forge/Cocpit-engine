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
