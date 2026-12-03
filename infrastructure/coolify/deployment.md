# Coolify Deployment

Deploy Cocpit on Coolify in a few steps.

## 1. Create an application

- New Resource → Docker Compose
- Point it at this repo (or upload `examples/coolify/cocpit.yaml`)

## 2. Environment variables

| Variable | Description |
| --- | --- |
| `COCPIT_ADAPTER` | `node` for self-hosted |
| `COCPIT_SDK_ENDPOINT` | Event collection endpoint, e.g. `/_cocpit/collect` |
| `COCPIT_SITE_KEY` | Public site key for the SDK |
| `PORT` | Port the engine listens on (default 3000) |

## 3. Domain & TLS

Coolify provisions Let's Encrypt certificates automatically when you attach a
domain to the service.

## 4. Persistent config

Mount `cocpit.yaml` (or `cocpit.config.ts`) read-only into the container so
routes can be updated without rebuilding the image.
