import type { ImageMetadata } from 'astro';
import autorretrato from '../assets/about/autorretrato.jpg';
import type { Locale } from '../lib/i18n';

import peachRiot from '../assets/about/logos/peach-riot.png';
import radioDisney from '../assets/about/logos/radio-disney.png';
import bittAnimation from '../assets/about/logos/bitt-animation.png';
import drasikStudio from '../assets/about/logos/drasik-studio.png';
import bellolandia from '../assets/about/logos/bellolandia.png';
import bizarrap from '../assets/about/logos/bzrp.png';
import chowJuan from '../assets/about/logos/chow-juan.png';
import elektroAndes from '../assets/about/logos/elektro-andes.png';
import emilia from '../assets/about/logos/emilia.png';
import estrella from '../assets/about/logos/estrella-damm.png';
import flamboyantParadise from '../assets/about/logos/flamboyant-paradise.png';
import notCo from '../assets/about/logos/notco.png';
import raregotchi from '../assets/about/logos/raregotchi.png';
import rubinEditorial from '../assets/about/logos/rubin-editorial.png';
import takenchi from '../assets/about/logos/takenchi.png';
import toyota from '../assets/about/logos/toyota.png';
import z from '../assets/about/logos/z.png';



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
  {
    name: { es: 'Peach Riot', en: 'Peach Riot' },
    logo: peachRiot,
  },
  {
    name: { es: 'Radio Disney', en: 'Radio Disney' },
    logo: radioDisney,
  },
  {
    name: { es: 'Bellolandia', en: 'Bellolandia' },
    logo: bellolandia,
  },
  {
    name: { es: 'Bizarrap', en: 'Bizarrap' },
    logo: bizarrap,
  },
  {
    name: { es: 'Chow Juan', en: 'Chow Juan' },
    logo: chowJuan,
  },
  {
    name: { es: 'Elektro Andes', en: 'Elektro Andes' },
    logo: elektroAndes,
  },
  {
    name: { es: 'Emilia', en: 'Emilia' },
    logo: emilia,
  },
  {
    name: { es: 'Estrella Damm', en: 'Estrella Damm' },
    logo: estrella,
  },
  {
    name: { es: 'NotCo', en: 'NotCo' },
    logo: notCo,
  },
  {
    name: { es: 'Raregotchi', en: 'Raregotchi' },
    logo: raregotchi,
  },
  {
    name: { es: 'Rubin Editorial', en: 'Rubin Editorial' },
    logo: rubinEditorial,
  },
  {
    name: { es: 'Takenchi', en: 'Takenchi' },
    logo: takenchi,
  },
  {
    name: { es: 'Toyota', en: 'Toyota' },
    logo: toyota,
  },
  {
    name: { es: 'Z', en: 'Z' },
    logo: z,
  },
  ],
  studios: [
    {
      name: { es: 'BITT Animation', en: 'BITT Animation' },
      logo: bittAnimation,
    },
    {
      name: { es: 'Drasik Studio', en: 'Drasik Studio' },
      logo: drasikStudio,
    },
    {
      name: { es: 'Flamboyant Paradise', en: 'Flamboyant Paradise' },
      logo: flamboyantParadise,
    },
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
awards: [
  {
    es: 'ANIMA LATINA - VIII Festival de Cine de Animación Latinoamericano Premio a Mejor Cortometraje de Escuela Argentina, a "Con todo este Pánico, Atte." (2025)',
    en: 'ANIMA LATINA – 8th Latin American Animated Film Festival: Award for Best Argentine Student Short Film, presented to "Con todo este Pánico, Atte." (2025)',
  },
  /*{
    es: 'Nombre del reconocimiento (2024)',
    en: 'Recognition name (2024)',
  },*/
],
};
