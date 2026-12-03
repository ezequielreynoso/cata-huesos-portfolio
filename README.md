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
| Galería completa | `/obras/` | `/en/work/` |
| Proyecto | `/proyecto/[slug]/` | `/en/project/[slug]/` |
| Animación | `/animacion/` | `/en/animation/` |
| Sobre mí | `/sobre-mi/` | `/en/about/` |
| Contacto | `/contacto/` | `/en/contact/` |

Cada ficha comparte un slug entre idiomas. El selector cambia la ruta de la página actual y conserva el proyecto.

## Editar proyectos

1. Añade las imágenes locales a `src/assets/projects/`.
2. Añade un JSON a `src/content/projects/`. Puedes partir de una de las entradas existentes.
3. Conserva un `slug` único y completa `title`, `description` y `cover.alt` en español e inglés. Usa una ruta relativa al JSON para `cover.src`.
4. Indica una categoría (`illustration`, `animation` o `experiments`), el año y el orden. `featured: true` incluye el proyecto en la portada. El campo `order` ordena tanto la selección como la galería completa. En la portada, `featuredVariant` admite `"narrow"` o `"wide"`. Al omitirlo, los anchos alternan por fila. `placeholder` identifica contenido provisional.
5. Opcionalmente añade `gallery` con objetos del mismo formato que la portada, `tools` con los nombres de herramientas o `video` con un MP4 local en `public/` y rutas a subtítulos por idioma.

La portada agrupa las obras de a dos y ajusta los anchos según las proporciones de las portadas. En móvil las muestra en una columna. La galería completa ofrece filtros por categoría. Con JavaScript desactivado, se puede recorrer la colección completa.

La colección valida las entradas en `src/content.config.ts`. Astro optimiza las imágenes y genera sus dimensiones. Los textos de interfaz y rutas localizadas viven en `src/lib/i18n.ts`. Los tokens de color, fuentes, espaciado base y proporciones de la galería están en `src/styles/global.css`.

## Redes sociales e identidad

Configura las URL oficiales en `src/config/social.ts`. Con `href: null`, el encabezado y el pie muestran el icono sin enlace en desarrollo. El build de producción lo oculta, salvo que se active `showUnconfiguredInProduction`. Define `contactEmail` para abrir el cliente de correo. Mientras esté vacío, el icono abre la página de contacto del idioma actual. El header, el pie y las páginas de contacto bilingües reutilizan esta configuración. Los perfiles se abren en una pestaña nueva. El nombre artístico se comparte entre encabezado y pie en `src/components/Wordmark.astro`, donde se puede incorporar el logotipo SVG manteniendo el enlace a la portada.

## Demo reel

Configura la URL oficial en `src/config/showreel.ts`. El reproductor acepta un enlace HTTPS público de Vimeo, un enlace no listado con hash en la ruta, o una URL de `player.vimeo.com` con el parámetro `h`. Usa `width` y `height` para definir la proporción. Home y Animación comparten el reproductor y muestran una portada provisional mientras `url` sea `null`. Para publicar el video, Vimeo debe permitir su inserción en el dominio del sitio.

## Cloudflare Pages

Configura `npm run build` como comando de compilación, `dist` como carpeta de salida y Node.js 24 como versión de build. El sitio estático funciona con los archivos generados. Cuando haya un dominio definitivo, añade `site` a `astro.config.mjs` para emitir URLs canónicas y alternativas absolutas.

## Pendiente

La presentación de Cata y los proyectos definitivos esperan su contenido.
