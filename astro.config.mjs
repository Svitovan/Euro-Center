// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import {
  locales,
  localizedRoute,
  languageAlternates,
} from "./src/i18n/routes.ts";

const site = "https://www.euro-center.com";

// https://astro.build/config
export default defineConfig({
  site,
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: [...locales],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes("/chat-") &&
        !page.includes("/nps-") &&
        !page.includes("/staff-form") &&
        !page.includes("/holidays") &&
        !page.includes("/new-claim-form"),
      serialize(item) {
        const route = localizedRoute(new URL(item.url).pathname);
        if (route) item.links = languageAlternates(route.page, site);
        return item;
      },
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
