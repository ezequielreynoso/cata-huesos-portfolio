import { getRelativeLocaleUrl } from 'astro:i18n';

export type Locale = 'es' | 'en';
export type Page = 'home' | 'work' | 'project' | 'animation' | 'about' | 'contact';

const paths = {
  es: { home: '', work: 'obras', project: 'proyecto', animation: 'animacion', about: 'sobre-mi', contact: 'contacto' },
  en: { home: '', work: 'work', project: 'project', animation: 'animation', about: 'about', contact: 'contact' },
} satisfies Record<Locale, Record<Page, string>>;

export function pageUrl(locale: Locale, page: Page, slug?: string) {
  const path = paths[locale][page];
  return getRelativeLocaleUrl(locale, slug ? `${path}/${slug}` : path);
}

export const languageNames = { es: 'Español', en: 'English' };
export const locales = ['es', 'en'] as const;

export const copy = {
  es: {
    email: 'Correo electrónico',
    backToTop: 'Volver arriba',
    allCategories: 'Todas',
    filterCategories: 'Filtrar por categoría',
    visibleProjects: 'Obras visibles',
    noProjects: 'No hay obras en esta categoría.',
    reelPlayer: 'Reproductor de Vimeo del demo reel',
    reelWatch: 'Ver en Vimeo',
    skip: 'Saltar al contenido',
    navigation: 'Navegación principal',
    language: 'Idioma',
    menu: 'Menú',
    work: 'Obras',
    allWork: 'Ver todas las obras',
    workDescription: 'Galería completa de ilustraciones, animación y experimentos visuales de Cata Huesos.',
    social: 'Redes sociales',
    contactAndSocial: 'Redes sociales y contacto',
    animation: 'Animación',
    about: 'Sobre mí',
    contact: 'Contacto',
    discipline: 'Ilustración y animación',
    selected: 'Obra seleccionada',
    homeDescription: 'Portfolio de ilustración y animación de Cata Huesos. Explora la galería y sus proyectos.',
    categoryLabel: { illustration: 'Ilustración', animation: 'Animación', experiments: 'Experimental' },
    provisionalGallery: 'Arte provisional',
    provisionalProject: 'Proyecto ficticio · Arte provisional',
    reelTitle: 'Demo reel',
    reelLink: 'Ver animación',
    invitation: '¿Hacemos algo juntxs?',
    contactLink: 'Hablemos',
    backToWork: 'Volver a la galería',
    year: 'Año',
    tools: 'Herramientas',
    gallery: 'Galería del proyecto',
    aboutDescription: 'Espacio dedicado a Cata Huesos, ilustradora y animadora.',
    aboutPending: 'La presentación de Cata se incorporará próximamente. Mientras tanto, puedes explorar la galería del portfolio.',
    animationDescription: 'Demo reel y proyectos de animación de Cata Huesos.',
    contactDescription: 'Espacio de contacto para encargos y colaboraciones de ilustración y animación.',
  },
  en: {
    email: 'Email',
    backToTop: 'Back to top',
    allCategories: 'All',
    filterCategories: 'Filter by category',
    visibleProjects: 'Visible projects',
    noProjects: 'There are no projects in this category.',
    reelPlayer: 'Demo reel Vimeo player',
    reelWatch: 'Watch on Vimeo',
    skip: 'Skip to content',
    navigation: 'Main navigation',
    language: 'Language',
    menu: 'Menu',
    work: 'Work',
    allWork: 'View all work',
    workDescription: 'Explore all illustration, animation, and visual experiments by Cata Huesos.',
    social: 'Social media',
    contactAndSocial: 'Social media and contact',
    animation: 'Animation',
    about: 'About',
    contact: 'Contact',
    discipline: 'Illustration and animation',
    selected: 'Selected work',
    homeDescription: 'Illustration and animation portfolio by Cata Huesos. Explore the gallery and its projects.',
    categoryLabel: { illustration: 'Illustration', animation: 'Animation', experiments: 'Experimental' },
    provisionalGallery: 'Placeholder artwork',
    provisionalProject: 'Fictional project · Placeholder artwork',
    reelTitle: 'Demo reel',
    reelLink: 'Explore animation',
    invitation: 'Shall we make something together?',
    contactLink: 'Let’s talk',
    backToWork: 'Back to work',
    year: 'Year',
    tools: 'Tools',
    gallery: 'Project gallery',
    aboutDescription: 'A space for Cata Huesos, illustrator and animator.',
    aboutPending: 'Cata’s introduction will be added here soon. In the meantime, explore the portfolio gallery.',
    animationDescription: 'Demo reel and animation projects by Cata Huesos.',
    contactDescription: 'Contact page for illustration and animation commissions and collaborations.',
  },
} as const;
