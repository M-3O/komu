import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  envDir: false,
  test: {
    include: ["src/**/*.integration.test.ts"],
    // Each dedicated suite owns its target selection and preflight checks.
    exclude: [
      "src/lib/tiktok/database.postgres.integration.test.ts",
      "src/lib/challenges/grant-completion.integration.test.ts",
    ],
    setupFiles: ["src/test/integration-setup.ts"],
    environment: "node",
    fileParallelism: false,
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "server-only": fileURLToPath(new URL("./src/test/server-only-stub.ts", import.meta.url)),
    },
  },
});
