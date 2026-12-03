# Next.js App Router Example

## What this example shows

This example demonstrates running the Cocpit engine directly inside a Next.js 15 App Router application via a catch-all route handler (`app/tools/[...path]/route.ts`) calling `createEngine().fetch`. Proxied tools are served natively under the Next.js host domain without iframes.

It also integrates `@cocpit/react` (`CocpitProvider` in `app/layout.tsx` and `useTrack` in `app/page.tsx`) paired with a same-origin collector route (`app/api/collect/route.ts`) powered by `createCollector()`.

## Prerequisites

- Node.js 20+
- pnpm 9+

## Run

```bash
pnpm install
cp .env.example .env.local
pnpm --filter @cocpit-examples/nextjs-app dev
```

## Verify

1. Open `http://localhost:3000/`
2. Click "Track event" -> observe `[cocpit-collect] custom ...` in the terminal
3. Open `http://localhost:3000/tools/grouper` -> observe `grouper.vib.tools` rendered under `localhost:3000`
4. View source -> confirm `<link rel="canonical" href="http://localhost:3000/tools/grouper">` is present

## Deploy

Deploy this application to Vercel or any Node.js hosting platform with `cocpit.config.ts` deployed as-is. The catch-all route and collector routes specify `runtime = "nodejs"` because `cheerio`-based HTML rewriting runs on the Node runtime rather than Next.js Edge.

## What this example does NOT show

> See [`/project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md) for what Cocpit deliberately does not do.
