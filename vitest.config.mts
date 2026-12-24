import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "server-only": fileURLToPath(new URL("./vitest.server-only.ts", import.meta.url)), "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { environment: "jsdom", setupFiles: ["./vitest.setup.ts"], globals: true,
    coverage: { include: ["src/**/*.{ts,tsx}"], exclude: ["src/app/**/{page,layout}.tsx", "src/**/*.test.*"] } },
});
