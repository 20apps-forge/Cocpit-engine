> Purpose: Mission, vision, problem statement, and reason Cocpit exists.

# 01 — Mission

## Mission statement

Cocpit is a **multi-domain tool orchestration engine** that lets a single main
website natively serve tools and pages that physically live on completely
different domains or subdomains — **without iframes, without losing SEO, and
without breaking ad networks**.

Working tagline: **"One engine. Many tools. Zero iframes."**

## The problem

Modern SaaS and tool platforms accumulate tools scattered across subdomains
and domains (`tool1.brand.com`, `tool2.brand.com`, `html.vibid.my`). This
produces five concrete problems:

1. **Fragmented SEO authority** — each subdomain competes for rankings instead
   of compounding under one domain.
2. **Broken user experience** — users bounce between domains, losing session
   context, design consistency, and trust.
3. **Ad rejection** — AdSense and similar networks reject iframe-embedded
   cross-domain content.
4. **No unified analytics** — no way to see cross-tool behavior in one place.
5. **Operational sprawl** — each tool needs its own domain config, SSL, and
   deployment ceremony.

## The solution

One small, portable engine sits in front of the main domain. It reverse-proxies
requests to each tool's real origin and rewrites HTML/CSS/JS so everything
resolves under the main domain. To browsers and search engines the content
lives on the main domain; each tool remains independently deployable on its own
domain.

## Vision

A platform owner should be able to add a new tool to their main site by adding
**one route entry** to `cocpit.config.ts` — no DNS changes, no iframe, no
build-pipeline merge, no code change in the main site.

## Non-goals (summary)

Cocpit is not a CMS, not a plugin marketplace, not a build tool, does not alter
tool business logic, stores no PII by default, and does not support iframe
embedding. Full list: [13-NON-GOALS.md](./13-NON-GOALS.md).
