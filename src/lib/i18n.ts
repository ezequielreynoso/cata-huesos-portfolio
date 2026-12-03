import { getRelativeLocaleUrl } from 'astro:i18n';

export type Locale = 'es' | 'en';
export type Page = 'home' | 'project' | 'animation' | 'about' | 'contact';

const paths = {
  es: { home: '', project: 'proyecto', animation: 'animacion', about: 'sobre-mi', contact: 'contacto' },
  en: { home: '', project: 'project', animation: 'animation', about: 'about', contact: 'contact' },
} satisfies Record<Locale, Record<Page, string>>;

export function pageUrl(locale: Locale, page: Page, slug?: string) {
  const path = paths[locale][page];
  return getRelativeLocaleUrl(locale, slug ? `${path}/${slug}` : path);
}

export const languageNames = { es: 'Español', en: 'English' };
export const locales = ['es', 'en'] as const;

export const copy = {
  es: {
    skip: 'Saltar al contenido',
    navigation: 'Navegación principal',
    language: 'Idioma',
    home: 'Obra',
    animation: 'Animación',
    about: 'Sobre mí',
    contact: 'Contacto',
    discipline: 'Ilustración y animación',
    selected: 'Obra seleccionada',
    introduction: 'Ilustraciones, pequeñas historias en movimiento y experimentos visuales.',
    homeDescription: 'Portfolio de ilustración y animación de Cata Huesos. Explora la galería y sus proyectos.',
    all: 'Todas',
    categories: 'Categorías de proyectos',
    categoryLabel: { illustration: 'Ilustración', animation: 'Animación', experiments: 'Experimental' },
    provisionalGallery: 'Arte provisional',
    provisionalProject: 'Proyecto ficticio · Arte provisional',
    filtersPending: 'Filtros próximamente',
    reelLabel: 'En movimiento',
    reelTitle: 'Demo reel',
    reelCopy: 'Una selección de piezas de animación, en preparación.',
    reelStatus: 'Próximamente',
    reelLink: 'Ver animación',
    invitation: '¿Hacemos algo juntas?',
    contactLink: 'Hablemos',
    socialPending: 'Redes sociales próximamente',
    backToWork: 'Volver a la galería',
    year: 'Año',
    tools: 'Herramientas',
    gallery: 'Galería del proyecto',
    aboutDescription: 'Espacio dedicado a Cata Huesos, ilustradora y animadora.',
    aboutPending: 'La presentación de Cata se incorporará próximamente. Mientras tanto, puedes explorar la galería del portfolio.',
    animationDescription: 'Exploraciones de animación y espacio para el futuro demo reel de Cata Huesos.',
    contactDescription: 'Espacio de contacto para encargos y colaboraciones de ilustración y animación.',
    contactPending: 'Los datos de contacto se incorporarán próximamente.',
  },
  en: {
    skip: 'Skip to content',
    navigation: 'Main navigation',
    language: 'Language',
    home: 'Work',
    animation: 'Animation',
    about: 'About',
    contact: 'Contact',
    discipline: 'Illustration and animation',
    selected: 'Selected work',
    introduction: 'Illustrations, little stories in motion, and visual experiments.',
    homeDescription: 'Illustration and animation portfolio by Cata Huesos. Explore the gallery and its projects.',
    all: 'All',
    categories: 'Project categories',
    categoryLabel: { illustration: 'Illustration', animation: 'Animation', experiments: 'Experimental' },
    provisionalGallery: 'Placeholder artwork',
    provisionalProject: 'Fictional project · Placeholder artwork',
    filtersPending: 'Filters coming soon',
    reelLabel: 'In motion',
    reelTitle: 'Demo reel',
    reelCopy: 'A selection of animation work, currently in progress.',
    reelStatus: 'Coming soon',
    reelLink: 'Explore animation',
    invitation: 'Shall we make something together?',
    contactLink: 'Let’s talk',
    socialPending: 'Social links coming soon',
    backToWork: 'Back to work',
    year: 'Year',
    tools: 'Tools',
    gallery: 'Project gallery',
    aboutDescription: 'A space for Cata Huesos, illustrator and animator.',
    aboutPending: 'Cata’s introduction will be added here soon. In the meantime, explore the portfolio gallery.',
    animationDescription: 'Animation explorations and a space for Cata Huesos’s upcoming demo reel.',
    contactDescription: 'Contact page for illustration and animation commissions and collaborations.',
    contactPending: 'Contact details will be added here soon.',
  },
} as const;
