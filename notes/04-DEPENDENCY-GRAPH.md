> Purpose: Visual dependency graph across all implementation phases and forbidden package-level dependencies.
> Owner: plan (read-only except for the last-updated date)
> Last updated: 2026-12-03

# Phase Dependency Graph

```
phase-00 (project brief) [DONE]
   └── phase-01 (workspace + types + config) [DONE]
          ├── phase-02 (core engine) [DONE-WITH-GAPS]
          │     ├── phase-03 (browser sdk + collector) [DONE-WITH-GAPS]
          │     │     ├── phase-04 (react bindings) [PLANNED]  <-- parallel with 05, 06
          │     │     ├── phase-05 (cli) [PLANNED]             <-- needs 02 + 03
          │     │     ├── phase-10 (playground) [PLANNED]      <-- needs 02 + 03
          │     │     ├── phase-11 (prod hardening) [PLANNED]  <-- needs 02 + 03
          │     │     │     └── phase-12 (security & auth) [PLANNED]
          │     │     └── phase-13 (sdk dashboard) [PLANNED]   <-- needs 03 + 09
          │     └── phase-06 (full css/js rewrite) [PLANNED]   <-- needs 02
          │           └── phase-07 (cf-native tests) [PLANNED]
          └── phase-08 (example expansion) [PLANNED]           <-- needs 02, 03, 04, 05
                └── phase-09 (docs site) [PLANNED]             <-- needs 02, 03, 04, 05

phase-14 (performance benchmarks) [PLANNED] <-- needs 03, 06, 07, 11
   └── phase-15 (v0.1 freeze & audit) [PLANNED] <-- requires 00-14 DONE
```

## Forbidden dependencies

- `@cocpit/types` must have zero dependencies and must never import any `@cocpit/*` package.
- `@cocpit/sdk` must never depend on `@cocpit/core`, `@cocpit/config`, `@cocpit/react`, or `@cocpit/cli`.
- `@cocpit/core` main entry (`.`) must never statically import Node-only modules (`node:*`, `@hono/node-server`, `cheerio`).
- `@cocpit/react` must never depend on `@cocpit/core` or `@cocpit/cli`.
- `@cocpit/config` must never depend on `@cocpit/core` or `@cocpit/sdk`.
