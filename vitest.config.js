import { defineConfig } from "vitest/config";

// *.dom.test.js run in jsdom; every other test runs in node.
export default defineConfig({
  test: {
    projects: [
      { test: { name: "node", environment: "node", include: ["tests/**/*.test.js"], exclude: ["tests/**/*.dom.test.js"] } },
      { test: { name: "dom", environment: "jsdom", include: ["tests/**/*.dom.test.js"] } },
    ],
  },
});
