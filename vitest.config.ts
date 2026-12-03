import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "packages/*/src/**/*.test.ts",
      "examples/*/__tests__/**/*.test.ts",
      "examples/*/src/**/*.test.ts",
      "apps/*/tests/**/*.test.ts",
    ],
    environment: "node",
    coverage: {
      reporter: ["text", "html"],
      exclude: ["**/dist/**"],
    },
  },
});
