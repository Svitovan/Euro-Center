// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.euro-center.com",
  integrations: [sitemap()],
  build: {
    inlineStylesheets: "always",
  },
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
});

