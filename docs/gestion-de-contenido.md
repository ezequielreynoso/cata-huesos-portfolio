# Guía de gestión de contenido

## Publicar o actualizar una obra

1. Guarda la imagen de portada y las imágenes adicionales en `src/assets/projects/`. Puedes usar una subcarpeta por obra. Usa nombres simples como `mi-obra-portada.webp`.
2. Crea un archivo JSON en `src/content/projects/`. Puedes duplicar uno de los ejemplos de esta guía y cambiar sus datos. Astro publica todas las entradas válidas de esa carpeta.
3. Completa los campos obligatorios.

   | Campo | Qué poner |
   | --- | --- |
   | `slug` | Un identificador único en minúsculas, con números y guiones si hacen falta, como `mi-obra`. Produce `/proyecto/mi-obra/` y `/en/project/mi-obra/`. Consérvalo al editar una obra publicada para mantener sus enlaces. |
   | `title` y `description` | Un objeto con `es` y `en`, cada uno con su texto. Usa un título breve y una descripción concreta de la pieza. |
   | `category` | `illustration` para ilustración, `animation` para animación o `experiments` para trabajos experimentales. Ilustraciones muestra `illustration` y Animación muestra `animation` automáticamente. `experiments` conserva su ficha individual. |
   | `year` | El año como número entero. |
   | `cover` | Un objeto con `src`, la ruta relativa al JSON, y `alt` con `es` y `en`. Desde la carpeta principal de proyectos la ruta suele empezar con `../../assets/projects/`. |
   | `order` | Un entero igual o superior a cero. Los números menores van primero. Cada galería y los enlaces anterior y siguiente siguen el orden dentro de la categoría de la ficha. |

4. Describe en `alt.es` y `alt.en` lo que aporta la imagen, por ejemplo «Un zorro mira la luna entre helechos». Evita repetir el título o usar el nombre del archivo. Añade `caption` bilingüe si necesitas un texto visible debajo de la pieza.
5. Para destacar una ilustración en Home, combina `"category": "illustration"` con `"featured": true`. Define el `order` de tus favoritas. Home muestra hasta las cuatro primeras elegibles y puede mostrar menos cuando hay menos destacadas. En escritorio, `"featuredVariant": "narrow"` o `"wide"` define el ancho relativo de su bloque. Si omites este campo, los anchos se alternan. En móvil, las ilustraciones se apilan en una columna.
6. Elige la presentación con `"layout": "single"`, `"gallery"` o `"video"`. Si omites el campo, la ficha elige video cuando hay uno, galería cuando hay imágenes adicionales, o imagen individual.
7. En la terminal del proyecto ejecuta `npm ci` y luego `npm run dev`. Revisa la ficha en ambos idiomas y usa `npm run check` y `npm run build` antes de publicar.

## Ilustraciones y animaciones

- **Ilustración individual.** Usa `"category": "illustration"` y `"layout": "single"`. Completa la portada y la descripción. Aparecerá en `/ilustraciones/` y `/en/illustrations/`.
- **Varias ilustraciones.** Usa la misma categoría con `"layout": "gallery"`. Añade cada imagen a `gallery` con su `src`, texto alternativo bilingüe y, si hace falta, pie de imagen y ancho.
- **Animación.** Usa `"category": "animation"`; una ficha con `"layout": "video"` muestra el video completo si está disponible y la portada estática mientras lo preparas. Aparecerá en `/animacion/` y `/en/animation/`. Puedes agregar un clip corto cuando tengas un archivo autorizado. Si tienes una portada panorámica, una proporción como 16:9 acompaña bien la animación. Las tarjetas mantienen las proporciones del archivo. La tarjeta abre la ficha para ver el video completo.
- **Proyectos experimentales.** `experiments` sigue siendo válido y conserva los enlaces individuales existentes. Cuando una pieza corresponda a una de las disciplinas, cambia `category` a `illustration` o `animation` según el trabajo real. Conserva el `slug`, revisa `order` y decide si corresponde destacarla en Home.
- **Enlaces anteriores.** Los enlaces a `/obras/` y `/en/work/` redirigen a Ilustraciones. En materiales nuevos, usa las rutas nuevas.

## Imágenes y video

- **Portadas e imágenes.** WebP, JPEG o PNG son buenas opciones. Para una imagen que se muestre grande, usa como referencia entre 1400 y 2200 px en el lado largo. Ajusta la compresión al nivel de detalle. Astro genera versiones WebP de distintos tamaños. Conserva la relación de aspecto original.
- **Tamaño en la ficha.** Añade `"maxWidth": 720` junto a `src` en una imagen de `gallery` o `process[].images` para centrarla y limitar su ancho en píxeles. Usa `"span": "full"` si quieres una sola imagen por fila, como en HOY. También puedes ajustar la imagen principal en `heroImage` o, si falta, en `cover`. Las ilustraciones principales tienen un ancho máximo predeterminado de 800 px y conservan el límite de 680 px de alto. El ajuste no cambia las tarjetas ni el visor.
- **Galerías y proceso.** Agrega imágenes a `gallery` con los mismos campos básicos que `cover`. `span: "full"` hace que una imagen ocupe ambas columnas en escritorio y `span: "half"` le asigna una columna. En una ficha Single, `cover.span: "full"` extiende la portada. Usa `gallery` para los fotogramas o imágenes principales. Para separar diseño de personajes, storyboard o bocetos, crea entradas en `process` con títulos bilingües como «Storyboard» o «Bocetos». Cada sección puede incluir `description`, `images`, `video` o cualquier combinación. `title` es opcional y el orden de `process` se conserva en la ficha. El lightbox admite imágenes de la galería y del proceso.
- **Vimeo.** Cuando tengas el video oficial de la obra, agrega `video.url` con la URL HTTPS que te dio Vimeo. Se admiten enlaces públicos, enlaces no listados con su hash y enlaces de `player.vimeo.com`. Si el video tiene otra proporción, indica `video.width` y `video.height` como enteros positivos. El reproductor usa 16:9 por defecto. En Vimeo, verifica que el dominio del portfolio esté habilitado para insertar el video.
- **Video local completo.** Coloca el MP4 en `public/videos/`. Usa `video.src` con una ruta como `/videos/mi-obra.mp4` y `video.captions` con las rutas a subtítulos WebVTT para `es` y `en` (por ejemplo, `/videos/mi-obra-es.vtt` y `/videos/mi-obra-en.vtt`).
- **Previsualizaciones.** Conserva los originales en `public/previews/` y coloca los derivados MP4 (H.264) o WebM (VP8 o VP9) en `public/previews/web/`. Apunta `previewVideo` al archivo de distribución, por ejemplo `"/previews/web/mi-obra.mp4"`. Como referencia, una duración de 2 a 6 segundos, 480 a 720 px de ancho y un peso inferior a 2 MB ayudan a que arranque rápido. Exporta el clip sin pista de audio y conserva una portada estática para la tarjeta. Se activa una sola vista previa por vez, al pasar el mouse o al centrar una tarjeta en pantallas táctiles. El botón de cada tarjeta permite reproducirla o pausar las vistas previas en esa pestaña. Con movimiento reducido o ahorro de datos detectado se requiere inicio manual. La portada sigue disponible durante la carga y si falla la reproducción.
- **Rol y créditos.** Usa `role: { "es": "…", "en": "…" }` para indicar qué hizo Cata en esa pieza. `client` y `studio` son los nombres confirmados del cliente y el estudio. `tools` es la lista de herramientas utilizadas. `credits` es una lista de personas o equipos con `name` y un `role` bilingüe. Los campos sin información pueden omitirse. `placeholder: true` identifica material provisional.

## Accesibilidad antes de publicar

1. Abre cada imagen a tamaño suficiente. En `alt.es` y `alt.en` identifica la acción, los personajes o las formas y el detalle que distingue esa imagen de las demás. Conserva el texto relevante de carteles y portadas. Usa los nombres y las técnicas confirmados por la artista. Si hay dudas, describe lo visible y registra qué falta confirmar.
2. Revisa por separado `cover`, `homeCover`, `gallery`, `process[].images` y `seo.image` si existe. El visor usa el texto alternativo para nombrar el enlace de ampliación. Evita repetir «Ampliar imagen», el nombre del archivo o el número de orden. Para historietas y storyboards complejos, añade en `process[].description` una versión aprobada de la secuencia, los diálogos y el orden de lectura. Comprueba que ambos idiomas comuniquen lo mismo.
3. Reserva `alt=""` para elementos puramente decorativos en las plantillas, por ejemplo un logo junto al mismo nombre escrito. Las imágenes de la colección requieren texto en los dos idiomas. Verifica el retrato, los nombres de enlaces e iconos y la lectura de las tarjetas sociales.
4. Reproduce los clips completos con sonido y sin él. Para una vista previa muda, acompaña `previewVideo` con `previewDescription` en la raíz del proyecto. Resume el movimiento que la portada no muestra. Conserva el control de pausa y prueba el inicio manual con movimiento reducido.
5. Para un MP4 local, añade a `video.captions` rutas públicas a archivos WebVTT en UTF-8. Incluye las voces, la música y los sonidos relevantes, sincronizados con el montaje. Añade en `video.transcript` el contenido verbal, sonoro y visual en orden de reproducción. Cada objeto admite `es` y `en`, también dentro de `process[].video`. Revisa el ejemplo real en [Jijiji](../src/content/projects/jijiji.json). Si la imagen aporta información que no se oye, prepara audiodescripción con la artista. El texto desplegable por sí solo no cubre ese requisito de nivel AA.
6. En Vimeo configura las pistas en el reproductor de origen. Comprueba en el sitio incrustado el idioma, la sincronización, el volumen, las opciones de accesibilidad, la pantalla completa y la entrada y salida con teclado. Documenta cualquier bloqueo o recurso faltante.
7. Recorre ambas versiones con Tab, Mayús + Tab, Enter, Espacio, flechas y Escape. Revisa foco, encabezados, controles y anuncios con lector de pantalla. Prueba 320 px, orientación horizontal, zoom al 200 % y 400 %, espaciado ampliado, contraste, ausencia de recortes y enlaces sin JavaScript. Si pruebas Contacto, intercepta los envíos.

Consulta las [mediciones y revisiones pendientes de la fase 6.3](accesibilidad-6.3.md).

## Ejemplos completos

Los siguientes bloques son ejemplos documentales con imágenes provisionales que ya existen en el repositorio. Se convertirían en fichas solo al crear archivos dentro de `src/content/projects/`. Sustituye el contenido de ejemplo por los datos de cada obra.

### Single

```json
{
  "slug": "ejemplo-ilustracion",
  "title": {
    "es": "El bosque dormido",
    "en": "The sleeping forest"
  },
  "description": {
    "es": "Una escena ficticia que contrasta el brillo de la luna con la sombra del bosque.",
    "en": "A fictional scene contrasting moonlight with the shadows of the forest."
  },
  "category": "illustration",
  "year": 2026,
  "layout": "single",
  "cover": {
    "src": "../../assets/projects/bosque-dormido.webp",
    "alt": {
      "es": "Un zorro de cola naranja mira la luna entre helechos verdes.",
      "en": "An orange-tailed fox looks up at the moon amid green ferns."
    }
  },
  "featured": true,
  "featuredVariant": "narrow",
  "placeholder": true,
  "order": 10
}
```

### Gallery

```json
{
  "slug": "ejemplo-galeria",
  "title": {
    "es": "Ritmo de papel",
    "en": "Paper rhythm"
  },
  "description": {
    "es": "Estudio ficticio de movimiento con figuras recortadas.",
    "en": "A fictional study of movement with cut-paper figures."
  },
  "category": "illustration",
  "year": 2026,
  "layout": "gallery",
  "cover": {
    "src": "../../assets/projects/ritmo-de-papel.webp",
    "alt": {
      "es": "Dos figuras de papel amarillo y naranja bailan bajo las estrellas.",
      "en": "Yellow and orange paper figures dance beneath the stars."
    }
  },
  "gallery": [
    {
      "src": "../../assets/projects/ritmo-variante.webp",
      "alt": {
        "es": "Dos figuras danzantes en una composición cuadrada.",
        "en": "Two dancers in a square composition."
      },
      "caption": {
        "es": "Variante cuadrada del estudio.",
        "en": "A square variation of the study."
      },
      "span": "half"
    }
  ],
  "process": [
    {
      "title": { "es": "Del gesto a la silueta", "en": "From gesture to silhouette" },
      "description": {
        "es": "Las diagonales y los recortes sugieren movimiento.",
        "en": "Diagonals and cutouts suggest movement."
      }
    }
  ],
  "featured": false,
  "placeholder": true,
  "order": 20
}
```

### Video

Este ejemplo usa identificadores ficticios de Vimeo. Sustituye ambas URLs por las de tus videos autorizados y coloca el preview en `public/previews/web/ritmo-de-papel.mp4` antes de publicar. Mientras preparas el material puedes omitir el video principal, el clip o las secciones sin contenido. Cada video de proceso admite los mismos campos que el video principal.

```json
{
  "slug": "ejemplo-animacion",
  "title": {
    "es": "Ritmo de papel",
    "en": "Paper rhythm"
  },
  "description": {
    "es": "Estudio ficticio de movimiento con figuras recortadas.",
    "en": "A fictional study of movement with cut-paper figures."
  },
  "category": "animation",
  "year": 2026,
  "layout": "video",
  "cover": {
    "src": "../../assets/projects/ritmo-de-papel.webp",
    "alt": {
      "es": "Dos figuras de papel bailan bajo las estrellas.",
      "en": "Two cut-paper figures dance beneath the stars."
    }
  },
  "previewVideo": "/previews/web/ritmo-de-papel.mp4",
  "video": {
    "url": "https://vimeo.com/000000000"
  },
  "process": [
    {
      "title": {
        "es": "Concept Art",
        "en": "Concept Art"
      },
      "images": [
        {
          "src": "../../assets/projects/ritmo-de-papel.webp",
          "alt": {
            "es": "Dos figuras de papel bailan bajo las estrellas.",
            "en": "Two cut-paper figures dance beneath the stars."
          }
        },
        {
          "src": "../../assets/projects/ritmo-variante.webp",
          "alt": {
            "es": "Variante cuadrada con figuras que bailan.",
            "en": "Square variation with dancing figures."
          }
        }
      ]
    },
    {
      "title": {
        "es": "Animatic",
        "en": "Animatic"
      },
      "video": {
        "url": "https://vimeo.com/000000001"
      }
    },
    {
      "title": {
        "es": "Storyboard",
        "en": "Storyboard"
      },
      "images": [
        {
          "src": "../../assets/projects/ritmo-variante.webp",
          "alt": {
            "es": "Dos figuras danzantes en una composición cuadrada.",
            "en": "Two dancers in a square composition."
          }
        }
      ]
    }
  ],
  "placeholder": true,
  "order": 30
}
```

### Animatic en MP4 local

Guarda el MP4 en `public/videos/ritmo-animatic.mp4` y coloca los dos archivos WebVTT de subtítulos en la misma carpeta. Usa esta entrada en el arreglo `process`.

```json
{
  "title": { "es": "Animatic", "en": "Animatic" },
  "video": {
    "src": "/videos/ritmo-animatic.mp4",
    "captions": {
      "es": "/videos/ritmo-animatic-es.vtt",
      "en": "/videos/ritmo-animatic-en.vtt"
    }
  }
}
```


## Reemplazar contenido provisional

Identifica los JSON con `"placeholder": true`. Cuando tengas las obras definitivas, puedes crear sus fichas y retirar los JSON provisionales. Si solo quieres quitar una pieza de Home, cambia `featured` a `false`. Antes de retirar una imagen local, comprueba que ninguna otra ficha la use como portada, en su galería o en el proceso. Revisa el orden y la selección de Home tras el cambio.

## Sobre mí y Contacto

- **Autorretrato.** Guarda la ilustración definitiva en `src/assets/about/`. Abre `src/config/profile.ts`, importa el archivo y úsalo en `portrait.src`. Actualiza `portrait.alt.es` y `portrait.alt.en`, y cambia `provisional` a `false` para retirar el pie de imagen provisional.
- **Biografía y perfil.** Edita `biography.es` y `biography.en` con la introducción, experiencia e invitación autorizadas. En `specialties`, `software`, `education` y `awards` usa listas de pares `es`/`en`. En `brands` y `studios` usa objetos con `name` bilingüe. Cuando tengas permiso para mostrar un logotipo, impórtalo como imagen local y asígnalo a `logo` en esa entrada. Las secciones de listas vacías se ocultan.
- **CV.** Guarda el PDF real en `src/assets/about/`. Impórtalo al comienzo de `src/config/profile.ts`, por ejemplo `import cvEs from '../assets/about/cv-cata-es.pdf?url';`. Añade `cv: { es: cvEs }` al objeto `profile`. Para inglés define `en` con el PDF correspondiente. Cada idioma muestra el enlace solo si tiene un archivo configurado.
- **Contacto.** El correo y las redes salen de `src/config/social.ts`. Si más adelante se incorpora una ilustración decorativa en Contacto, impórtala en `src/config/profile.ts` y configúrala en `contactIllustration` con `src` y `alt` bilingüe. Usa textos alternativos vacíos si la ilustración cumple una función exclusivamente decorativa.

### Configurar Formspree

1. En el panel de Formspree, abre el formulario con ID `xwlbebkz`. Verifica que las notificaciones de correo de ese formulario estén habilitadas y que `catahuesos@gmail.com` sea el destinatario confirmado.
2. El endpoint actual es `https://formspree.io/f/xwlbebkz` y está configurado en `src/config/contact.ts`. Para usarlo tal cual no hace falta crear un archivo de entorno.
3. Para reemplazar el endpoint en desarrollo, copia `.env.example` a `.env` y escribe `PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/xwlbebkz` o la URL real del formulario que lo reemplace. Reinicia Astro o vuelve a compilar. En Cloudflare Pages, define la misma variable pública en la configuración de compilación del entorno deseado y genera un nuevo despliegue.
4. Para deshabilitar el formulario, define `PUBLIC_FORMSPREE_ENDPOINT=` y vuelve a compilar. Un valor inválido también lo deshabilita. Si quitas por completo la variable, Astro usa el endpoint de `src/config/contact.ts`.
5. El formulario envía por POST y utiliza el campo antispam `_gotcha` que reconoce Formspree. Con JavaScript, muestra la respuesta en la página. Sin JavaScript, un endpoint válido recibe un envío HTML normal. El campo `email` contiene la dirección para responder a quien escribe. Usa solo el endpoint público en la configuración del sitio. Las credenciales de la cuenta se administran en Formspree.

Para comprobar la interfaz sin enviar correos reales, intercepta las peticiones al endpoint en tu navegador de pruebas y devuelve respuestas de éxito y de error. Un envío real requiere autorización.

## Metadatos opcionales de una obra

Al publicar una ficha, Astro reutiliza `title`, la disciplina, `description` y `cover`. No hace falta duplicar estos datos. Si la descripción visible es extensa o el título necesita contexto, añade solo los campos que quieras ajustar dentro de `seo`. Este fragmento usa la ficha existente de Luciente como ejemplo.

```json
{
  "seo": {
    "title": {
      "es": "Luciente · Ilustración de libro infantojuvenil",
      "en": "Luciente · Children’s book illustration"
    },
    "description": {
      "es": "Ilustraciones de Cata Huesos para Luciente, libro de Hector E. Martinez publicado por Editorial Rubin.",
      "en": "Illustrations by Cata Huesos for Luciente, written by Hector E. Martinez and published by Editorial Rubin."
    },
    "image": {
      "src": "../../assets/projects/luciente/portada-01.jpg",
      "alt": {
        "es": "Portada de Luciente.",
        "en": "Cover of Luciente."
      }
    }
  }
}
```

- Escribe ambos idiomas en cada campo localizado que incluyas. El título SEO reemplaza la combinación automática de título y disciplina. La plantilla siempre añade la marca. Estos campos no cambian los textos visibles.
- `seo.image` acepta el mismo formato local que `cover`. Selecciona una imagen autorizada y describe lo que muestra. La tarjeta de 1200 × 630 conserva la obra completa con márgenes. Verifica el JPG en `dist/social/work-<slug>.jpg`.
- Usa `"noindex": true` dentro de `seo` para excluir las dos versiones del sitemap y pedir que no se indexen. La obra sigue pública, con su URL, enlaces e imágenes. No uses esta opción para material confidencial.
- Mantén los créditos y la descripción visibles al día. Verifica nombres, funciones y traducciones con la artista. No añadas fechas, clientes ni atribuciones sin confirmar.
