import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    include: [
      "packages/*/src/**/*.test.{ts,tsx}",
      "examples/*/__tests__/**/*.test.{ts,tsx}",
      "examples/*/src/**/*.test.{ts,tsx}",
      "apps/*/tests/**/*.test.{ts,tsx}",
      "src/**/*.test.{ts,tsx}",
      "__tests__/**/*.test.{ts,tsx}",
      "tests/**/*.test.{ts,tsx}",
    ],
    environment: "node",
    coverage: {
      reporter: ["text", "html"],
      exclude: ["**/dist/**"],
    },
  },
});
