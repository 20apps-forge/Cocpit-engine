# @cocpit/core

The Cocpit orchestration engine built on Hono: path-based routing, reverse proxying, HTML/CSS/sourcemap rewriting (canonical URLs + asset paths), production hardening (timeouts, retries, request-id tracing, decompression), security controls (cookie scoping, security header preservation, CSP rewriting, collector HMAC), and runtime adapters for Cloudflare Workers and Node.js.

## Install

```bash
pnpm add @cocpit/core
```

For Node.js deployments, also install the optional runtime dependencies:

```bash
pnpm add @hono/node-server cheerio
```

## Runtime compatibility

| Runtime | Status | Adapter / Entry |
| --- | --- | --- |
| Cloudflare Workers | Supported (Primary) | `@cocpit/core/cloudflare` |
| Node.js (`>=20`) | Supported | `@cocpit/core/node` |
| Bun | Best-effort | `@cocpit/core` (`createEngine`) |
| Deno | Best-effort | `@cocpit/core` (`createEngine`) |
| Other Edge runtimes | Best-effort | `@cocpit/core` (`createEngine`) |

## Minimal usage

### Cloudflare Workers

```ts
import { createWorkerHandler } from "@cocpit/core/cloudflare";
import config from "./cocpit.config";

export default createWorkerHandler({ config });
```

### Node.js

```ts
import { serveNode } from "@cocpit/core/node";
import config from "./cocpit.config";

const handle = await serveNode({
  config,
  port: Number(process.env.PORT ?? 3000),
});
```

### Bun

```ts
import { createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const engine = createEngine({ config, runtime: "bun" });

Bun.serve({
  port: 3000,
  fetch: engine.fetch,
});
```

## Collector

Mount `createCollector()` alongside `createEngine()` to ingest batched `@cocpit/sdk` events on the same origin:

```ts
import { Hono } from "hono";
import { createCollector, createEngine } from "@cocpit/core";
import config from "./cocpit.config";

const app = new Hono();
app.route(
  "/api/cocpit/collect",
  createCollector({
    onEvent: (e) => console.log(e.type, e.tool),
  }),
);
app.route("/", createEngine({ config }));
export default app;
```

## Exports map

| Subpath | Exports |
| --- | --- |
| `@cocpit/core` (`.`) | `createEngine`, `applyRewriters`, `createCollector`, `resolveRoute`, `proxyRequest`, `rewriteHtml`, `rewriteCss`, `rewriteSourcemapComment`, `withRetries`, `DEFAULT_RETRY`, `decompressResponse`, `canDecode`, `normalizeEncoding`, `generateRequestId`, `resolveRequestId`, `stampResponse`, `noopCircuitBreaker`, `resolveCookiePolicy`, `rewriteSetCookie`, `preserveSecurityHeaders`, `rewriteCspForPrefix`, `rewriteCspHeaders`, `SECURITY_HEADERS`, `signHmac`, `verifyHmac`, `decodeSecret`, `constantTimeEqual`, `createConsoleLogger`, `noopLogger`, `joinUrl`, `stripPrefix`, `matchesPath`, error classes, and TypeScript types |
| `@cocpit/core/node` (`./node`) | `serveNode` (dynamically imports `@hono/node-server`) |
| `@cocpit/core/cloudflare` (`./cloudflare`) | `createWorkerHandler` |

## Production behavior

- **Timeouts:** Every upstream `proxyRequest()` attempt uses an `AbortController` with a default `10000` ms (`10s`) timeout. Override via `EngineOptions.timeoutMs` or `ProxyOptions.timeoutMs`, or pass `0` to disable.
- **Retries:** `createEngine()` enables `DEFAULT_RETRY` (`maxRetries: 2`, `initialBackoffMs: 100`, `backoffFactor: 3`, `totalBudgetMs: 5000`, `retryStatuses: [502, 503, 504]`, jittered) for idempotent `GET` and `HEAD` requests only. Pass `retry: null` to `createEngine()` to disable retries.
- **Request-ID tracing:** Incoming `X-Request-Id` headers matching `^[A-Za-z0-9_-]{1,128}$` are preserved; missing or invalid values are replaced with a freshly generated ID. The ID is forwarded to the upstream origin, stamped on every response (`200`, `4xx`, `5xx`), and included in JSON error bodies.
- **Decompression:** Upstream `gzip` and `deflate` (and `br` where `DecompressionStream("br")` is supported by the runtime) responses up to `10 MB` are decompressed before HTML/CSS/sourcemap rewriting. Oversized or unsupported encoded responses pass through untouched.
- **Circuit breaker:** `EngineOptions.circuitBreaker` and `ProxyOptions.circuitBreaker` accept a `CircuitBreaker` interface and default to `noopCircuitBreaker` (stateful breaking is future work).

### Behavioral changes since Phase 06

Proxy requests now apply a **10-second default timeout** per attempt (`timeoutMs: 10000`) instead of waiting indefinitely. Set `timeoutMs: 0` in `createEngine()` or `proxyRequest()` to restore unbounded waits.

## Security

- **Cookie scoping:** `ToolRoute.cookies` supports `"scoped"` (default; strips `Domain=`), `"scoped-parent"` (rewrites `Domain=` to `.parentDomain`), and `"passthrough"`. `__Host-` cookies always strip `Domain=`.
- **Security headers:** `preserveSecurityHeaders()` ensures all 10 security-sensitive headers (`CSP`, `X-Frame-Options`, `HSTS`, etc.) survive proxy transformations.
- **Optional CSP rewriting:** Set `route.rewriteCsp: true` (off by default) to prefix root-relative paths in URL-source CSP directives with `route.path`.
- **Collector integrity:** `createCollector()` supports `originAllowlist` and Web Crypto `hmac` verification (`X-Cocpit-Signature`, `X-Cocpit-Timestamp`, `X-Cocpit-Key-Id`).

See [`SECURITY.md`](./SECURITY.md) for the full threat model and recommendations.

## Rewriter parity

Both the Cloudflare Workers native `HTMLRewriter` path and the Node `cheerio` fallback path are tested against the same 13-fixture corpus in `test/fixtures/rewrite/` via `src/rewrite/parity.test.ts` (powered by `miniflare`).

See [`PARITY.md`](./PARITY.md) for the current parity summary and known divergences. Any new fixture that surfaces a divergence must be added to `PARITY.md` and, if it is a bug, fixed before merging.

## Rewriter limitations

- **No JS source-code rewriting:** Dynamic `import()`, `fetch()`, WebSocket URLs, and service worker URLs in JS bundles are not rewritten (only `sourceMappingURL` comments are rewritten).
- **Streaming oversized encoded bodies:** Responses exceeding `10 MB` or using an encoding unsupported by the runtime `DecompressionStream` (such as `br` if unavailable) pass through untouched without rewriting.
- **Regex/string scanning:** `rewriteCss` and `rewriteSourcemapComment` use regex/string scanning rather than a full CSS/JS AST parser; CSS comments (`/* ... */`) are preserved untouched, while `sourceMappingURL` patterns inside JS string literals may match.
- **Cloudflare inline `<style>` processing:** Native `HTMLRewriter` streams HTML. Inline style text is accumulated per text node up to 1 MiB characters; oversized styles pass through unchanged. Node's buffered fallback rewrites these styles. The ordinary 13-fixture parity suite does not imply unrestricted oversized-body parity.
- **SDK integration:** Host code must initialize the SDK explicitly. Generic route auth/CORS, arbitrary HTML injection, and automatic SSRF protection for configured upstream targets are not implemented.

## Deliberate design & non-goals

Unmatched paths (including `/`) return a plain `404` JSON response without reading `cocpit.config.ts` directly or serving fallback HTML.

This package intentionally excludes user-auth session stores, rate limiting, caching, and minification in the current release — see [`project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md).

## Error codes

| Status | Error string | When it happens |
| --- | --- | --- |
| `404` | `ROUTE_NOT_FOUND` | Incoming pathname did not match any configured route |
| `502` | `PROXY_UPSTREAM_ERROR` | Fetching from the upstream tool origin failed due to a network error |
| `503` | `PROXY_RETRIES_EXHAUSTED` | All configured upstream retry attempts were exhausted |
| `504` | `PROXY_TIMEOUT` | Upstream request exceeded `timeoutMs` |
| `500` | `INTERNAL` | Unhandled engine error (no stack trace exposed) |
