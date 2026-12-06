import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

function copyCvPdfPlugin() {
  return {
    name: "copy-cv-pdf",
    writeBundle(options) {
      const outDir = options.dir || resolve(process.cwd(), "dist");
      const src = resolve(process.cwd(), "assets", "Shambhavi_CV.pdf");
      const destDir = resolve(outDir, "assets");
      const dest = resolve(destDir, "Shambhavi_CV.pdf");
      if (existsSync(src)) {
        mkdirSync(destDir, { recursive: true });
        copyFileSync(src, dest);
      }
    },
  };
}

export default defineConfig({
  plugins: [cloudflare(), copyCvPdfPlugin()],
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
