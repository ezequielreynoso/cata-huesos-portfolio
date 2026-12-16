
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { getVimeoVideo } from './lib/vimeo';

const localized = z.object({
  es: z.string().min(1),
  en: z.string().min(1)
});

const projectSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const projects = defineCollection({
  loader: glob({
    base: './src/content/projects',
    pattern: '**/*.json'
  }),

  schema: ({ image }) => {

    const projectImage = z.object({
      src: image(),
      alt: localized,
      caption: localized.optional(),
      maxWidth: z.number().int().positive().optional(),
      span: z.enum(['half', 'full']).optional(),
    });

    const localVideo = z.object({
      src: z.string().regex(/^\/(?!\/)[^?#]+\.mp4$/i),
      captions: localized.optional(),
      transcript: localized.optional(),
      poster: z.string().optional(),
      maxWidth: z.number().int().positive().optional(),
    });

    const vimeoVideo = z.object({
      url: z.string().refine(
        (url) => getVimeoVideo(url) !== null,
        'Use a supported Vimeo video URL'
      ),
      width: z.number().int().positive().default(16),
      height: z.number().int().positive().default(9),
      maxWidth: z.number().int().positive().optional(),
    });

    const video = z.union([vimeoVideo, localVideo]);

    const processSection = z.object({
      title: localized.optional(),
      description: localized.optional(),
      images: z.array(projectImage).optional(),
      video: video.optional(),
    }).refine(
      ({ description, images, video }) =>
        Boolean(description || images?.length || video),
      'Add a description, images or a video'
    );

    return z.object({
      slug: projectSlug,
      seo: z.object({
        title: localized.optional(),
        description: localized.optional(),
        image: projectImage.optional(),
        noindex: z.boolean().optional(),
      }).optional(),
      title: localized,
      description: localized,

      category: z.enum([
        'illustration',
        'animation',
        'experiments'
      ]),

      year: z.number().int(),

      cover: projectImage,
      homeCover: projectImage.optional(),
      heroImage: projectImage.optional(),
      gallery: z.array(projectImage).optional(),

      layout: z.enum([
        'single',
        'gallery',
        'video'
      ]).optional(),

      video: video.optional(),

      previewDescription: localized.optional(),
      previewVideo: z.string()
        .regex(/^\/(?!\/)[^?#\\]+\.(?:mp4|webm)$/i)
        .optional(),

      tools: z.array(z.string().min(1)).optional(),

      client: z.string().trim().min(1).optional(),
      role: localized.optional(),
      studio: z.string().trim().min(1).optional(),

      credits: z.array(
        z.object({
          role: localized,
          name: z.string().trim().min(1),
        })
      ).optional(),

      process: z.array(processSection).optional(),

      featured: z.boolean().default(false),

      featuredVariant: z.enum([
        'narrow',
        'wide'
      ]).optional(),

      placeholder: z.boolean().default(false),

      order: z.number().int().nonnegative(),
    });
  },
});

export const collections = { projects };

