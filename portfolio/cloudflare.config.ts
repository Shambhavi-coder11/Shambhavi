import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "shambhavi-portfolio",
    compatibilityDate: "2026-10-01",
    domains: ["shambhavi.phishinguard.in"],
    assets: {
      htmlHandling: "auto-trailing-slash",
    },
  },
});
