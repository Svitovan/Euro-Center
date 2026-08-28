import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

const news = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: new URL("./content/news", import.meta.url),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      pubDate: z.coerce.date(),
      description: z.string(),
      image: image(),
      imageAlt: z.string(),
    }),
});

export const collections = { news };
