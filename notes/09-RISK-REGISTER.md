> Purpose: Project risk register mapping foreseeable technical and process risks to phases and mitigations.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Risk Register

| Risk ID | Phase | Risk | Likelihood | Impact | Mitigation | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | All | Agent invents a feature outside `project/07-FEATURES.md` | Medium | High | Enforce `03-SCOPE-LOCK.md` and `05-AGENT-DIRECTION.md` Rule 6 | Active |
| R-02 | All | Agent changes a locked tech-stack decision | Low | High | Enforce `03-SCOPE-LOCK.md` Section A (ADR required) | Active |
| R-03 | 02-06 | Agent adds an unapproved runtime dependency in `core` or `sdk` | Medium | High | PR diff check on `package.json` against `project/09-TECH-STACK.md` | Active |
| R-04 | 03, 06, 11, 12, 14 | Size budget breach in `@cocpit/sdk` (`< 18 KB` gz) or `@cocpit/core` (`< 30 KB` gz) | Medium | High | Automated `scripts/bench/bundle-size.ts` + `size-limit.config.json` guard implemented in Phase 14 (pending CI `.github/workflows/bench.yml` wiring) | Mitigated |
| R-05 | 02, 06, 07 | CF-native `HTMLRewriter` behaves differently from Node `cheerio` fallback | Medium | High | Parity test suite under `miniflare` (`packages/core/src/rewrite/parity.test.ts`); tracked in `packages/core/PARITY.md` | Mitigated |
| R-06 | 08, 12 | Cookie/session scoping breaks after proxy in a real tool | High | Medium | 3-mode `Set-Cookie` scoping (`scoped`, `scoped-parent`, `passthrough`) and `__Host-` guard documented in `packages/core/SECURITY.md` | Mitigated |
| R-07 | 07, 08 | AdSense rejects proxied content due to missing canonical or broken assets | Low | High | Verify canonical tag + asset rewriting parity in Phases 06-08 | Open |
| R-08 | All | Agent attempts package publishing or release automation despite plan exclusion | Low | Medium | Enforce `05-AGENT-DIRECTION.md` Rule 5, `03-SCOPE-LOCK.md` Section D, and `notes/audit/freeze-declaration.md` §"What v0.1 is not" | Mitigated |
| R-09 | 02, 03, 04 | `pnpm-lock.yaml` drift causes CI `--frozen-lockfile` failures | High | Medium | Run `pnpm install` in online environment or update CI `--no-frozen-lockfile` | Open |
| R-10 | 02, 11 | Unbounded upstream response or hung fetch stalls Worker/Node handler | Medium | High | Default 10s `AbortController` timeout, jittered GET/HEAD retries, `10 MB` decompression cap, and structured errors added in Phase 11 | Mitigated |
| R-11 | 03, 12 | Unauthenticated collector endpoint abused for event flooding | Medium | Medium | `originAllowlist` and Web Crypto HMAC verification added in Phase 12; rate limiting deferred | Mitigated |
| R-12 | 04, 08 | React 19 / Next.js App Router SSR hydration mismatch in `@cocpit/react` | Medium | Medium | Guard `window` access in `CocpitProvider`/`useToolRoute` and test in Phase 08 | Open |
