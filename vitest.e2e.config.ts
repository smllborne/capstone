import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["server/**/*.e2e.test.ts"],
    environment: "node",
  },
});
