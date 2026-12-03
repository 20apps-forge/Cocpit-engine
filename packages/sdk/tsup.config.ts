import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: { "cocpit-sdk.esm": "src/index.ts", "cocpit-sdk.cjs": "src/index.ts" },
    format: ["esm", "cjs"],
    dts: { entry: "src/index.ts" },
    clean: true,
    sourcemap: true,
    external: ["@cocpit/types"],
  },
  {
    entry: { "cocpit-sdk.iife": "src/auto.ts" },
    format: ["iife"],
    globalName: "Cocpit",
    sourcemap: true,
    external: ["@cocpit/types"],
  },
]);
