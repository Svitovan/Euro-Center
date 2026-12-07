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
      image: image().optional(),
      imageAlt: z.string().optional(),
    }),
});

const vacancies = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: new URL("./content/vacancies", import.meta.url),
  }),
  schema: z.object({
    title: z.string(),
    department: z.string(),
    office: z.string(),
    location: z.string(),
    employmentType: z.string(),
    languages: z.string(),
    shifts: z.string(),
    startDate: z.string(),
    email: z.string(),
    applicationSubject: z.string().optional(),
    statusBadge: z.string().optional(),
    order: z.number().optional(),
    datePosted: z.coerce.date().default(() => new Date()),
    validThrough: z.coerce.date().optional(),
    jobLocationAddress: z
      .object({
        streetAddress: z.string().optional(),
        addressLocality: z.string(),
        addressRegion: z.string().optional(),
        addressCountry: z.string(),
      })
      .optional(),
    highlightsTitle: z.string().optional(),
    highlights: z.array(z.string()).default([]),
  }),
});

export const collections = { news, vacancies };
