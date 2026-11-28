import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "convex", include: ["convex/**/*.test.ts"], environment: "edge-runtime", server: { deps: { inline: ["convex-test"] } } },
      },
      { extends: true, test: { name: "lib", include: ["lib/**/*.test.ts"], environment: "node" } },
    ],
  },
});
