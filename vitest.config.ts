import { defineConfig } from "vitest/config";

export default defineConfig({
  // tsconfig keeps JSX as is for Next, so Vitest has to compile it itself.
  esbuild: { jsx: "automatic" },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
