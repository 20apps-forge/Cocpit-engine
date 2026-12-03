import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/adapters/node.ts", "src/adapters/cloudflare.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  external: ["hono", "@hono/node-server", "cheerio", "@cocpit/config", "@cocpit/types"],
});
