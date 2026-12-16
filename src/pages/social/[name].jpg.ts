import type { ImageMetadata } from 'astro';
import sharp from 'sharp';
import { getProjects } from '../../lib/projects';

export async function getStaticPaths() {
  const projects = await getProjects();
  return [
    { params: { name: 'portfolio' }, props: {} },
    ...projects.map(({ data }) => ({
      params: { name: 'work-' + data.slug },
      props: { source: (data.seo?.image ?? data.cover).src },
    })),
  ];
}

export async function GET({ props }: { props: { source?: ImageMetadata } }) {
  const { source } = props;
  const path = !source ? 'public/logo.png' : 'fsPath' in source && source.fsPath;
  if (typeof path !== 'string') throw new Error('Social cards require a local image.');
  const artwork = await sharp(path).rotate()
    .resize(1136, 566, { fit: 'inside', withoutEnlargement: true })
    .png().toBuffer();
  const jpeg = await sharp({
    create: { width: 1200, height: 630, channels: 3, background: '#f8f3e9' },
  }).composite([{ input: artwork }]).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg' } });
}
