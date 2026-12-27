import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/generated-posts' }),
  schema: z.object({
    title: z.string(),
    english: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    order: z.number(),
    part: z.number().int().positive().optional(),
    series: z.string().trim().min(1).optional(),
  }),
});

export const collections = { posts };
