import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// "demo" hamur: allt í einni HTML-skrá með gervigögnum í minni, til að skoða útlit og flæði án gagnagrunns.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === "demo" ? [viteSingleFile()] : [])],
  // Tómt hér svo Vite sæki ekki postcss-stillingar (Tailwind) úr möppunni fyrir ofan.
  css: { postcss: { plugins: [] } },
  build: {
    outDir: mode === "demo" ? "dist-demo" : "dist",
    assetsInlineLimit: mode === "demo" ? 100_000_000 : 4096,
  },
  server: { port: 5173, proxy: { "/rest": "http://127.0.0.1:8787" } },
}));
