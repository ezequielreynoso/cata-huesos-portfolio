import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const localized = z.object({ es: z.string().min(1), en: z.string().min(1) });
const projectSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.json' }),
  schema: ({ image }) => {
    const projectImage = z.object({ src: image(), alt: localized });
    return z.object({
      slug: projectSlug,
      title: localized,
      description: localized,
      category: z.enum(['illustration', 'animation', 'experiments']),
      year: z.number().int(),
      cover: projectImage,
      gallery: z.array(projectImage).optional(),
      video: z.object({
        src: z.string().regex(/^\/(?!\/)[^?#]+\.mp4$/i),
        captions: localized,
      }).optional(),
      tools: z.array(z.string().min(1)).optional(),
      featured: z.boolean().default(false),
      featuredVariant: z.enum(['narrow', 'wide']).optional(),
      placeholder: z.boolean().default(false),
      order: z.number().int().nonnegative(),
    });
  },
});

export const collections = { projects };
