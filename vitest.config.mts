import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// lib/ is pure TypeScript, so tests run in plain Node with no browser emulation.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
