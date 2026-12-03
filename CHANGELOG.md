# Changelog

All notable changes to Cocpit will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] — 2026-12-03

Initial pre-1.0 reference freeze candidate (pending final online/CI verification). Published nowhere.

### Added

- `@cocpit/types` — shared TypeScript types, zero runtime.
- `@cocpit/config` — `defineConfig()`, zod schema, cosmiconfig loader, `COCPIT_*` env overrides, `ToolCookiePolicy`, `CollectorHmacSchema`.
- `@cocpit/core` — `createEngine()`, path router, reverse proxy, HTML/CSS/sourcemap rewriters, Cloudflare Workers + Node adapters, `createCollector()`.
- `@cocpit/core` — request timeout (default 10s), jittered GET/HEAD retry with backoff, `X-Request-Id` tracing, structured JSON errors, `DecompressionStream` decoding, no-op `CircuitBreaker` (Phase 11).
- `@cocpit/core` — cookie scoping (`scoped`, `scoped-parent`, `passthrough`), security header preservation, optional CSP rewriting, Web Crypto HMAC collector verification, origin allowlist (Phase 12).
- `@cocpit/sdk` — browser SDK: `init`, `track`, `identify`, `pageview`, `flush`, `destroy`. IIFE + ESM + CJS builds, plus optional HMAC signing in transport (Phase 12).
- `@cocpit/react` — `<CocpitProvider>`, `useCocpit`, `useTrack`, `usePageview`, `useIdentify`, `useToolRoute`. StrictMode-safe and SSR-safe.
- `@cocpit/cli` — `init`, `add-route`, `dev`, `prepare` (prepare-only; no deploy, no publish).
- Examples — Cloudflare Worker, Node.js, PHP site, Next.js App Router, Docker/VPS, Coolify.
- Docs site at `apps/docs` (Astro Starlight, 30 pages, offline Pagefind search).
- Playground at `apps/playground` (routes, HTML/CSS/JS inspector, presets).
- Dashboard at `apps/dashboard` (dev-only, read-only JSONL analytics).
- Benchmark harness at `scripts/bench/` (bundle sizes, Node cold start, Node/CF latency).
- `packages/core/PARITY.md` — CF-native vs Node rewriter parity record.
- `packages/core/SECURITY.md` — security model and threat model.

### Changed

- Proxy requests apply a default 10s timeout per attempt (`timeoutMs: 0` to disable) (Phase 11).

### Fixed

- (none — v0.1 initial freeze)

### Deprecated

- (none)

### Removed

- (none)

### Security

- HMAC-SHA256 verification on collector endpoint.
- Origin allowlist on collector endpoint.
- Guaranteed preservation of all 10 security-sensitive response headers.
- Cookie domain scoping with three explicit modes (`scoped`, `scoped-parent`, `passthrough`).

[Unreleased]: https://github.com/20apps-forge/Cocpit-engine/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/20apps-forge/Cocpit-engine/releases/tag/v0.1.0
