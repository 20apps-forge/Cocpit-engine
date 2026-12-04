# Coolify builds the same verified Docker/VPS runtime from the repository root.
FROM node:20-alpine AS build
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @cocpit-examples/docker-vps... build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Keep workspace links and their built targets together.
COPY --from=build /app .
WORKDIR /app/examples/docker-vps
EXPOSE 3000
CMD ["node", "dist/src/server.js"]
