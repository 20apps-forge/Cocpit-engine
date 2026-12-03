> Purpose: Versioned roadmap — v0.1 MVP through v1.0, each with deliverables and definition of done.

# 17 — Roadmap

## v0.1 — MVP (Definition of Done)

**Goal:** one real tool proxied end-to-end on Cloudflare Workers; same code on Node.

Deliverables:

- [ ] `@cocpit/core` on **Hono**: `createEngine()` with router + proxy +
      middleware chain (CORS/auth/logger).
- [ ] Rewriters: HTML (canonical + SDK injection + asset URLs), CSS `url()`,
      JS best-effort; streaming `HTMLRewriter` on CF, cheerio on Node.
- [ ] Redirect `Location` rewriting to main domain.
- [ ] `@cocpit/config` cosmiconfig + zod + `COCPIT_*` env overrides.
- [ ] `@cocpit/sdk` ESM/CJS/IIFE: pageview, click, error, custom; beacon
      transport; < 15 KB gz IIFE.
- [ ] SDK `identify` API (see OQ-3).
- [ ] Collect endpoint in engine accepting batched events (forward/store
      pluggable — no built-in DB).
- [ ] `@cocpit/cli`: `init`, `add-route`, `dev`, `deploy` working.
- [ ] `@cocpit/react`: provider + hooks.
- [ ] Examples runnable: cloudflare-worker, node-express, nextjs-app,
      php-site, docker-vps (+ coolify doc).
- [ ] CI green: lint + typecheck + test + build.
- [ ] `docs/` covers all briefs; this `project/` folder complete.

## v0.2 — Hardening

- [ ] Edge caching strategy for static assets per route.
- [ ] Request/response header allowlist controls per route.
- [ ] SDK: session-level aggregation, `identify` persistence, opt-out API.
- [ ] Collector reference implementation (e.g. Workers Analytics Engine or
      user-provided webhook).
- [ ] `cocpit doctor` CLI command (config validation + connectivity checks).

## v0.3 — Ecosystem

- [ ] Framework adapters: Next.js `basePath` helper, Laravel/Express/Django
      mount guides (docs only).
- [ ] Multi-tenant single-engine mode (route groups per site key).
- [ ] Playground app (`apps/playground`) live route tester.
- [ ] Docs site (`apps/docs`) rendering all briefs.

## v1.0 — Stable

- [ ] All packages at 1.0.0 with stable public APIs (TSDoc complete).
- [ ] Public npm publish path decided (GitHub Packages private → optional
      public mirror).
- [ ] WebSocket proxying evaluated (only if demanded — see OQ-5).
- [ ] Performance audit vs [14-CONSTRAINTS.md](./14-CONSTRAINTS.md) targets.
- [ ] Security review: header stripping, auth, SSRF guards on `target`.


## Phase 02 / PATCH-02 execution checkpoint — 2026-12-04

Entry 294a7badec5488a8349bd1d048fa0e8b9e46eaa0 / bc98f98ceb639b38c41c3ec04c76291abb9c44ee; approved prior CI 47222965398. Current exact qualification candidate e1339703fdf0fb6cae000d7afddd3d125565f5a3 / 6413f07b2a7d9ffbbfa00613766deee65062a88c; [CI 47229103832](https://github.com/20apps-forge/Cocpit-engine/actions/runs/47229103832) in progress at checkpoint. Candidate qualification remains OPEN until terminal evidence; do not merge, publish, deploy or freeze as accepted prematurely.

- R17 implementation: six public manifests and SDK export prepared at 0.1.0; package metadata comparison proves only version changes, dependency lock identical. 15 historical changesets consumed into changelogs; manual exact preparation, no tag and no version command, private workspace versions unchanged. Packed version and Changesets plan passed CI 47228301668.
- R15 evidence: baseline reference from verified Phase 01 archive, existing tolerance unchanged; real benchmark and report gates. First versioned sample cold p50 40.257 ms passes; second 42.065 ms fails threshold 41.0904 ms. All other measured latency and size thresholds pass second run; no claim that cold failure is conclusively harmless. Eight exact Chromium Toast visual pairs, dashboard seed 100, local runtime gates pass on both versioned runs. Latest CI must qualify again.
- R16: all 16 original phase records reconciled with evidence and remaining scope conflicts. 114 direct directory/root README/MANIFEST pairs plus one Astro content-root inventory embedded in parent README (Astro rejects root Markdown files). Verified 30 generated documentation pages. Unpublished-version guide correction, actual local fixture, no registry/live claim. Existing test files unchanged. Original conflicting requirements (automatic SDK/custom injection, general auth/CORS, deploy vs prepare-only, SSRF vs operator-owned targets) remain recorded; no unapproved implementation.
- CI 47226537276 and 47226718283 invalid workflow before job scheduling (oversized shell block/duplicate YAML tail); both corrected without removing gates. CI 47226923519: 29/35 gates, 278/279 regression, Docker 3/3, verified check ZIP 15784920737 SHA256 8e71a2d15cc8fdd486ec0b1de9bccad98a99a14d7e78dc56ac336cd08c20ea86 and Docker ZIP 15784142933 SHA256 5ec16b86fe16f86c10637ef6d2bc3c45c176ab76f60da83167e8bdf4aaa452eb. CI 47228301668: 32/35, 277/279, Docker 3/3, check ZIP 15785401391 SHA256 7af9ef1dbf68625cd9684d86aadb536b28ee5f72f573faddeae95d9c84009e62 and Docker ZIP 15785466481 SHA256 acffa7a9e1ece560d50dac1a10fc8d5711c163fc2254f9acb0475426378a7808. All four ZIPs downloaded and checkout identities verified. Docs content/links corrected without altering tests; full exact rerun required.
- Scope audit: 265 changed paths vs entry, zero outside 289-path allowlist, 43 original test paths/blob identities unchanged, dependency lock unchanged, 15 intentional historical changeset removals only. 644 tracked blobs/758 entries. Main remains 529d3c6e15d2e089429655be146a248603b7990a; no external changes.

Final local qualification and R18 accepted freeze pending. External live qualification, independent human review and unresolved product scope decisions remain separate gates; production NO-GO. Main synchronization requires separate approval.
