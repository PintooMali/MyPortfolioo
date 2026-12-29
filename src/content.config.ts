import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      order: z.number(),
      featured: z.boolean().default(false),
      image: image(),
      imageAlt: z.string(),
      /** Fraction of the screenshot's height to hide at the top (browser chrome). */
      trimTop: z.number().min(0).max(0.5).default(0),
      tags: z.array(z.string()),
      /** Shown in place of a live link, e.g. "Not Deployed". */
      status: z.string().optional(),
      links: z.array(
        z.object({
          label: z.string(),
          href: z.string(),
          kind: z.enum(["source", "live", "contact"]),
        }),
      ),
    }),
});

export const collections = { projects };
