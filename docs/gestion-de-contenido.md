# Guía de gestión de contenido

## Publicar o actualizar una obra

1. Guarda la imagen de portada y las imágenes adicionales en `src/assets/projects/`. Puedes usar una subcarpeta por obra. Usa nombres simples como `mi-obra-portada.webp`.
2. Crea un archivo JSON en `src/content/projects/`. Puedes duplicar uno de los ejemplos de esta guía y cambiar sus datos. Astro publica todas las entradas válidas de esa carpeta.
3. Completa los campos obligatorios.

   | Campo | Qué poner |
   | --- | --- |
   | `slug` | Un identificador único en minúsculas, con números y guiones si hacen falta, como `mi-obra`. Produce `/proyecto/mi-obra/` y `/en/project/mi-obra/`. Consérvalo al editar una obra publicada para mantener sus enlaces. |
   | `title` y `description` | Un objeto con `es` y `en`, cada uno con su texto. Usa un título breve y una descripción concreta de la pieza. |
   | `category` | `illustration` para ilustración, `animation` para animación o `experiments` para trabajos experimentales. Obras permite filtrar por categoría. Animación muestra la segunda categoría automáticamente. |
   | `year` | El año como número entero. |
   | `cover` | Un objeto con `src`, la ruta relativa al JSON, y `alt` con `es` y `en`. Desde la carpeta principal de proyectos la ruta suele empezar con `../../assets/projects/`. |
   | `order` | Un entero igual o superior a cero. Los números menores van primero tanto en Obras como en la selección de Home y en los enlaces entre fichas. |

4. Describe en `alt.es` y `alt.en` lo que aporta la imagen, por ejemplo «Un zorro mira la luna entre helechos». Evita repetir el título o usar el nombre del archivo. Añade `caption` bilingüe si necesitas un texto visible debajo de la pieza.
5. Para mostrar una obra en Home, usa `"featured": true`. La selección sigue `order`. Con `"featuredVariant": "narrow"` o `"wide"` eliges su ancho relativo en escritorio. Al omitirlo, los anchos se alternan. En móvil, las obras se disponen en una columna.
6. Elige la presentación con `"layout": "single"`, `"gallery"` o `"video"`. Si omites el campo, la ficha elige video cuando hay uno, galería cuando hay imágenes adicionales, o imagen individual.
7. En la terminal del proyecto ejecuta `npm ci` y luego `npm run dev`. Revisa la ficha en ambos idiomas y usa `npm run check` y `npm run build` antes de publicar.

## Imágenes y video

- **Portadas e imágenes.** WebP, JPEG o PNG son buenas opciones. Para una imagen que se muestre grande, usa como referencia entre 1400 y 2200 px en el lado largo. Ajusta la compresión al nivel de detalle. Astro genera versiones WebP de distintos tamaños. Conserva la relación de aspecto original.
- **Galerías y proceso.** Agrega imágenes a `gallery` con los mismos campos básicos que `cover`. `span: "full"` hace que una imagen ocupe ambas columnas en escritorio y `span: "half"` le asigna una columna. En una ficha Single, `cover.span: "full"` extiende la portada. En `process`, cada sección acepta un título bilingüe y debe tener una descripción bilingüe, `images` o ambas.
- **Vimeo.** Cuando tengas el video oficial de la obra, agrega `video.url` con la URL HTTPS que te dio Vimeo. Se admiten enlaces públicos, enlaces no listados con su hash y enlaces de `player.vimeo.com`. Si el video tiene otra proporción, indica `video.width` y `video.height` como enteros positivos. El reproductor usa 16:9 por defecto. En Vimeo, verifica que el dominio del portfolio esté habilitado para insertar el video.
- **Video local completo.** Coloca el MP4 en `public/videos/`. Usa `video.src` con una ruta como `/videos/mi-obra.mp4` y `video.captions` con las rutas a subtítulos WebVTT para `es` y `en` (por ejemplo, `/videos/mi-obra-es.vtt` y `/videos/mi-obra-en.vtt`).
- **Previsualizaciones.** Coloca un MP4 (H.264) o WebM (VP8 o VP9) en `public/previews/` y agrega `"previewVideo": "/previews/mi-obra.webm"`, con la extensión del archivo que exportaste. Como referencia, una duración de 2 a 6 segundos, 480 a 720 px de ancho y un peso inferior a 2 MB ayudan a que arranque rápido. Exporta el clip sin pista de audio y conserva una portada estática para la tarjeta. El clip se carga cuando el visitante pasa el mouse con un dispositivo compatible.
- **Campos adicionales.** `client` admite el nombre del cliente, `tools` una lista de herramientas y `credits` una lista de objetos con `name` y `role` bilingüe. `placeholder: true` identifica material provisional.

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

Esta ficha es válida mientras se espera el video. Muestra el fotograma provisional en lugar del reproductor. Añade el objeto `video` al recibir la URL de la obra, siguiendo la sección de Vimeo.

```json
{
  "slug": "ejemplo-animacion",
  "title": {
    "es": "Una casa a la deriva",
    "en": "A house adrift"
  },
  "description": {
    "es": "Un fotograma conceptual para una animación ficticia sobre una casa que flota.",
    "en": "A concept frame for a fictional animation about a floating house."
  },
  "category": "animation",
  "year": 2026,
  "layout": "video",
  "cover": {
    "src": "../../assets/projects/casa-a-la-deriva.webp",
    "alt": {
      "es": "Una casa azul flota entre olas estampadas bajo un sol naranja.",
      "en": "A blue house floats amid patterned waves beneath an orange sun."
    }
  },
  "featured": false,
  "placeholder": true,
  "order": 30
}
```

## Reemplazar contenido provisional

Identifica los JSON con `"placeholder": true`. Cuando tengas las obras definitivas, puedes crear sus fichas y retirar los JSON provisionales. Si solo quieres quitar una pieza de Home, cambia `featured` a `false`. Antes de retirar una imagen local, comprueba que ninguna otra ficha la use como portada, en su galería o en el proceso. Revisa el orden y la selección de Home tras el cambio.

## Sobre mí y Contacto

- **Autorretrato.** Guarda la ilustración definitiva en `src/assets/about/`. Abre `src/config/profile.ts`, importa el archivo y úsalo en `portrait.src`. Actualiza `portrait.alt.es` y `portrait.alt.en`, y cambia `provisional` a `false` para retirar el pie de imagen provisional. La ilustración actual muestra herramientas de trabajo.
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
