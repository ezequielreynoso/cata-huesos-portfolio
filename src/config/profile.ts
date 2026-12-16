import type { ImageMetadata } from 'astro';
import autorretrato from '../assets/about/autorretrato.jpg';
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
    src: autorretrato,
    alt: {
      es: 'Autorretrato de Cata Huesos.',
      en: 'Cata Huesos self-portrait.',
    },
    provisional: false,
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
  software: [
  { es: 'Adobe Photoshop', en: 'Adobe Photoshop' },
  { es: 'Adobe After Effects', en: 'Adobe After Effects' },
  { es: 'Toon Boom Harmony', en: 'Toon Boom Harmony' },
  { es: 'Clip Studio Paint', en: 'Clip Studio Paint' },
  ],
  education: [
  {
    es: 'Licenciatura en Artes Audiovisuales (2024 — UNLP)',
    en: 'Bachelor’s Degree in Audiovisual Arts (2024 — UNLP)',
  },
  {
    es: 'Tecnicatura en Realización de Cine Animado (2024 — IDAC)',
    en: 'Associate Degree in Animated Filmmaking (2024 — IDAC)',
  },
  {
    es: 'Bachiller en Artes Visuales (2015 — UNLP)',
    en: 'High School Diploma in Visual Arts (2015 — UNLP)',
  },
],
};
