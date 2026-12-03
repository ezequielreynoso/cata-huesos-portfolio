import type { ImageMetadata } from 'astro';
import workspaceIllustration from '../assets/about/espacio-de-trabajo.webp';
import type { Locale } from '../lib/i18n';

type LocalizedText = Record<Locale, string>;

interface ProfileImage {
  src: ImageMetadata;
  alt: LocalizedText;
}

interface Affiliation {
  name: LocalizedText;
  logo?: ImageMetadata;
}

interface ArtistProfile {
  portrait: ProfileImage & { provisional: boolean };
  biography: Record<Locale, { introduction: string; experience: string; invitation: string }>;
  specialties: LocalizedText[];
  brands: Affiliation[];
  studios: Affiliation[];
  software?: LocalizedText[];
  education?: LocalizedText[];
  awards?: LocalizedText[];
  cv?: Partial<Record<Locale, string>>;
  contactIllustration?: ProfileImage;
}

export const profile: ArtistProfile = {
  portrait: {
    src: workspaceIllustration,
    alt: {
      es: 'Ilustración de un espacio de trabajo con lápiz, tijeras y recortes de papel.',
      en: 'Illustration of a workspace with a pencil, scissors, and paper cutouts.',
    },
    provisional: true,
  },
  biography: {
    es: {
      introduction: 'Soy Cata, una ilustradora y animadora 2D de Argentina.',
      experience: 'Con 3 años de experiencia en la industria de la animación, trabajé en varios proyectos para marcas como Popmart y Radio Disney, y colaboré con estudios como BITT Animation y Drasik Studio.',
      invitation: '¡Trabajemos juntxs!',
    },
    en: {
      introduction: "Hi everyone! I'm Cata, an illustrator and 2D animator from Argentina.",
      experience: 'With 3 years of experience in the animation industry, I have worked on various projects for brands like Popmart and Radio Disney, and have collaborated with studios like BITT Animation and Drasik Studio.',
      invitation: "Let's work together!",
    },
  },
  specialties: [
    { es: 'Ilustración', en: 'Illustration' },
    { es: 'Animación 2D', en: '2D Animation' },
  ],
  brands: [
    { name: { es: 'Popmart', en: 'Popmart' } },
    { name: { es: 'Radio Disney', en: 'Radio Disney' } },
  ],
  studios: [
    { name: { es: 'BITT Animation', en: 'BITT Animation' } },
    { name: { es: 'Drasik Studio', en: 'Drasik Studio' } },
  ],
};
