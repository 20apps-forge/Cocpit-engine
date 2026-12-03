# Cocpit Playground

## What this is

`apps/playground` is a local developer harness for testing Cocpit route configurations, proxied HTML/CSS/JS rewriting, and saved route presets against an in-process deterministic fixture origin.

## Why the iframe preview is safe here

`apps/playground/src/ui/IframePreview.tsx` is the only file in the entire repository allowed to render an `<iframe>`. Cocpit's runtime packages (`@cocpit/core`, `@cocpit/sdk`, and `@cocpit/react`) never use iframes for micro-tool embedding; the playground uses one strictly in the local Vite dev server so you can inspect a proxied route side-by-side with the route editor.

## Quickstart

```bash
pnpm --filter @cocpit-playground/playground dev
```

Open `http://localhost:5173`. The playground boots an in-process fixture origin on `127.0.0.1` and pre-mounts `/tools/fixture`.

## Tabs

- **Routes**: Add, select, or delete Cocpit routes and preview the active route live.
- **Inspector**: Paste HTML, CSS, or JavaScript snippets, set a public prefix, and inspect the rewritten output and line diff.
- **Presets**: Save, load, and delete named route presets stored under `apps/playground/.playground/presets/`.

## Presets

Presets are stored as JSON files in `apps/playground/.playground/presets/<name>.json` (gitignored). Preset names accept `[a-zA-Z0-9_-]{1,40}` and are written atomically.

## Adding a real tool

Start any local web server (for example on `http://localhost:4000`), open the **Routes** tab, and add a route pointing `/tools/my-app` to `http://localhost:4000`.

## What this playground does NOT do

- It does not deploy to Cloudflare Workers, Docker, or production domains.
- It does not replace end-to-end tests in `packages/*` or `examples/*`.
- It is not a published package (`"private": true`).

## Framework rationale

The playground uses Vite 5 + React 18 + TypeScript with plain React context/reducer state and hand-written CSS. Keeping it free of component libraries, Tailwind, and external state managers keeps build times fast and dependencies minimal.
