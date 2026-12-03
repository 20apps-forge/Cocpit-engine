# Cocpit engine + Node server image. Build from the repository root.
FROM node:20-slim AS build
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @cocpit-examples/docker-vps... build

FROM node:20-slim AS runner
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app .
WORKDIR /app/examples/docker-vps
EXPOSE 3000
# The root compose contract mounts a TypeScript config; tsx loads it at startup.
CMD ["pnpm", "exec", "tsx", "src/server.ts"]
