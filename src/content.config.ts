import { glob } from "astro/loaders";
import { defineCollection, z } from "astro:content";

const news = defineCollection({
    loader: glob({
        pattern: "**/*.md",
        base: new URL("./content/news", import.meta.url),
    }),
    schema: z.object({
        title: z.string(),
        pubDate: z.coerce.date(),
        description: z.string(),
        image: z.string(),
        imageAlt: z.string(),
    }),
});

export const collections = { news };
