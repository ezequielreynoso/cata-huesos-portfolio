# Cata Huesos — Creative Portfolio

Portfolio estático bilingüe de ilustración y animación. La fase 1 usa Astro, TypeScript estricto y Tailwind CSS. Los seis proyectos y sus ilustraciones son ejemplos ficticios generados para este prototipo.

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
| Galería | `/` | `/en/` |
| Proyecto | `/proyecto/[slug]/` | `/en/project/[slug]/` |
| Animación | `/animacion/` | `/en/animation/` |
| Sobre mí | `/sobre-mi/` | `/en/about/` |
| Contacto | `/contacto/` | `/en/contact/` |

Cada ficha comparte un slug entre idiomas. El selector cambia la ruta de la página actual y conserva el proyecto.

## Editar proyectos

1. Añade las imágenes locales a `src/assets/projects/`.
2. Añade un JSON a `src/content/projects/`. Puedes partir de una de las entradas existentes.
3. Conserva un `slug` único y completa `title`, `description` y `cover.alt` en español e inglés. Usa una ruta relativa al JSON para `cover.src`.
4. Indica una categoría (`illustration`, `animation` o `experiments`), el año y el orden. `featured` registra el estado destacado para futuras selecciones. `placeholder` identifica contenido provisional.
5. Opcionalmente añade `gallery` con objetos del mismo formato que la portada, `tools` con los nombres de herramientas o `video` con un MP4 local en `public/` y rutas a subtítulos por idioma.

La colección valida las entradas en `src/content.config.ts`. Astro optimiza las imágenes y genera sus dimensiones. Los textos de interfaz y rutas localizadas viven en `src/lib/i18n.ts`. Los tokens de color, fuentes, espaciado base y proporciones de la galería están en `src/styles/global.css`.

## Cloudflare Pages

Configura `npm run build` como comando de compilación, `dist` como carpeta de salida y Node.js 24 como versión de build. El sitio estático funciona con los archivos generados. Cuando haya un dominio definitivo, añade `site` a `astro.config.mjs` para emitir URLs canónicas y alternativas absolutas.

## Pendiente

El demo reel, la presentación, los datos de contacto y los enlaces sociales esperan contenido real. Las categorías se muestran como controles desactivados hasta que se implementen los filtros. Las referencias visuales externas devolvieron HTTP 403 a través del proxy del entorno, así que la dirección artística se basó en el brief.
