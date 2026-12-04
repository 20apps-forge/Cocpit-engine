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
