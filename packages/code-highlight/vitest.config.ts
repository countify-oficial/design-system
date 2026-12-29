import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { environment: "jsdom", testTimeout: 60000, include: ["test/**/*.test.{ts,tsx}"], setupFiles: ["@countify-oficial/test-utils/setup"] },
});
