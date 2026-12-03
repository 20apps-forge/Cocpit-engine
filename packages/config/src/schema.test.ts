import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CocpitConfig } from "@cocpit/types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defineConfig } from "./define";
import { applyEnvOverrides } from "./env";
import { loadConfigOrNull } from "./loader";
import { CocpitConfigSchema, parseConfig } from "./schema";

const validConfig = {
  mainDomain: "https://vib.tools",
  routes: [
    { path: "/tools/grouper", target: "https://grouper.vib.tools" },
    { path: "/tools/html", target: "https://html.vibid.my", label: "HTML Tool" },
  ],
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("CocpitConfigSchema", () => {
  it("accepts a valid config with 2 routes", () => {
    const result = CocpitConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it("rejects mainDomain that is not a URL", () => {
    const result = CocpitConfigSchema.safeParse({ ...validConfig, mainDomain: "vib.tools" });
    expect(result.success).toBe(false);
  });

  it("rejects route path that does not start with /", () => {
    const result = CocpitConfigSchema.safeParse({
      ...validConfig,
      routes: [{ path: "tools/grouper", target: "https://grouper.vib.tools" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects route target that is not a URL", () => {
    const result = CocpitConfigSchema.safeParse({
      ...validConfig,
      routes: [{ path: "/tools/grouper", target: "grouper.vib.tools" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty routes array", () => {
    const result = CocpitConfigSchema.safeParse({ ...validConfig, routes: [] });
    expect(result.success).toBe(false);
  });
});

describe("parseConfig", () => {
  it("returns a typed object on success", () => {
    const parsed = parseConfig(validConfig);
    expect(parsed.mainDomain).toBe("https://vib.tools");
    expect(parsed.routes).toHaveLength(2);
    expect(parsed.routes[0]?.path).toBe("/tools/grouper");
  });
});

describe("applyEnvOverrides", () => {
  it("merges COCPIT_MAIN_DOMAIN correctly", () => {
    vi.stubEnv("COCPIT_MAIN_DOMAIN", "https://override.example.com");
    const merged = applyEnvOverrides(validConfig) as typeof validConfig;
    expect(merged.mainDomain).toBe("https://override.example.com");
    expect(merged.routes).toEqual(validConfig.routes);
  });

  it("merges COCPIT_SDK_ENDPOINT into sdk.endpoint", () => {
    vi.stubEnv("COCPIT_SDK_ENDPOINT", "/api/cocpit/collect");
    const merged = applyEnvOverrides({
      ...validConfig,
      sdk: { endpoint: "/old" },
    }) as { sdk: { endpoint: string } };
    expect(merged.sdk.endpoint).toBe("/api/cocpit/collect");
  });

  it("returns input untouched if no env vars set", () => {
    vi.stubEnv("COCPIT_MAIN_DOMAIN", "");
    vi.stubEnv("COCPIT_SDK_ENDPOINT", "");
    vi.stubEnv("COCPIT_ROUTES", "");
    const input = { ...validConfig };
    expect(applyEnvOverrides(input)).toBe(input);
  });
});

describe("loadConfigOrNull", () => {
  it("returns null when no config file exists", () => {
    const dir = mkdtempSync(join(tmpdir(), "cocpit-empty-"));
    try {
      expect(loadConfigOrNull(dir)).toBeNull();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads a valid cocpit.config.json from a temp dir", () => {
    const dir = mkdtempSync(join(tmpdir(), "cocpit-cfg-"));
    try {
      writeFileSync(join(dir, "cocpit.config.json"), JSON.stringify(validConfig));
      const loaded = loadConfigOrNull(dir);
      expect(loaded).not.toBeNull();
      expect(loaded?.mainDomain).toBe("https://vib.tools");
      expect(loaded?.routes).toHaveLength(2);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("defineConfig", () => {
  it("matches the runtime config type for explicit undefined optional values", () => {
    const defined: CocpitConfig = defineConfig({
      ...validConfig,
      routes: [
        {
          path: "/a",
          target: "https://a.example",
          stripPrefix: undefined,
          cookies: { mode: undefined },
        },
      ],
      sdk: { endpoint: "/collect", autoTrack: { click: undefined } },
    });
    const parsed: CocpitConfig = parseConfig(defined);
    expect(parsed.routes[0]?.stripPrefix).toBeUndefined();
    expect(parsed.routes[0]?.cookies?.mode).toBeUndefined();
    expect(parsed.sdk?.autoTrack?.click).toBeUndefined();
  });

  it("preserves the object reference (identity check)", () => {
    const input = { ...validConfig };
    expect(defineConfig(input)).toBe(input);
  });
});
