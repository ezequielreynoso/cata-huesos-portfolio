import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { validateContent } from './lib/validate-content';
import { projectSchema } from './lib/project-schema';

// Validate the raw files before Astro can merge duplicate IDs or reuse cached entries.
validateContent();

const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: '**/*.json',
    generateId: ({ entry }) => entry,
  }),
  schema: ({ image }) => projectSchema(image()),
});

export const collections = { projects };
