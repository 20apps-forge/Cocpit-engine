# Reuses the Dockerfile pattern from examples/docker-vps.
# Coolify builds this at deploy time using its own build pipeline.
FROM node:20-alpine AS build
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @cocpit-examples/docker-vps build

FROM node:20-alpine
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/examples/docker-vps/dist ./dist
COPY --from=build /app/examples/docker-vps/cocpit.config.ts ./cocpit.config.ts
EXPOSE 3000
CMD ["node", "dist/server.js"]
