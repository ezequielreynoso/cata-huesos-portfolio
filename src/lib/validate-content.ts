import { globSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { z } from 'astro/zod';
import { formEndpoint } from '../config/contact';
import { profile } from '../config/profile';
import { showreel } from '../config/showreel';
import { contactEmail, socialProfiles } from '../config/social';
import { localized, projectSchema } from './project-schema';
import { getVimeoVideo } from './vimeo';

const text = z.string().trim().min(1);
const biography = z.object({ introduction: text, experience: text, invitation: text });
const affiliations = z.array(z.object({ name: localized }));
const profileSchema = z.object({
  biography: z.object({ es: biography, en: biography }),
  portrait: z.object({ alt: localized, provisional: z.boolean() }),
  contactIllustration: z.object({ alt: z.union([localized, z.object({ es: z.literal(''), en: z.literal('') })]) }).optional(),
  specialties: z.array(localized),
  brands: affiliations,
  studios: affiliations,
  education: z.array(localized).optional(),
  awards: z.array(localized).optional(),
  software: z.array(localized).optional(),
  cv: z.strictObject({ es: text.optional(), en: text.optional() }).optional(),
});

function localFile(root: string, path: string) {
  // Check both the written path and its destination after resolving symlinks.
  const prefix = resolve(root) + sep;
  if (!path.startsWith(prefix)) return false;
  try {
    const file = realpathSync(path);
    if (!file.startsWith(prefix)) return false;
    const stat = statSync(file);
    return stat.isFile() && stat.size > 0;
  } catch {
    return false;
  }
}

function publicResource(value: string, extension: RegExp) {
  if (!/^\/[^/]/.test(value) || /[\\%?#:\x00-\x1f]/.test(value) ||
      value.split('/').slice(1).some(part => !part || part === '.' || part === '..') ||
      !extension.test(value)) return false;
  const path = resolve('public', value.slice(1));
  if (!localFile('public', path)) return false;
  if (!/\.vtt$/i.test(path)) return true;
  const track = readFileSync(path, 'utf8');
  return /^\uFEFF?WEBVTT(?:[ \t]|\r?\n)/.test(track) &&
    /^(?:\d{2,}:)?\d{2}:\d{2}\.\d{3}\s+-->\s+(?:\d{2,}:)?\d{2}:\d{2}\.\d{3}/m.test(track);
}

export function validateContent() {
  const errors: string[] = [];
  const slugs = new Map<string, string>();
  const warn = (message: string) => console.warn(`[contenido] Aviso · ${message}`);
  const check = <T extends z.ZodType>(file: string, schema: T, input: unknown) => {
    const result = schema.safeParse(input);
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      const field = issue.path.join('.');
      if (issue.code === 'invalid_union') {
        // Keep nested field paths (e.g. process.1.video.captions.en) in diagnostics.
        const value = issue.path.reduce<unknown>((object, key) =>
          object && typeof object === 'object' ? Reflect.get(object, key) : undefined, input);
        const local = value && typeof value === 'object' && 'src' in value;
        const details = issue.errors[local ? 1 : 0] ?? [];
        for (const detail of details) {
          errors.push(`${file} · ${[...issue.path, ...detail.path].join('.')} · ${detail.message}`);
        }
        if (details.length) continue;
      }
      errors.push(`${file} · ${field} · ${issue.message}`);
    }
  };

  for (const file of globSync('src/content/projects/**/*.json').sort()) {
    let raw;
    try {
      raw = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      errors.push(`${file} · No se pudo leer el JSON`);
      continue;
    }
    const project = `${file} (${raw?.slug ?? 'sin slug'})`;
    const image = z.string().refine(value =>
      !/[\\%?#:]/.test(value) && !value.startsWith('/') && /\.(?:jpe?g|png|webp|avif|gif|svg|tiff?)$/i.test(value) &&
      localFile('src/assets/projects', resolve(dirname(file), value)),
      { error: issue => `Imagen local inexistente o fuera de src/assets/projects · ${issue.input}` });
    const data = check(project, projectSchema(image), raw);
    if (!data) continue;
    const other = slugs.get(data.slug);
    if (other) errors.push(`${project} · slug duplicado en ${other}`);
    slugs.set(data.slug, file);
    if (data.placeholder) warn(`${project} · placeholder activo, la ficha será pública`);
    if (data.layout === 'video' && !data.video) warn(`${project} · video pendiente`);

    const resource = (field: string, value: string, extension: RegExp) => {
      if (!publicResource(value, extension)) {
        errors.push(`${project} · ${field} · recurso inválido o inexistente en public · ${value}`);
      }
    };
    if (data.previewVideo) {
      resource('previewVideo', data.previewVideo, /\.(mp4|webm)$/i);
      if (!data.previewDescription) warn(`${project} · revisar previewDescription`);
    }
    const video = (field: string, item: typeof data.video) => {
      if (!item || !('src' in item)) return;
      resource(field + '.src', item.src, /\.mp4$/i);
      if (item.poster) resource(field + '.poster', item.poster, /\.(png|jpe?g|webp|avif)$/i);
      if (!item.captions) warn(`${project} · revisar ${field}.captions según el audio`);
      else for (const lang of ['es', 'en'] as const) {
        resource(`${field}.captions.${lang}`, item.captions[lang], /\.vtt$/i);
      }
    };
    video('video', data.video);
    data.process?.forEach((section, i) => video(`process[${i}].video`, section.video));
  }

  const bio = check('src/config/profile.ts', profileSchema, profile);
  if (bio?.portrait.provisional) warn('src/config/profile.ts · portrait.provisional activo');
  for (const [lang, path] of Object.entries(bio?.cv ?? {})) {
    if (!path) continue;
    const imported = path.startsWith('/src/assets/about/') && /\.pdf$/i.test(path)
      && localFile('src/assets/about', resolve(path.slice(1)));
    if (!imported && !publicResource(path, /\.pdf$/i)) {
      errors.push(`src/config/profile.ts · cv.${lang} · PDF local inválido o inexistente · ${path}`);
    }
  }
  check('src/config/social.ts', z.object({
    contactEmail: z.email().nullable(),
    socialProfiles: z.array(z.object({
      label: text,
      href: z.url({ protocol: /^https$/ }).refine(value => {
        const url = URL.parse(value);
        return !!url && !url.username && !url.password && /^https:\/\/[^/]/.test(value);
      }).nullable(),
    })),
  }), { contactEmail, socialProfiles });
  check('src/config/showreel.ts', z.object({
    url: z.string().refine(value => !!getVimeoVideo(value), 'URL de Vimeo inválida').nullable(),
    width: z.int().positive(), height: z.int().positive(),
  }), showreel);
  if (!formEndpoint && import.meta.env.PUBLIC_FORMSPREE_ENDPOINT?.trim()) {
    warn('src/config/contact.ts · PUBLIC_FORMSPREE_ENDPOINT inválido, formulario deshabilitado');
  }

  if (errors.length) throw new Error(`Contenido inválido\n${errors.join('\n')}`);
  console.log(`[contenido] ${slugs.size} proyectos y configuración verificados`);
}
