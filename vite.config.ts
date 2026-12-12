import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { devManifest, previewNotFound, vercelApi } from "./scripts/vite-api.ts";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), vercelApi(), devManifest(), previewNotFound()],
  resolve: {
    alias: { "@/": `${import.meta.dirname}/src/` },
  },
  server: { port: 3000 },
  preview: { port: 3000 },
});
