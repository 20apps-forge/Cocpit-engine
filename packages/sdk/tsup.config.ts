import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: { "cocpit-sdk": "src/index.ts" },
    format: ["esm", "cjs"],
    dts: { entry: { index: "src/index.ts" } },
    clean: true,
    sourcemap: true,
    minify: "esbuild",
    treeshake: true,
    target: "es2020",
    platform: "browser",
    external: ["@cocpit/types"],
    outExtension({ format }) {
      return { js: format === "cjs" ? ".cjs" : ".js" };
    },
  },
  {
    entry: { "cocpit-sdk.auto": "src/auto.ts" },
    format: ["esm"],
    dts: false,
    clean: false,
    sourcemap: true,
    minify: "esbuild",
    treeshake: true,
    target: "es2020",
    platform: "browser",
    external: ["@cocpit/types"],
    outExtension() {
      return { js: ".js" };
    },
  },
  {
    entry: { "cocpit-sdk": "src/auto.ts" },
    format: ["iife"],
    globalName: "Cocpit",
    dts: false,
    clean: false,
    sourcemap: true,
    minify: "esbuild",
    treeshake: true,
    target: "es2020",
    platform: "browser",
    external: ["@cocpit/types"],
    banner: { js: '"use strict";' },
    outExtension() {
      return { js: ".iife.js" };
    },
  },
]);
