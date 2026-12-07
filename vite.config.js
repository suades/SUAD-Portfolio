import { defineConfig } from "vite";
import { resolve } from "node:path";

// Two static pages; classic scripts in public/js are copied as-is, ES modules in src/ are bundled.
export default defineConfig({
  build: {
    outDir: "dist",
    rollupOptions: { input: { index: resolve(import.meta.dirname, "index.html"), project: resolve(import.meta.dirname, "project.html") } },
  },
  server: { proxy: { "/api/view": { target: "http://127.0.0.1:8899", changeOrigin: true } } },
  preview: { proxy: { "/api/view": { target: "http://127.0.0.1:8899", changeOrigin: true } } },
});
