// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.euro-center.com",
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes("/chat-") &&
        !page.includes("/nps-") &&
        !page.includes("/staff-form") &&
        !page.includes("/holidays") &&
        !page.includes("/new-claim-form"),
    }),
  ],
  build: {
    inlineStylesheets: "auto",
  },
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
});
