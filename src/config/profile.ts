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
      introduction: '¡Hola! Soy Cata Huesos, una ilustradora y animadora 2D oriunda de Berisso, Buenos Aires, Argentina.',
      experience: 'Soy Licenciada en Artes Audiovisuales y Realizadora de Cine Animado. \n Trabajo como animadora freelance hace más de 4 años en todo tipo de proyectos, yendo desde videoclips a publicidades. \n En los últimos años, me adentré en el increíble mundo de la ilustración, con el cual estoy obsesionada y quiero seguir recorriendo. \nComo crecí viendo dibujos animados, busco dar vida a historias y personajes tanto animando como ilustrando. Me divierte crear personajes excéntricos y coloridos, explorando estilos artísticos que se adapten a la necesidad de cada proyecto, potenciando la narrativa visual del mismo. \n Cuando no estoy dibujando, estoy leyendo historietas, escuchando bandas indies o viendo pelis con mi gata, Hachi.',
      invitation: '¡Trabajemos juntxs!',
    },
    en: {
      introduction: "Hi! I'm Cata Huesos, a 2D animator and illustrator from Berisso, Buenos Aires, Argentina.",
      experience: "I hold a Bachelor's degree in Audiovisual Arts and a degree in Animated Filmmaking. \n I've been working as a freelance animator for over four years on all kinds of projects, ranging from music videos to commercials. \n Over the past few years, I've ventured into the wonderful world of illustration, which I've become obsessed with and can't wait to keep exploring. \n Having grown up watching cartoons, I love bringing stories and characters to life through both animation and illustration. I enjoy creating quirky, colorful characters and exploring different artistic styles to suit each project's needs and enhance its visual storytelling. \n When I'm not drawing, you'll find me reading comics, listening to indie bands, or watching movies with my cat, Hachi.",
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
