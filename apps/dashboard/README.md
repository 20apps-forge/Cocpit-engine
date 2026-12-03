# Cocpit Analytics Dashboard

## What this is

`apps/dashboard` is a local, dev-facing, read-only analytics dashboard for inspecting Cocpit SDK events (`pageview`, `click`, `error`, and `custom`).

It is strictly a local development tool so you can observe what your tools are sending without deploying a database or production analytics backend.

## Quickstart

```bash
pnpm install
pnpm --filter @cocpit-dashboard/dashboard dev
# open http://localhost:5174

# in another terminal, populate synthetic demo events:
pnpm --filter @cocpit-dashboard/dashboard seed --count=200
```

## How it works

An append-only JSONL file (`apps/dashboard/.dashboard/events.jsonl`) stores incoming events received via `POST /api/collect` (powered by `createCollector()` from `@cocpit/core`). Read-only `/api/dashboard/*` endpoints compute summary totals, per-tool breakdowns, 24-hour hourly buckets, top errors, and filtered recent events on demand.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/collect` | Ingest `{ events: CocpitEvent[] }` via `createCollector()` |
| `GET` | `/api/dashboard/summary` | Total events, unique tools, unique sessions, time range |
| `GET` | `/api/dashboard/by-tool` | Per-tool counts broken down by event type |
| `GET` | `/api/dashboard/timeseries` | Hourly buckets (`?hours=24`) |
| `GET` | `/api/dashboard/top-errors` | Top error messages by count (`?limit=10`) |
| `GET` | `/api/dashboard/events` | Filtered recent events (`?limit=100&tool=&type=&q=`) |
| `POST` | `/api/dashboard/seed` | Append synthetic events in non-production (`{ count, tools? }`) |

## Privacy warning

If you point a real `@cocpit/sdk` instance at `POST /api/collect`, every event payload sent by that SDK is appended verbatim to `apps/dashboard/.dashboard/events.jsonl` on disk. Do not point production tools at this dev dashboard without reviewing what properties your tools send. The JSONL file is git-ignored.

## Reset data

```bash
rm apps/dashboard/.dashboard/events.jsonl
pnpm --filter @cocpit-dashboard/dashboard seed --count=200
```

## What this does NOT do

See [`project/13-NON-GOALS.md`](../../project/13-NON-GOALS.md). Specifically, this app is not a production analytics product: it has no database, no retention policies, no authentication, no alerting, and no billing integration.
