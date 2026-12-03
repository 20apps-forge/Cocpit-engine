# Build from repo root: docker build -f examples/docker-vps/Dockerfile .
# --- build stage ---
FROM node:20-alpine AS build
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY packages ./packages
COPY examples/docker-vps ./examples/docker-vps
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @cocpit-examples/docker-vps build

# --- runtime stage ---
FROM node:20-alpine AS runtime
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/examples/docker-vps/dist ./dist
COPY --from=build /app/examples/docker-vps/cocpit.config.ts ./cocpit.config.ts
COPY examples/docker-vps/package.json ./package.json
EXPOSE 3000
CMD ["node", "dist/server.js"]
