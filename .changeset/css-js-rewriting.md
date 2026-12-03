---
"@cocpit/core": minor
---

Phase 06: full CSS/JS asset rewriting.
- `rewriteCss()` for external `text/css` responses.
- `rewriteSourcemapComment()` for CSS and JS sourcemap comments.
- Complete `srcset` parsing, `<link rel="preload">` / `modulepreload` support,
  and inline `<style>` URL rewriting in `rewriteHtml()`.
- `createEngine()` now dispatches rewriters by `Content-Type` and skips
  encoded bodies (decompression deferred).
