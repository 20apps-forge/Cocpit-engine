---
"@cocpit/core": minor
---

Phase 11: production hardening.
- Added per-request timeout (default 10s, configurable via `EngineOptions.timeoutMs`).
- Added retry with exponential backoff for GET/HEAD (2 retries, 5s budget, jittered).
- Added `X-Request-Id` propagation and response stamping.
- Added structured JSON error bodies with `error`, `message`, `requestId`.
- Added decompression (gzip, deflate, br where available) before rewriting.
- Added circuit-breaker interface; ships a no-op default.

Behavior change: proxy requests now time out after 10 seconds by default.
Set `timeoutMs: 0` to disable.
