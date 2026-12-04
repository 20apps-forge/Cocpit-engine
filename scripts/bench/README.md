# Cocpit Benchmarks

## What this measures

1. **Bundle size:** Deterministic `zlib.gzipSync(..., { level: 9 })` byte counts for every public package entry listed in `size-limit.config.json`.
2. **Cold start (Node.js):** Time from spawning a fresh Node process to receiving the first HTTP response from `serveNode()`.
3. **Proxy + HTML rewrite latency:** Sequential `p50`/`p95`/`p99` latency and throughput for proxying a 4 KB fixture HTML page on Node.js and Cloudflare Workers (`miniflare`).

## How to run

```bash
pnpm build
pnpm bench
pnpm bench:report
```

## How to update baselines

Run:

```bash
pnpm bench:update-baseline
pnpm bench:report
```

Only update baselines when you can justify the change in the PR body. A baseline update without a reason is a review-blocker.

## Where results live

- Timestamped JSON runs: `notes/benchmarks/<timestamp>-<commit>.json`
- Human-readable report: `docs/BENCHMARKS.md`

## Thresholds

| Metric | Tolerance multiplier | Rationale |
| --- | --- | --- |
| Cold start p50 | `1.30x` | Absorbs CI process spawn jitter while catching major startup regressions |
| Node latency p50 / p95 | `1.30x` / `1.40x` | Detects proxy or `cheerio` rewriter regressions |
| CF latency p50 / p95 | `1.30x` / `1.40x` | Accounts for `miniflare` dispatch overhead while catching `HTMLRewriter` regressions |
| Bundle sizes | `limitGzip` (`size-limit.config.json`) | Hard byte ceilings per `project/14-CONSTRAINTS.md` |

## What this does NOT measure

- End-to-end requests against a real origin over the public internet.
- Adversarial payloads (for example huge HTML or 10 MB CSS files).
- High-concurrency load testing (`wrk`, `autocannon`).
- Process RSS/heap memory usage or cache hit rates.


## S06 consolidated qualification implementation (2026-12-04)
Approved scope lock 865d6506879425387badc9118e2f9faf29c36b2e. Main CI 47235682442 failed bench only; no application regression established. This candidate adds full sample and percentile validation, exact mandatory gate/log inventory, exact benchmark source evidence, current SHA/tree matched diagnostic, and focused Node/Python tests. Hosted runner OS label and Node version pinned; no dedicated controlled runner verified, so strict shared-runner absolute benchmark remains mandatory. No threshold, fixture, measurement algorithm, lockfile or application change. Live HTTPS fixture probe is a partial helper, not evidence of L01–L16 completion. Final acceptance and freeze require actual CI and live results. D01–D08 remain deferred. No new phase.


## S06 owner-approved permanent performance qualification implementation — 2026-12-04
Scope lock b9edad7126853f6b3b69a24fb4fb6e5d335dc254. Previous failed run 47242196893 36/37; lint/report fixes accepted. No existing controlled runner verified. Apply owner-authorized shared GitHub-hosted isolated ABBA job (not controlled hardware). Functional 35 logical gates unchanged, two performance gates transferred to mandatory matched-performance job. Strict A1/B1/B2/A2, all original five absolute limits and nine size budgets in all four blocks, complete raw arrays and percentile verification, no timing retries (attempt 1 only). Baseline and candidate failure distinguished; neither qualifies. Original measurement code, workloads, thresholds, package/lock bytes, historical reports and evidence untouched. Final-acceptance job requires check, Docker and performance success plus all 37 logical gate records, exact SHA/tree/run/attempt evidence, matching baseline/config raw bytes, per-block raw SHA256 and recomputed metrics, and three container artifacts. Historical baseline-report gate stays functional; fresh benchmark-report is generated after ABBA. Pre-push lightweight tests: exact final four MJS files 14/14 Node tests and Biome 1.9.4 strict check pass (Node v24.22.1, authorized backup environment; no builds or performance test there); exact Python Git blobs 5173dfe00f139e661c9fb4270f5dc46ff50b5bec and 944a10267e52ea9aac7c8400993edd4c2645873c pass 7/7 unit tests in isolated container Python 3.13.5. Full CI acceptance pending one new push. Live helper extended to HTTPS allowlisted manifest probes, explicit method/header/body assertions and redacted failures; HTTP probe evidence cannot certify browser ingestion, runtime restart, or cleanup. Live L01–L16 not executed; free-tier Cloudflare confirmed by owner, subscription API remains 403 billing:read; existing Worker unchanged. No new staging resources, database, release, production deployment, tag or version bump. Render isolated free account and cleanup still unverified; live acceptance remains blocked until actual external runtime and cleanup evidence. All 15 original CI archives preserved with SHA256/CRC. Production NO-GO, no accepted final freeze; D01–D08 unchanged.


## S06 verified technical acceptance and partial external staging qualification — 2026-12-04
Technical source cbd92b04c5a19bf3ccef6c3016f18897c32a10c0; tree 502db1c88a08f2cb00b89e347a2fd4eeb33a46d6; first-attempt CI 47250595855 terminal SUCCESS. All 4 jobs pass (check 144765022787, matched-performance 144765023172, docker-smoke 144765023191, final-acceptance 144767043985). Aggregate evidence: 37/37 logical gates PASS; 14 Node + 7 Python qualification tests; 279/279 regression in 43 files, 40/40 parity, 13/13 build, 18/18 typecheck, 236 files lint checked, six 0.1.0 packages, 3/3 hosted Docker smoke. Exact predeclared ABBA A1/B1/B2/A2 raw timings (cold p50, Node p50/p95, CF p50/p95 ms): 34.534/1.398/2.335/1.189/1.671; 35.106/1.378/2.442/1.213/1.645; 33.609/1.420/2.391/1.208/1.673; 34.395/1.423/2.543/1.170/1.618. All 20 frozen absolute timing checks and 36 size checks pass, 4 raw hashes independently verified, complete counts/percentiles, no timing retries. Frozen baseline SHA256 01a350840c77f6f903fc615d78eddc70e5b2ff326637c03cbac6484aa0cc151d; size config SHA256 225b03b955c856c1e7b5a83a25db9d5ecb11c44acaea39e7a4044be576ec4192. Shared hosted isolated ABBA qualifies under owner-amended policy; not controlled hardware or real production timing. Four original artifacts verified SHA256/CRC: 15799386117 0f00bbcc5f9933064ff1e66678d2f8d5ddf604a92e102e8cfd0cd31e6a558919; 15799280887 aa4a99c05d9b165d6107d6b7c59187175bcd3070a333a287c6f88b298b38f07c; 15803230199 9e33f27fab14d0b78e2b5ec701c072f111f9a05ff07098a3366a475056b4e17a; 15801695679 0cafadf95194b3e1282b1cfc829ce382e1905cfe18b2580fae73a9f7c8a5259d. R15 CI qualification CLOSED under authorized revised policy. No change to thresholds, workloads, package, code or historical archives in this checkpoint.

### Actual Cloudflare Free-tier temporary staging
Owner confirmed Free plan; billing read API remains 403, independent subscription entitlement unavailable. Account Workers API upload and delete verified in practice. Use exact CI-packed core worker module SHA256 3e04c3629be00bbeacc065cb4aa6b3bca0fc333b8c9af33e500848d91151bd03 and SDK IIFE SHA256 393ec928e1e9e4684184de0d1881e804e9780dd7dc519978733a72c060771471; transfer bytes independently hashed before upload, no rebuild. Temporary names cocpit-s06-cbd92b04-origin and cocpit-s06-cbd92b04-proxy. Isolated synthetic upstream + explicit engine wrapper configuration, per-request in-memory event callback (not production storage); temporary auth/HMAC secrets never committed. Initial connector-internal public HTTPS probes all returned 403 without CF-Ray, including direct origin: invalid external test channel. External HTTPS client next confirmed origin 200, 9 forwarded routes 404 and unmatched route + all 8 collector cases passed; browser selector timeout. Root cause same-zone workers.dev public fetch routing configuration. Official Cloudflare docs https://developers.cloudflare.com/workers/previews/resources/ and https://developers.cloudflare.com/workers/configuration/compatibility-flags/ describe global_fetch_strictly_public. Retested same fixture/module bytes with only temporary proxy deployment flag added alongside nodejs_compat, compatibility date 2024-10-01. All 19 external HTTPS probes PASS: direct origin, native HTML/asset rewrite, CSS, JS sourcemap, path/query/POST body, relative/absolute/external redirect, cookie/security headers, stream content, unmatched route 404, method 405, wrong origin 403, auth 401, missing/invalid/expired HMAC 403, malformed signed JSON 400, valid signed event 204. Seven rejection cases verified zero callback count; valid event count one. Real browser Browserless output S06_BROWSER_PASS count=3 types=click,custom,pageview; synthetic ignored/password markers excluded. External HTTP samples have CF-Ray and request IDs; native HTML sample CF-Ray a6476b8089ed0fc4-DAC, request b5bccf23-bd00-4389-89e2-d5f3aa0fc070; valid signed event CF-Ray a6476b82be947703-DAC, request a7fc6532-51f3-4f9e-92e8-ab6a71cd9dce. All task-created Workers deleted after each attempt, inventory confirms zero temporary Workers remaining; existing project-vibtools-main-website unchanged (modified_on 2026-08-18T19:23:38.996973Z). Staging-only compatibility flag not applied to repository wrangler.toml or production resources; same-zone target configurations must select appropriate public-fetch flag or service binding. No new app defect established from this routing result. No production deployment, paid resource, DNS/domain change, release/tag/version change.

### Remaining acceptance / closeout
External Worker runtime, proxy, rewriting, redirects, path/query/method/body, cookie/header, synthetic collector security and callback privacy, real browser SDK and HTTPS evidence verified in staging. External hosted Node readiness, actual hosted Docker restart/readiness, external timeout/retry/cancellation/error-redaction and supported decompression qualification not fully executed. CI Docker smoke is not hosted restart acceptance; streaming content check does not prove decompression or cancellation. Render connector lacks service deletion/suspension action; owner-controlled isolated free Node hosting and cleanup not yet verified, no Render service created here. Live L01–L16 matrix not fully closed. R18 remains OPEN; production NO-GO; no final accepted immutable freeze or release. Technical candidate is cbd92b04c5a19bf3ccef6c3016f18897c32a10c0, not this documentation-only checkpoint. Evidence bundle contains original four verified CI ZIPs and sanitized live result transcription with hashes: Cocpit-S06-47250595855-technical-and-live-evidence.zip SHA256 07801e61f9191924c6e70a72d8b03f5b70706d02114f172179699849393a25e6. Preserve all previous failed evidence. D01–D08 unchanged. No timing-only rerun or new phase.
