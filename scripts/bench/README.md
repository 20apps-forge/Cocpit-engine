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
