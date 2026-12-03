import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  platform: "node",
  target: "node20",
  loader: {
    ".tpl": "text",
  },
  external: ["@cocpit/config", "@cocpit/core", "@cocpit/types"],
});
