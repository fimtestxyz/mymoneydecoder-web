import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Vitest config — mirrors the `@/*` path alias from tsconfig.json so
 * component tests can import components the same way the app does.
 * Previously there was no config file and every test used relative
 * imports; the homepage section test is the first to render a
 * component that imports via `@/`.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
