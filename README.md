# Cata Huesos — Creative Portfolio

Portfolio estático bilingüe de ilustración y animación. El sitio usa Astro, TypeScript estricto y Tailwind CSS. Los seis proyectos y sus ilustraciones son ejemplos ficticios generados para este prototipo.

## Desarrollo local

Usa Node.js 24 y npm. La versión usada en esta fase está en `.node-version`.

```sh
npm ci
npm run dev
```

Astro muestra la dirección local al iniciar. Usa `npm run dev -- --host 0.0.0.0` si el entorno de desarrollo necesita acceder al puerto desde fuera del contenedor.

```sh
npm run check    # Diagnóstico de Astro y TypeScript
npm run build    # Genera el sitio estático en dist/
npm run preview  # Sirve el build de producción en local
```

En un sandbox sin escritura en el directorio personal, usa `npm ci --cache /tmp/cata-npm-cache` y ejecuta los comandos de Astro con `ASTRO_TELEMETRY_DISABLED=1`.

## Rutas

| Página | Español | Inglés |
| --- | --- | --- |
| Selección destacada | `/` | `/en/` |
| Ilustraciones | `/ilustraciones/` | `/en/illustrations/` |
| Proyecto | `/proyecto/[slug]/` | `/en/project/[slug]/` |
| Animación | `/animacion/` | `/en/animation/` |
| Sobre mí | `/sobre-mi/` | `/en/about/` |
| Contacto | `/contacto/` | `/en/contact/` |

Cada ficha comparte un slug entre idiomas. El selector cambia la ruta de la página actual y conserva el proyecto. Las rutas anteriores `/obras/` y `/en/work/` redirigen a las nuevas. Cloudflare Pages usa las reglas permanentes de `public/_redirects` y Astro genera una alternativa HTML para otros servidores estáticos.

## Editar proyectos

Consulta la [guía de gestión de contenido](docs/gestion-de-contenido.md) para ver ejemplos completos y el procedimiento para editar Sobre mí y Contacto.

1. Añade las imágenes locales a `src/assets/projects/`.
2. Añade un JSON a `src/content/projects/`. Puedes partir de una de las entradas existentes.
3. Conserva un `slug` único y completa `title`, `description` y `cover.alt` en español e inglés. Usa una ruta relativa al JSON para `cover.src`.
4. Indica una categoría (`illustration`, `animation` o `experiments`), el año y el orden. Home muestra hasta cuatro proyectos de `illustration` con `featured: true`, en el orden de `order`. Cada galería y la navegación entre fichas respetan ese orden dentro de su categoría. En la portada, `featuredVariant` admite `"narrow"` o `"wide"`. Al omitirlo, los anchos alternan por fila. `placeholder` identifica contenido provisional.
5. Selecciona `layout` para la página individual. Si lo omites, Astro usa `video` cuando hay video, `gallery` cuando hay imágenes adicionales y `single` en los demás casos.

### Animación y previsualizaciones

- Usa `category: "animation"` para incluir la ficha automáticamente en Animación y `layout: "video"` si el video completo debe encabezarla.
- La tarjeta usa `cover.src` y los textos bilingües de `cover.alt` como portada estática. Conserva esta portada aunque el proyecto tenga un clip.
- Para añadir una previsualización, guarda un MP4 o WebM breve y autorizado en `public/previews/`. Indica su ruta desde la raíz con `"previewVideo": "/previews/mi-proyecto.webm"`. En las tarjetas de animación, el clip se reproduce en silencio y en bucle al pasar el mouse. La portada sigue disponible en dispositivos táctiles, con movimiento reducido o si el clip falla.
- Para el video completo, configura `video.url` con la URL oficial de Vimeo. Los fotogramas, storyboards y bocetos se añaden a `gallery` o `process[].images` como se detalla abajo.

### Presentación de proyectos

| Variante | Uso |
| --- | --- |
| `single` | Imagen principal junto a la ficha en pantallas amplias. Usa `cover.span: "full"` para mostrarla a ancho completo. Las imágenes panorámicas también usan ese ancho por defecto. |
| `gallery` | Portada amplia, ficha breve e imágenes adicionales. Usa `gallery` para añadir ilustraciones, bocetos o fotogramas. |
| `video` | Video como pieza principal. Mientras falte el video, muestra la portada y el estado pendiente. Puede incluir `gallery` y `process`. |

- En las fichas, `maxWidth` limita el ancho de cada imagen en píxeles (entero positivo). Para la ilustración principal se usa `heroImage` o, si falta, `cover`. El máximo predeterminado es 800 px de ancho y se mantiene el límite de 680 px de alto. Las tarjetas y el visor conservan su tamaño independiente.
- Cada imagen de `gallery` o `process[].images` usa `src`, `alt` bilingüe, `caption` bilingüe opcional y `span` opcional (`"half"` o `"full"`). Las imágenes con relación ancho/alto de al menos 1.6 ocupan ambas columnas por defecto. Las demás se muestran en pares donde hay espacio.
- Una entrada de `process` acepta `title` y `description` bilingües, además de `images`. Incluye una descripción, imágenes o ambas.
- Para Vimeo usa `video.url` con la URL oficial y, si hace falta, `video.width` y `video.height` para cambiar la proporción inicial de 16:9. Los proyectos con MP4 local siguen usando `video.src` en `public/` y `video.captions` con rutas a subtítulos por idioma.
- `role` describe el rol de Cata en español e inglés. `client` y `studio` admiten los nombres del cliente y el estudio, `tools` una lista de herramientas y `credits` una lista con `name` y `role` bilingüe. Completa estos campos cuando cuentes con los datos oficiales.

Cada ficha amplía sus imágenes con el lightbox. El visor se abre con Enter, navega con las flechas y se cierra con Escape. Con JavaScript desactivado, el enlace abre la imagen directamente. Los enlaces entre proyectos siguen el campo `order` dentro de cada categoría.

Home agrupa las ilustraciones destacadas de a dos y ajusta sus anchos a las proporciones de las portadas. En móvil las muestra en una columna. Ilustraciones muestra la categoría `illustration` y Animación muestra `animation`. Las fichas `experiments` conservan sus URLs individuales.

La colección valida las entradas en `src/content.config.ts`. Astro optimiza las imágenes y genera sus dimensiones. Los textos de interfaz y rutas localizadas viven en `src/lib/i18n.ts`. Los tokens de color, fuentes, espaciado base y proporciones de la galería están en `src/styles/global.css`.

## Redes sociales e identidad

Configura las URL oficiales en `src/config/social.ts`. Con `href: null`, el encabezado y el pie muestran el icono sin enlace en desarrollo. El build de producción lo oculta, salvo que se active `showUnconfiguredInProduction`. Define `contactEmail` para abrir el cliente de correo. Mientras esté vacío, el icono abre la página de contacto del idioma actual. El header, el pie y las páginas de contacto bilingües reutilizan esta configuración. Los perfiles se abren en una pestaña nueva. El nombre artístico se comparte entre encabezado y pie en `src/components/Wordmark.astro`, donde se puede incorporar el logotipo SVG manteniendo el enlace a la portada.

## Formulario de contacto

El endpoint público de Formspree se configura en `src/config/contact.ts`. Puedes reemplazarlo en el build con `PUBLIC_FORMSPREE_ENDPOINT`. Un valor vacío explícito o inválido deshabilita el envío y conserva el correo de contacto. Consulta la [configuración de Formspree](docs/gestion-de-contenido.md#configurar-formspree) para verificar el destinatario y preparar el entorno.

## Demo reel

Configura la URL oficial en `src/config/showreel.ts`. El reproductor acepta un enlace HTTPS público de Vimeo, un enlace no listado con hash en la ruta, o una URL de `player.vimeo.com` con el parámetro `h`. Usa `width` y `height` para definir la proporción. Home y Animación comparten el reproductor y muestran una portada provisional mientras `url` sea `null`. Para publicar el video, Vimeo debe permitir su inserción en el dominio del sitio.

## Cloudflare Pages

Configura `npm run build` como comando de compilación, `dist` como carpeta de salida y Node.js 24 como versión de build. El sitio estático funciona con los archivos generados. Cuando haya un dominio definitivo, añade `site` a `astro.config.mjs` para emitir URLs canónicas y alternativas absolutas.

## Pendiente

Quedan pendientes las obras definitivas, el CV y los datos profesionales adicionales cuando estén disponibles.
