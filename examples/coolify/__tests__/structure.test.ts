import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

describe("coolify structure", () => {
  it("coolify.yml sets keep_paths_as_is and docker-compose metadata", () => {
    const yml = readFileSync(resolve(ROOT, "coolify.yml"), "utf8");
    expect(yml).toContain("keep_paths_as_is: true");
    expect(yml).toContain("type: docker-compose");
    expect(yml).toContain("build_pack: dockercompose");
  });

  it("docker-compose.yml configures Traefik labels and port 3000", () => {
    const compose = readFileSync(resolve(ROOT, "docker-compose.yml"), "utf8");
    expect(compose).toContain("traefik.enable=true");
    expect(compose).toContain("traefik.http.routers.cocpit.rule");
    expect(compose).toContain("traefik.http.services.cocpit.loadbalancer.server.port=3000");
    expect(compose).toContain("expose:");
    expect(compose).toContain("'3000'");
  });

  it("README.md documents the Keep paths as-is step", () => {
    const readme = readFileSync(resolve(ROOT, "README.md"), "utf8");
    expect(readme).toContain("Keep paths as-is");
    expect(readme).toMatch(/\d+\.\s+.*Keep paths as-is/);
  });
});
