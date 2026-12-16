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
5. Para destacar una obra, usa `"featured": true` en una ilustración o una animación. Inicio toma las seis primeras elegibles en orden ascendente por `order` y luego por `slug`. Muestra la portada estática `homeCover` si existe o `cover`. En escritorio, `featuredVariant` admite `narrow` (una columna) y `wide` (dos). Sin ese campo, un ancho dividido por alto de al menos 1,3 ocupa dos columnas. En la ficha, `heroImage` permite cambiar la imagen de apertura sin cambiar la portada.
6. Elige la presentación con `"layout": "single"`, `"gallery"` o `"video"`. Si omites el campo, la ficha elige video cuando hay uno, galería cuando hay imágenes adicionales, o imagen individual.
7. En la terminal del proyecto ejecuta `npm ci` y luego `npm run dev`. Revisa la ficha en ambos idiomas y ejecuta `npm run validate:content`, `npm run check` y `npm run build` antes de publicar.

## Editar, reordenar y retirar

- Para editar una obra, conserva el `slug` y modifica su JSON. Los dos idiomas comparten la misma entrada. Verifica los enlaces anterior y siguiente dentro de la disciplina. Al cambiar el slug cambian ambas direcciones y la URL social. Planifica las redirecciones antes de hacerlo.
- Para cambiar el orden, ajusta `order`. Los empates se resuelven por slug. Para quitar una obra solo de Inicio, usa `featured: false`. Comprueba qué otra obra pasa a formar parte de las seis primeras.
- Para retirar una ficha, aparta su JSON de `src/content/projects/`. Revisa enlaces entrantes, galerías, vecinos, sitemap y tarjetas sociales. Conserva los originales. Los archivos en `public/` se distribuyen incluso cuando ningún JSON los referencia.
- Los carruseles se activan por debajo de 768 px en Inicio y de 640 px en Ilustraciones. Con dos o más obras permiten giro circular, flechas e indicadores. Sin el módulo queda el desplazamiento horizontal nativo. El marco es independiente de las obras. Comprueba el recorte móvil antes de elegir portada.

## Validación de contenido

`npm run validate:content` ejecuta la sincronización de Astro. El mismo control forma parte de `check` y `build`. Corrige cada diagnóstico en el archivo y el campo indicados. Vuelve a ejecutar el comando después de cambiar un recurso externo al JSON.

- **Bloquean la compilación** los errores de estructura, traducciones incompletas o en blanco, slugs inválidos o repetidos, configuración SEO inválida, recursos locales ausentes, vacíos o fuera de su directorio y enlaces de redes o Vimeo mal formados.
- **Generan avisos** el material provisional, los videos pendientes, los clips sin descripción y los MP4 sin pistas. Confirma si requieren subtítulos. Un endpoint inválido desactiva el formulario y genera un aviso. Una variable vacía lo desactiva intencionalmente.
- Usa rutas relativas al JSON para las imágenes de `src/assets/projects/`. Para archivos en `public/`, usa una sola barra inicial, por ejemplo `/videos/obra.mp4`, sin `public`, segmentos de subida, parámetros, fragmentos ni escapes de URL. Los WebVTT deben tener cabecera y al menos una línea de tiempos. Reproduce los archivos para comprobar códec, contenido y sincronía. La validación no consulta servicios remotos.

## Ilustraciones y animaciones

- **Ilustración individual.** Usa `"category": "illustration"` y `"layout": "single"`. Completa la portada y la descripción. Aparecerá en `/ilustraciones/` y `/en/illustrations/`.
- **Varias ilustraciones.** Usa la misma categoría con `"layout": "gallery"`. Añade cada imagen a `gallery` con su `src`, texto alternativo bilingüe y, si hace falta, pie de imagen y ancho.
- **Animación.** Usa `"category": "animation"`; una ficha con `"layout": "video"` muestra el video completo si está disponible y la portada estática mientras lo preparas. Aparecerá en `/animacion/` y `/en/animation/`. Puedes agregar un clip corto cuando tengas un archivo autorizado. Si tienes una portada panorámica, una proporción como 16:9 acompaña bien la animación. Las tarjetas mantienen las proporciones del archivo. La tarjeta abre la ficha para ver el video completo.
- **Proyectos experimentales.** `experiments` sigue siendo válido y conserva los enlaces individuales existentes. Cuando una pieza corresponda a una de las disciplinas, cambia `category` a `illustration` o `animation` según el trabajo real. Conserva el `slug`, revisa `order` y decide si corresponde destacarla en Home.
- **Enlaces anteriores.** Los enlaces a `/obras/` y `/en/work/` redirigen a Ilustraciones. En materiales nuevos, usa las rutas nuevas.

## Imágenes y video

Astro genera automáticamente variantes WebP según la ubicación. Las tarjetas llegan hasta 1600 px de ancho, las imágenes de ficha hasta 2048 px (1600 en medias columnas secundarias) y el visor puede solicitar detalle hasta 4096 px, limitado por el original y el tamaño necesario. Sharp genera las tarjetas sociales JPEG de 1200 × 630. Los MP4, WebM, pósteres, pistas y PDF de `public/` se copian tal como se entregan. Prepara esos archivos manualmente.

En el visor, la lupa alterna entre 1× y 2×. Con la imagen ampliada aparecen los pasos hasta 4× y los botones para recorrerla. Prueba flechas, Escape, retorno del foco, doble toque, pinza y arrastre. Si falla el detalle se mantiene la variante disponible. Si la imagen no se puede mostrar, queda el enlace al original. Sin JavaScript el enlace de cada imagen abre directamente su archivo.

- **Portadas e imágenes.** WebP, JPEG o PNG son buenas opciones. Conserva la resolución y proporciones del original autorizado. Una versión de 1400 a 2200 px puede bastar para una ficha, pero comprueba el detalle con el visor a 4× antes de reducirla. Astro no añade detalle a archivos pequeños.
- **Tamaño en la ficha.** Añade `"maxWidth": 720` junto a `src` en una imagen de `gallery` o `process[].images` para centrarla y limitar su ancho en píxeles. Usa `"span": "full"` para ocupar toda la fila. En HOY, las dos imágenes secundarias usan `"span": "half"` y `maxWidth` de 720 px. También puedes ajustar la imagen principal en `heroImage` o, si falta, en `cover`. Las ilustraciones principales tienen un ancho máximo predeterminado de 800 px y conservan el límite de 680 px de alto. El ajuste no cambia las tarjetas ni el visor.
- **Galerías y proceso.** Agrega imágenes a `gallery` con los mismos campos básicos que `cover`. `span: "full"` hace que una imagen ocupe ambas columnas en escritorio y `span: "half"` le asigna una columna. En una ficha individual, `span: "full"` en `heroImage` o en su defecto en `cover` evita dividir la apertura en dos columnas. Usa `gallery` para los fotogramas o imágenes principales. Para separar diseño de personajes, storyboard o bocetos, crea entradas en `process` con títulos bilingües como «Storyboard» o «Bocetos». Cada sección puede incluir `description`, `images`, `video` o cualquier combinación. `title` es opcional y el orden de `process` se conserva en la ficha. El lightbox admite imágenes de la galería y del proceso.
- **Vimeo.** Cuando tengas el video oficial de la obra, agrega `video.url` con la URL HTTPS que te dio Vimeo. Se admiten enlaces públicos, enlaces no listados con su hash y enlaces de `player.vimeo.com`. Si el video tiene otra proporción, indica `video.width` y `video.height` como enteros positivos. El reproductor usa 16:9 por defecto. En Vimeo, verifica que el dominio del portfolio esté habilitado para insertar el video. Edita el demo reel en `src/config/showreel.ts` con una URL admitida o `null` y dimensiones positivas. Comprueba los enlaces directos en Inicio, Animaciones y las fichas.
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

Estos ejemplos usan recursos ya presentes en el repositorio. Para probarlos, guarda cada bloque en un JSON separado dentro de `src/content/projects/`. Retíralos al terminar. Tanto `placeholder` como `seo.noindex` permiten que la ficha siga siendo pública. Para una obra nueva, sustituye slug, datos, textos y archivos. Desactiva ambos indicadores solo cuando se haya aprobado su publicación.

### Ilustración individual

```json
{
  "category": "illustration",
  "year": 2026,
  "cover": {
    "src": "../../assets/projects/casimiro/portada.jpg",
    "alt": {
      "es": "Un pequeño vampiro le habla a un cactus en una maceta. Sobre ellos flotan globos con dibujos de plantas.",
      "en": "A little vampire talks to a potted cactus. Speech bubbles filled with plants float above them."
    }
  },
  "slug": "ejemplo-casimiro",
  "layout": "single",
  "title": {
    "es": "Ejemplo de casimiro",
    "en": "casimiro example"
  },
  "description": {
    "es": "Ilustración digital de un personaje. \n Técnica mixta entre pintura digital, pintura y marcadores acrílicos. ",
    "en": "Digital illustration of a character. \n Mixed-media approach combining digital painting, traditional painting, and acrylic markers."
  },
  "placeholder": true,
  "order": 91,
  "seo": {
    "noindex": true
  }
}
```

### Galería con proceso

```json
{
  "category": "illustration",
  "year": 2026,
  "cover": {
    "src": "../../assets/projects/luciente/portada-01.jpg",
    "alt": {
      "es": "Portada de Luciente. Una figura pequeña se sienta entre árboles bajo luces verdes.",
      "en": "Cover of Luciente. A small figure sits among trees beneath green lights."
    }
  },
  "slug": "ejemplo-luciente",
  "layout": "gallery",
  "title": {
    "es": "Ejemplo de luciente",
    "en": "luciente example"
  },
  "description": {
    "es": "Ilustraciones para el libro infanto-juvenil LUCIENTE. \n Escrito por Hector E. Martinez. \n Publicado por Editorial Rubin, 2026. ",
    "en": "Illustrations for the children’s and young adult book LUCIENTE. \n Written by Hector E. Martinez. \n Published by Editorial Rubin, 2026."
  },
  "placeholder": true,
  "order": 92,
  "seo": {
    "noindex": true
  },
  "gallery": [
    {
      "src": "../../assets/projects/luciente/ilustracion-01.jpg",
      "alt": {
        "es": "Dos figuras al pie de una montaña y una vista de un camión junto a una casa.",
        "en": "Two figures at the foot of a mountain and a view of a truck beside a house."
      },
      "span": "full"
    }
  ],
  "process": [
    {
      "title": {
        "es": "Concept Art",
        "en": "Concept Art"
      },
      "images": [
        {
          "src": "../../assets/projects/luciente/concept-01.jpg",
          "alt": {
            "es": "Bocetos y versión en color del personaje de pelo rizado con botas y bufanda.",
            "en": "Sketches and color design of the curly-haired character with boots and a scarf."
          },
          "span": "half"
        }
      ]
    }
  ]
}
```

### Animación con clip, Vimeo y animatic local

```json
{
  "category": "animation",
  "year": 2026,
  "cover": {
    "src": "../../assets/projects/jijiji/portada.png",
    "alt": {
      "es": "Una figura con remera «Ji Ji Ji» levanta los brazos entre círculos blancos y banderas.",
      "en": "A figure in a “Ji Ji Ji” T-shirt raises both arms among white circles and flags."
    }
  },
  "slug": "ejemplo-jijiji",
  "layout": "video",
  "title": {
    "es": "Ejemplo de jijiji",
    "en": "jijiji example"
  },
  "description": {
    "es": "Proyecto de animación 2D musicalizado con Jijiji.",
    "en": "A 2D animation project set to Jijiji."
  },
  "placeholder": true,
  "order": 93,
  "seo": {
    "noindex": true
  },
  "video": {
    "url": "https://vimeo.com/1236581506?fl=pl&fe=vl",
    "width": 1,
    "height": 1,
    "maxWidth": 650
  },
  "previewVideo": "/previews/web/jijiji.mp4",
  "previewDescription": {
    "es": "El personaje levanta los brazos y baila mientras se aleja entre círculos y banderas.",
    "en": "The character raises both arms and dances away among circles and flags."
  },
  "process": [
    {
      "title": {
        "es": "Animatic",
        "en": "Animatic"
      },
      "video": {
        "src": "/videos/jijiji-animatic.mp4",
        "poster": "/videos/jijiji-animatic.webp",
        "captions": {
          "es": "/videos/jijiji-animatic-es.vtt",
          "en": "/videos/jijiji-animatic-en.vtt"
        },
        "transcript": {
          "es": "Suena música instrumental rítmica, sin diálogo. En dibujos en blanco y negro, una chica dibuja en una mesa junto a una radio. De pronto levanta la cabeza y el pelo le vuela sobre la cara.",
          "en": "Rhythmic instrumental music plays without dialogue. In black-and-white sketches, a girl draws at a table beside a radio. Suddenly she lifts her head and her hair flies across her face."
        },
        "maxWidth": 550
      }
    }
  ]
}
```

## Reemplazar contenido provisional

Identifica los JSON con `"placeholder": true`. Cuando tengas las obras definitivas, puedes crear sus fichas y retirar los JSON provisionales. Si solo quieres quitar una pieza de Home, cambia `featured` a `false`. Antes de retirar una imagen local, comprueba que ninguna otra ficha la use como portada, en su galería o en el proceso. Revisa el orden y la selección de Home tras el cambio.

## Sobre mí y Contacto

- **Autorretrato.** Guarda la ilustración definitiva en `src/assets/about/`. Abre `src/config/profile.ts`, importa el archivo y úsalo en `portrait.src`. Actualiza `portrait.alt.es` y `portrait.alt.en`, y cambia `provisional` a `false` para retirar el pie de imagen provisional.
- **Biografía y perfil.** Edita `biography.es` y `biography.en` con la introducción, experiencia e invitación autorizadas. En `specialties`, `software`, `education` y `awards` usa listas de pares `es`/`en`. En `brands` y `studios` usa objetos con `name` bilingüe. Cuando tengas permiso para mostrar un logotipo, impórtalo como imagen local y asígnalo a `logo` en esa entrada. Las secciones de listas vacías se ocultan.
- **CV.** Puedes guardar el PDF real en `public/cv/` y definir `cv: { es: "/cv/cata-es.pdf" }`. También puedes guardarlo en `src/assets/about/`. En ese caso, impórtalo al comienzo de `src/config/profile.ts`, por ejemplo `import cvEs from '../assets/about/cv-cata-es.pdf?url';`. Añade `cv: { es: cvEs }` al objeto `profile`. Para inglés define `en` con el PDF correspondiente. Cada idioma muestra el enlace solo si tiene un archivo configurado.
- **Contacto.** El correo y las redes salen de `src/config/social.ts`. Si más adelante se incorpora una ilustración decorativa en Contacto, impórtala en `src/config/profile.ts` y configúrala en `contactIllustration` con `src` y `alt` bilingüe. Usa textos alternativos vacíos si la ilustración cumple una función exclusivamente decorativa.

### Configurar Formspree

1. En el panel de Formspree, abre el formulario con ID `xwlbebkz`. Verifica que las notificaciones de correo de ese formulario estén habilitadas y que `catahuesos@gmail.com` sea el destinatario confirmado.
2. El endpoint actual es `https://formspree.io/f/xwlbebkz` y está configurado en `src/config/contact.ts`. Para usarlo tal cual no hace falta crear un archivo de entorno.
3. Para reemplazar el endpoint en desarrollo, copia `.env.example` a `.env` y escribe `PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/xwlbebkz` o la URL real del formulario que lo reemplace. Reinicia Astro o vuelve a compilar. En Cloudflare Pages, define la misma variable pública en la configuración de compilación del entorno deseado y genera un nuevo despliegue.
4. Para deshabilitar el formulario, define `PUBLIC_FORMSPREE_ENDPOINT=` y vuelve a compilar. Un valor inválido también lo deshabilita. Si quitas por completo la variable, Astro usa el endpoint de `src/config/contact.ts`.
5. El formulario envía por POST y utiliza el campo antispam `_gotcha` que reconoce Formspree. Con JavaScript, muestra la respuesta en la página y cancela la espera a los 20 segundos. Un error conserva los datos para el reintento. Sin JavaScript, un endpoint válido recibe un envío HTML normal. El campo `email` contiene la dirección para responder a quien escribe. Usa solo el endpoint público en la configuración del sitio. Las credenciales de la cuenta se administran en Formspree.

Para comprobar la interfaz sin enviar correos reales, intercepta las peticiones al endpoint en tu navegador de pruebas y devuelve respuestas de éxito y de error. Un envío real requiere autorización.

## Compilación y vistas previas

En Cloudflare Pages se usa Node.js 24, `npm run build` y el directorio `dist`. Mantén `SITE_ENV=preview` y `SITE_URL` vacío durante la edición. El origen HTTPS definitivo se reserva para `SITE_ENV=production` en `main`. Las vistas previas omiten el sitemap y las etiquetas canónicas. Revisa la [lista de publicación](calidad-tecnica-6.4.md#10-riesgos-residuales-y-tareas-pendientes) antes de configurar la indexación. Las variables públicas y los archivos de la web son visibles para los visitantes.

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
