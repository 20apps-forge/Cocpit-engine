> Purpose: Package graph, dependency direction, adapter model, and data flow.

# 08 — Architecture

## Package graph

```
                    ┌──────────────────┐
                    │  @cocpit/types   │  (shared types only)
                    └────────┬─────────┘
              ┌──────────────┼───────────────┐
              ▼              ▼               ▼
      ┌──────────────┐ ┌───────────┐ ┌────────────┐
      │@cocpit/config│ │@cocpit/sdk│ │@cocpit/core│
      └──────┬───────┘ └─────┬─────┘ └─────┬──────┘
             │               │             │
             ▼               ▼             ▼
      ┌──────────────┐ ┌───────────┐ ┌────────────┐
      │  @cocpit/cli │ │@cocpit/   │ │ examples/  │
      │              │ │  react   │ │ apps/      │
      └──────────────┘ └───────────┘ └────────────┘
```

Dependency direction is strict: `types` is the leaf; nothing imports upward.
`core` and `sdk` never depend on `react`/`cli`. `cli` may depend on
`config` + `core`. Security helpers (`cookies.ts`, `headers.ts`, `collector/hmac.ts`) live inside `@cocpit/core` with Web Crypto only.

## Internal structure of `@cocpit/core`

```
src/
├── engine.ts          # createEngine() — composes router/proxy/middleware
├── router.ts          # path prefix -> route matching (longest wins)
├── proxy.ts           # upstream fetch + response handling
├── cookies.ts         # Set-Cookie domain scoping
├── headers.ts         # security header preservation + optional CSP rewrite
├── collector/
│   └── hmac.ts        # Web Crypto HMAC-SHA256 sign + verify
├── rewrite/
│   ├── html.ts        # HTML rewriting (canonical, assets, injections)
│   ├── css.ts         # url() rewriting
│   └── js.ts          # asset-path fixing (best-effort)
├── middleware/
│   ├── cors.ts        # preflight + response headers
│   ├── auth.ts        # bearer/verifier gate
│   └── logger.ts      # request logging
├── adapters/
│   ├── cloudflare.ts  # HTMLRewriter-native path
│   ├── node.ts        # cheerio fallback + adapter detection
│   └── bun.ts         # Bun entry
└── utils/
```

## Adapter model

- One `createEngine(config)` API; `adapter` option (or auto-detect) selects
  the rewriting strategy.
- `cloudflare` -> streaming `HTMLRewriter` handlers.
- `node`/`bun`/`deno` -> buffered cheerio rewriting.
- Node-only code (e.g. `node:http` bridging) lives in `adapters/node.ts` or
  the example apps — never in code reachable from the Workers entry.

## Data flow

1. `cocpit.config.ts` -> `@cocpit/config` (cosmiconfig + zod) -> validated
   `CocpitConfig`.
2. `createEngine(config)` wires router + proxy + middleware into a Hono app.
3. Request -> middleware chain -> router -> proxy -> rewriter -> Response.
4. SDK events -> same-origin POST -> engine collect endpoint -> operator's
   storage/analytics of choice (engine does not store events by default).

## Why these decisions

- **Hono:** single API across CF Workers/Node/Bun/Deno; tiny; Web
  Standard `Request`/`Response` throughout.
- **Not Express in core:** Express is Node-only; Hono keeps the Workers
  entry Node-API-free (hard constraint, [14-CONSTRAINTS.md](./14-CONSTRAINTS.md)).
- **cosmiconfig:** industry-standard config discovery; supports TS configs.
- **zod:** runtime validation with precise errors for operator-facing config.
- **Same-origin SDK proxy:** eliminates CORS entirely for any client language.
- **tsup:** one config emits ESM+CJS+IIFE+d.ts — required for the SDK's
  `<script>`-tag use case.
