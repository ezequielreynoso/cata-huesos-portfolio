# Cata Huesos — Portfolio web

Portfolio profesional de **Cata Huesos**, ilustradora y animadora 2D de Argentina. El sitio reúne sus trabajos de ilustración y animación, su demo reel, su perfil profesional y sus canales de contacto en una experiencia visual bilingüe, adaptada a computadoras, tablets y celulares.

El objetivo del proyecto es dar protagonismo a las obras y facilitar su exploración, mediante una interfaz sencilla, una navegación intuitiva y una estructura de contenido fácil de mantener.

## Funcionalidades

- **Diseño responsive:** galerías adaptativas, navegación móvil y carruseles circulares con indicadores de posición.
- **Internacionalización:** versiones en español e inglés; el selector de idioma conserva la página o el proyecto actual.
- **Fichas de proyectos:** páginas generadas automáticamente, con ilustraciones, videos, bocetos, procesos creativos y créditos cuando están disponibles.
- **Visor de imágenes (lightbox):** navegación circular, desplazamiento táctil progresivo, precarga de imágenes contiguas, zoom de 1× a 4× mediante pinza o pasos, doble toque, botones de desplazamiento y teclado. Si falla una mejora de resolución, conserva la última imagen válida. Si fallan las alternativas disponibles, ofrece el original.
- **Contenido multimedia:** integración con Vimeo, soporte para videos MP4 locales y clips de previsualización de animaciones.
- **Gestión de contenido:** proyectos definidos en archivos JSON y validados mediante Astro Content Collections y Zod.
- **Optimización de imágenes:** versiones WebP con resoluciones adaptativas y estrategias de carga según el contexto.
- **Accesibilidad:** HTML semántico, textos alternativos bilingües, navegación mediante teclado, foco visible y respeto por la preferencia de movimiento reducido.
- **Contacto:** formulario integrado con Formspree y enlaces a redes profesionales.

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| Astro | Componentes, generación estática y rutas dinámicas |
| TypeScript | Lógica de interacción y tipado estricto |
| Tailwind CSS 4 y CSS | Sistema visual, diseño responsive y animaciones |
| Astro Content Collections y Zod | Gestión y validación del contenido |
| Vimeo | Reproducción de videos y demo reel |
| Formspree | Procesamiento del formulario de contacto |
| Git y GitHub | Control de versiones |
| Cloudflare Pages | Despliegue del sitio estático |

## Arquitectura

El sitio utiliza **Static Site Generation (SSG)**: Astro genera el HTML de las páginas durante la compilación, incluyendo las fichas de proyectos en ambos idiomas. No requiere un servidor de aplicación ni una base de datos propia.

La presentación, el contenido y la configuración se mantienen separados. Las interacciones del navegador se implementan con TypeScript y APIs web nativas, sin depender de un framework adicional de interfaz.

```text
src/
├── assets/              # Imágenes y recursos gráficos locales
├── components/          # Componentes reutilizables de interfaz
│   └── project/         # Visor, imágenes y navegación de proyectos
├── config/              # Perfil, redes, contacto y demo reel
├── content/
│   └── projects/        # Proyectos definidos en JSON
├── layouts/             # Estructura y composición de páginas
├── lib/                 # Internacionalización, proyectos y utilidades
├── pages/               # Rutas de Astro en español e inglés
├── scripts/             # Interacciones del lado del cliente
├── styles/              # Estilos globales y específicos
└── content.config.ts    # Colección y validación al sincronizar
public/                  # Logo, favicon, videos y recursos estáticos
docs/                    # Documentación de gestión de contenido
```

## Instalación y ejecución local

**Requisitos:** Git, Node.js 24 y npm. La versión de Node utilizada por el proyecto está especificada en `.node-version`.

```bash
git clone https://github.com/ezequielreynoso/cata-huesos-portfolio.git
cd cata-huesos-portfolio
npm ci
npm run dev
```

Abrir `http://localhost:4321/` o la dirección indicada por Astro en la terminal.

Para acceder desde un celular conectado a la misma red, ejecutar `npm run dev -- --host` y utilizar la dirección de red que muestra Astro.

### Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run validate:content` | Sincroniza Astro, valida la colección, las configuraciones y los archivos referenciados |
| `npm run check` | Valida contenido, tipos y diagnósticos de Astro |
| `npm audit` | Consulta avisos de dependencias en el registro de npm |
| `npm run build` | Valida contenido y genera el sitio estático en `dist/` |
| `npm run preview` | Permite probar localmente el build de producción |

## Pruebas antes de integrar

Con Node 24 y las dependencias instaladas, ejecuta estos comandos desde la raíz en Windows o Linux.

```sh
npx playwright install chromium
npm run validate:content
npm run check
npm run build
npm test
npm run audit:ci
```

En Linux sin bibliotecas de navegador usa `npx playwright install --with-deps chromium`. El comando `npm test` ejecuta las pruebas unitarias, compila una copia aislada con datos de prueba y recorre el sitio con Chromium y axe. Nunca publiques `.testing/`. Los servicios externos se interceptan. La salida de publicación sigue siendo `dist/`.

Para repetir solo una parte, usa `npm run test:unit`, `npm run test:integration`, `npm run test:e2e` o `npm run test:a11y`. Los dos últimos necesitan la salida reciente de integración. La [guía de testing](docs/testing-6.5.md) explica la matriz de navegadores, los informes, las alertas conocidas de npm y las verificaciones manuales.

## Navegación

| Sección | Español | Inglés |
| --- | --- | --- |
| Inicio | `/` | `/en/` |
| Ilustraciones | `/ilustraciones/` | `/en/illustrations/` |
| Animaciones | `/animacion/` | `/en/animation/` |
| Proyecto | `/proyecto/[slug]/` | `/en/project/[slug]/` |
| Sobre mí | `/sobre-mi/` | `/en/about/` |
| Contacto | `/contacto/` | `/en/contact/` |

### Transiciones entre páginas

El sitio conserva la navegación nativa entre documentos HTML. En navegadores compatibles, el contenido aparece con un fundido de 250 ms y asciende 8 px mientras la cabecera permanece estable. Si la portada y la imagen principal de una ilustración usan el mismo archivo, la imagen puede acompañar el cambio entre la galería y la ficha durante 350 ms.

Con movimiento reducido o sin soporte para View Transitions entre documentos, los enlaces funcionan sin animación. La [guía técnica de transiciones](docs/transiciones.md) describe los criterios de selección, los ajustes de CSS y las pruebas de navegación.

## Gestión de contenido

Para incorporar un proyecto, agregar sus recursos gráficos a `src/assets/projects/` y crear una entrada JSON en `src/content/projects/`. Cada entrada incluye un slug único, textos bilingües, portada, categoría, año y orden de visualización.

El campo opcional `layout` admite `single`, `gallery` o `video`. Se pueden añadir `gallery`, `process`, `video`, `credits`, `client`, `studio`, `role`, `tools`, `seo` y `placeholder`. Usa `homeCover` para una portada especial en Inicio y `heroImage` para la apertura de la ficha. Con `featured: true`, Inicio muestra hasta seis ilustraciones o animaciones por `order` y luego por slug. `featuredVariant` permite elegir una o dos columnas. La categoría `experiments` conserva sus fichas individuales.

Inicio e Ilustraciones pasan a carrusel por debajo de 768 y 640 px respectivamente. El marco de recorte es independiente de cada proyecto. Astro genera variantes WebP según el tamaño del archivo y su ubicación, hasta 1600 px en tarjetas, 2048 px en fichas y 4096 px en el visor. Los videos y pósteres públicos se preparan por separado. En Animaciones, `previewVideo` usa un clip breve sin audio de `public/previews/web/`. Se activa al pasar el mouse o al centrar la tarjeta táctil. La pausa persiste en la pestaña. Con movimiento reducido o ahorro de datos detectado se requiere reproducción manual.

Para los clips sin sonido, `previewDescription` describe el movimiento en español e inglés. En un MP4 local, `video.captions` enlaza las dos pistas WebVTT y `video.transcript` ofrece una descripción textual de imagen y sonido. Los tres campos son opcionales y usan objetos con claves `es` y `en`. Ver [guía de edición accesible](docs/gestion-de-contenido.md#accesibilidad-antes-de-publicar) e [informe de la fase 6.3](docs/accesibilidad-6.3.md).

La configuración centralizada permite actualizar el contenido sin modificar los componentes:

| Archivo | Contenido |
| --- | --- |
| `src/content/projects/*.json` | Obras y proyectos |
| `src/config/profile.ts` | Biografía y perfil profesional |
| `src/config/social.ts` | Redes sociales y correo de contacto |
| `src/config/contact.ts` | Endpoint del formulario |
| `src/config/showreel.ts` | URL y proporción del demo reel |
| `src/lib/gallery.ts` | Proporciones y anchos de los carruseles |
| `src/lib/i18n.ts` | Textos de interfaz y rutas por idioma |
| `src/styles/global.css` | Paleta, tipografías y estilos compartidos |

Para ejemplos y detalles de edición, consultar la [guía de gestión de contenido](docs/gestion-de-contenido.md). La colección de `src/content.config.ts` usa el [esquema compartido](src/lib/project-schema.ts) y la [validación local](src/lib/validate-content.ts). Consulta el [informe de calidad y seguridad](docs/calidad-tecnica-6.4.md) para conocer los avisos pendientes de npm y las pruebas realizadas.

## Despliegue

El proyecto está preparado para Cloudflare Pages con la siguiente configuración:

| Parámetro | Valor |
| --- | --- |
| Comando de build | `npm run build` |
| Directorio de salida | `dist` |
| Node.js | 24.22.3 según `.node-version` |

### Activar la indexación

Por defecto el sitio genera HTML con `noindex`, bloquea el rastreo en `robots.txt` y omite el sitemap. En Cloudflare Pages, configura **solo en Production** la rama `main`, `SITE_ENV=production` y `SITE_URL` con el origen HTTPS definitivo, sin rutas ni parámetros. En Preview usa `SITE_ENV=preview` y deja `SITE_URL` vacío. Las ramas de vista previa no deben heredar un dominio de producción. Reconstruye después de cambiar variables. Antes de publicar, revisa la interacción de `robots.txt` con `noindex` y las cabeceras pendientes en el [informe 6.4](docs/calidad-tecnica-6.4.md#10-riesgos-residuales-y-tareas-pendientes).

Cada proyecto recibe automáticamente metadatos bilingües y una imagen social. Consulta la [configuración, validaciones y lista de publicación](docs/seo-6.2.md) antes de habilitar la indexación y la [guía editorial](docs/gestion-de-contenido.md#metadatos-opcionales-de-una-obra) para personalizar una ficha.

El formulario utiliza un endpoint público de Formspree. Puede sustituirse mediante la variable de entorno opcional `PUBLIC_FORMSPREE_ENDPOINT`. Al omitirla se usa el endpoint del repositorio. Al dejarla vacía se desactiva el envío. Usa respuestas interceptadas en las pruebas y mantén las credenciales fuera de las variables públicas.

## Autoría

- **Desarrollo web:** [Ezequiel Reynoso](https://github.com/ezequielreynoso).
- **Ilustración, animación e identidad artística:** Cata Huesos.

Las obras, videos e identidad visual corresponden a sus respectivos titulares. La disponibilidad pública del repositorio no implica autorización para reutilizar el material artístico.
