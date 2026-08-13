import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const postsDirectory = process.env.CONTENT_POSTS_DIR ?? './src/content/posts';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: postsDirectory }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    publishedAt: z.coerce.date().optional(),
    published: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    category: z.string().nullable().optional(),
    image: z.string().optional(),
    lang: z.string().optional(),
  }),
});

export const collections = { posts };
