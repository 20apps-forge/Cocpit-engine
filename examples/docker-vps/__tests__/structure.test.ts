import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Structural check only; `docker build` is run in CI.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

describe("docker-vps structure", () => {
  it("Dockerfile defines multi-stage node:20-alpine build", () => {
    const df = readFileSync(resolve(ROOT, "Dockerfile"), "utf8");
    expect(df).toContain("FROM node:20-alpine");
    expect(df).toContain("corepack enable");
    expect(df).toContain("EXPOSE 3000");
    expect(df).toContain('CMD ["node", "dist/src/server.js"]');
    expect(df).toContain("pnpm install --frozen-lockfile");
    expect(df).not.toContain("|| pnpm install");
    expect(df).toContain("COPY --from=build /app .");
    expect(df.match(/^FROM /gm)?.length).toBeGreaterThanOrEqual(2);
  });

  it("docker-compose.yml defines cocpit and nginx services", () => {
    const compose = readFileSync(resolve(ROOT, "docker-compose.yml"), "utf8");
    expect(compose).toContain("services:");
    expect(compose).toContain("cocpit:");
    expect(compose).toContain("nginx:");
    expect(compose).toContain("nginx:1.27-alpine");
  });

  it("nginx/cocpit.conf configures reverse proxy headers", () => {
    const conf = readFileSync(resolve(ROOT, "nginx/cocpit.conf"), "utf8");
    expect(conf).toContain("proxy_pass http://cocpit:3000;");
    expect(conf).toContain("proxy_set_header Host $host;");
    expect(conf).toContain("X-Forwarded-Proto");
  });
});
