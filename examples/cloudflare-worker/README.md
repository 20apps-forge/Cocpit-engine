# Cloudflare Worker Example

This example demonstrates running `@cocpit/core` on Cloudflare Workers using `createWorkerHandler` to reverse-proxy `/tools/grouper` to `https://grouper.vib.tools` with streaming `HTMLRewriter` canonical and asset path rewriting.

Run locally with `pnpm dev` (starts `wrangler dev`) and visit `http://localhost:8787/tools/grouper`. Deploy to your Cloudflare account with `pnpm deploy`.
