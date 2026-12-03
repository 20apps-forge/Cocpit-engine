# 004 — Error handling inventory

Source 48dc857595be7088296cc21c23449f78463fd256. Implementation is not blanket acceptance.

| Exact source path | Existing behavior | Evidence / remaining |
|---|---|---|
| packages/core/src/errors.ts; packages/core/src/engine.ts | Typed errors; JSON 404 ROUTE_NOT_FOUND, 502 PROXY_UPSTREAM_ERROR, 504 PROXY_TIMEOUT, 503 PROXY_RETRIES_EXHAUSTED, generic 500 INTERNAL; request ID | engine 25/25; retry mapping and safe error metadata verify |
| packages/core/src/proxy.ts; packages/core/src/proxy/retry.ts | Abort timeout, GET/HEAD retries, network conversion, breaker hook/noop | proxy 8/8, retry 7/7, breaker 2/2; cancellation/no nonidempotent retry |
| packages/core/src/request-id.ts | ID validation, fallback, response correlation | 8/8 |
| packages/core/src/proxy/decompress.ts | Supported encoding, cap 10 MiB, corrupt/unsupported fallback | 7/7; reproduce clone cancellation/oversize |
| packages/core/src/rewrite/html.ts; packages/core/src/rewrite/css.ts; packages/core/src/rewrite/sourcemap.ts | Encoded/nonmatching passthrough, element catches, CSS/map handling | 11/11 HTML, 7/7 CSS, 5/5 map; CF parity failed, streaming risk |
| packages/core/src/collector.ts; packages/core/src/collector/hmac.ts | 405 method, 403 origin, 401 auth, 403 HMAC, 400 invalid body, 500 callback, 204 success, batch cap | 11/11 collector, 7/7 HMAC; callback message exposure static; integration negatives needed |
| packages/core/src/cookies.ts; packages/core/src/headers.ts | Cookie modes, header preservation, opt-in CSP | 10/10 and 8/8; real multi-cookie/CSP proof |
| packages/config/src/schema.ts; packages/config/src/loader.ts; packages/config/src/env.ts | Validation, missing config, malformed env errors | 12/12 schema; config format/env tests needed |
| packages/sdk/src/config.ts; packages/sdk/src/client.ts; packages/sdk/src/transport.ts; packages/sdk/src/queue.ts; packages/sdk/src/auto.ts | Invalid endpoint/sample rate, beacon/fetch fallback, queue requeue, SSR no-op, auto-init catch | config 5/5 queue 8/8 transport 6/6; partial flag typing/browser |
| packages/cli/src/index.ts; packages/cli/src/lib/fs.ts; packages/cli/src/commands/prepare.ts | User error exit, overwrite refusal, platform validation | six CLI files pass; runtime/packaging still open |
| packages/react/src/context.ts; packages/react/src/CocpitProvider.tsx; packages/react/src/usePageview.ts; packages/react/src/useTrack.ts | Outside-provider error, SSR stub, teardown | 6/15 fail; R05 |
| apps/playground/src/server/api.ts; apps/playground/src/lib/api-client.ts; apps/playground/src/ui/Toast.tsx | 400 validation, 404 presets, client fallback, toast | 5/5; preserve visual UI |
| apps/dashboard/src/server/api.ts; apps/dashboard/tests/api-integration.test.ts; apps/dashboard/src/ui/Toast.tsx | Production seed forbidden 403, count cap, collector | 19/21; readiness fix; local-only privacy |
| packages/core/src/adapters/node.ts | Close handle, currently returns requested port | R07 actual port and startup errors |

## Additional error hardening (existing scope only)
Reproduce callback secret exposure; generic INTERNAL, safe correlation and no body/credential logs. Verify origin/auth/HMAC wrong/missing/stale/tampered cases never ingest; HMAC browser secret is not true cryptographic boundary. Validate existing HTTP(S) config/redirect contract before changing; pre-register any additional exact path. Reproduce decompression clone cancellation and bounded oversize; preserve original on fallback. Preserve codes, retry semantics and existing privacy. No new rate limiter/state store, general auth, PII persistence or blanket catches; deferred requirements separate. No vulnerability count asserted.

## Phase 01 / PATCH-01 — candidate submitted for qualification, 2026-12-04
Candidate implements proposed R01/R02/R03/R04/R05/R06/R07/R08/R09/R10/R11 and initial R12/R13/R14/R15/R16 changes. No final PASS claim. Read-only CI restored; promotion job removed; Docker image smoke, package tarball/import smoke, full and package suites, benchmark evidence; format proposal generated only after actual candidate qualification. Original 43 test files retained, tests not skipped. Existing 0.0.0 versions preserved; main/freeze remain unchanged. Remaining: actual CI results, lint proposal review/transfer, Starlight dependency types, complete runtime/browser/security and feature ledger acceptance; do not advance Phase 02. No release/deploy/publish.

### Phase 01 third candidate — residual corrections, 2026-12-04
Second qualification run 47217686350: 265/274 tests, 13/13 build, 17/18 typecheck, benchmark PASS, 3/3 Docker images built but all initial connection-reset smoke attempts failed. Verified exact artifacts and hashes in notes/006 and FINAL-RECOVERY-01. Implemented Node trailing document whitespace preservation with new strict regression, vendor Starlight declarations and pinned missing YAML types, bounded Docker readiness retry with real fixture/header body criterion, reviewed two formatting corrections, and strict actual gzip gate. Await exact hosted qualification; no test weakening or feature/UI redesign. R12 security/browser and R16 original scope ledger verification remain open. No Phase 02.

### R12 scoped security correction candidate
Redacted public upstream error messages and log metadata without changing status/code/requestId/attempt count; incoming abort now propagates to fetch/retry scheduler; added three regression cases for cancellation, privacy marker and denied HMAC delivery. Internal typed errors remain available. Await hosted evidence.
