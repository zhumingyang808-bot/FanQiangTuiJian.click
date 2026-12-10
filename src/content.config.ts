import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    category: z.enum(['core', 'reviews', 'plans', 'knowledge', 'clients', 'troubleshooting']),
    categoryLabel: z.string(),
    permalink: z.string(),
    cover: z.string(),
    coverAlt: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    quickAnswer: z.string(),
    brandId: z.string().optional(),
    status: z.enum(['ready', 'pending', 'draft']).default('ready'),
    targetMinChars: z.number(),
    faqs: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
    relatedLinks: z
      .array(
        z.object({
          label: z.string(),
          href: z.string(),
        })
      )
      .default([]),
  }),
});

export const collections = { articles };
