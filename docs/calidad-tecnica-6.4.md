# Fase 6.4 — Calidad técnica, seguridad y mantenimiento

## 1. Estado inicial y final de T1–T6

La base verificada fue `main` en `ad18bc6`. Su historial incluye la [auditoría](auditoria-tecnica.md) (#12), [carruseles](optimizacion-rendimiento-6.1a.md) (#13), [imágenes y visor](optimizacion-rendimiento-6.1b.md) (#15), [multimedia](optimizacion-rendimiento-6.1c.md) (#16), [SEO](seo-6.2.md) (#17) y [accesibilidad](accesibilidad-6.3.md) (#18).

| Hallazgo | Al iniciar 6.4 | Resultado |
| --- | --- | --- |
| T1 | Cuatro paquetes señalados por npm. Sharp ya generaba tarjetas sociales. | Riesgo de compilación documentado. Sigue pendiente una corrección compatible. Tarjetas idénticas. |
| T2 | Astro comprobaba imágenes y tipos. Había controles parciales de slugs, Vimeo y origen SEO. | Comprobación local de archivos, traducciones y configuración en cada sincronización. Errores separados de avisos editoriales. |
| T3 | Ya funcionaban la carga progresiva, las portadas ante fallos de clips y la validación accesible del formulario. Faltaba recuperación en el visor y al perder el módulo de carrusel. | Alternativas localizadas, navegación nativa, enlace al reel en Inicio y tiempo de espera de contacto. Pendiente reproducción externa real. |
| T4 | Había instrucciones contradictorias sobre destacados, interacción móvil, HOY y recursos de ejemplo. | Guías alineadas y tres ejemplos compilados en ambos idiomas. |
| T5 | El marco dependía de Luciente y se calculaba en dos componentes. | Proporciones explícitas independientes del catálogo y geometría verificada. |
| T6 | 6.1B ya había separado la descarga de imágenes. El diálogo aún calculaba coordenadas y gestionaba el arrastre. | Extracción acotada, limpieza de código e inventario. Se conservaron los originales. |

## 2. Dependencias y avisos de seguridad

Node 24.22.3 en la línea de `.node-version` y npm 11.19.1. El árbol instalado contiene Astro 7.4.14 (directa), SVGO 4.1.0 (transitiva), css-select 6.0.0 y css-what 7.0.0 (transitivas). SVGO llega a css-what directamente y por css-select. Los cuatro paquetes que señala npm corresponden a **tres avisos moderados** de css-what.

| Aviso consultado | Intervalo afectado | Exposición en este proyecto |
| --- | --- | --- |
| [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | ≥3.0.0 y <8.1.0 | Si se analizan y reemiten selectores no confiables, los delimitadores pueden alterar el CSS generado. Revisar el origen de los SVG y su salida optimizada. |
| [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) | ≥2.0.0 y <8.1.0 | El análisis de selectores muy anidados puede agotar la pila e interrumpir el procesamiento local. |
| [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) | ≥3.0.0 y <8.1.0 | La serialización de estructuras muy profundas también puede interrumpir el procesamiento. |

Los tres casos conciernen al procesamiento de recursos durante desarrollo o compilación. Las imágenes del catálogo actual son JPEG y PNG. El sitio estático no ejecuta SVGO ante entradas del visitante. El riesgo aumentaría al incorporar SVG o selectores de terceros. Revisar las contribuciones, evitar procesar recursos sin verificar y limitar el acceso al servidor de desarrollo.

La primera corrección de los tres avisos es css-what 8.1.0. Tanto SVGO 4.1.0 como css-select 6 requieren la serie 7. Astro 7.5.2 aún declara SVGO ^4.1.0. Subir solo css-select a 7 dejaría la ruta directa de SVGO y excedería su rango. Se descartaron forzar una versión mayor fuera de contrato y la degradación a Astro 5.15.9 sugerida por npm. Se mantuvo el árbol de ejecución. Se añadió únicamente el tipado de desarrollo `@types/node@24.19.5` con `undici-types@7.24.6` para comprobar las API de archivos y rutas con TypeScript 6.

Sharp 0.35.6 se comparte con Astro. La ruta `src/pages/social/[name].jpg.ts` consulta en ejecución la propiedad no enumerable `fsPath` de las imágenes de Astro 7 y usa el logo público para la tarjeta general. Al actualizar Astro hay que volver a comprobar el acceso al archivo y comparar las diez salidas, incluidas las portadas individuales.

## 3. Validaciones de contenido incorporadas

`npm run validate:content` ejecuta `astro sync`. La configuración de la colección comprueba los JSON antes de que la caché o una colisión de identificadores oculten entradas. El identificador interno usa la ruta del archivo. Las URL públicas mantienen el slug. La colección reutiliza el esquema con `image()` y se conserva la protección de duplicados de `getProjects`. La comprobación funciona sin solicitudes externas.

**Impiden compilar** los errores de JSON, campos obligatorios ausentes, textos vacíos tras recorte, traducciones incompletas, slugs inválidos o repetidos, SEO de proyecto inválido, origen de producción inválido, enlaces de video no admitidos, correo o redes inválidos y dimensiones incorrectas. Se comprueban también biografía, listas, textos alternativos y CV. Se admite la ilustración decorativa de contacto con ambas alternativas vacías.

Los archivos deben existir, tener contenido y pertenecer al directorio permitido incluso después de resolver enlaces simbólicos. Las imágenes se resuelven desde el JSON dentro de `src/assets/projects`. Se verifican videos, previsualizaciones, pósteres y pistas de `public`, también en secciones de proceso. Se rechazan recorridos de directorios y rutas públicas ambiguas o codificadas. Para WebVTT se exige cabecera y al menos una línea de tiempos reconocible. Para CV se admite PDF público o importado desde `src/assets/about`. La validación de existencia y formato básico deja la revisión del contenido, la sincronía y los derechos al equipo editorial.

Los diagnósticos agrupan archivo, slug disponible y campo, por ejemplo `src/content/projects/obra.json (obra) · video.captions.en`. En duplicados se identifica también el otro archivo.

**Avisan sin bloquear** el retrato provisional, las fichas con `placeholder`, un diseño de video sin video, un clip sin descripción y un MP4 sin pistas. Revisar el audio y la necesidad de subtítulos. Una ficha provisional sigue siendo pública aunque se marque `noindex`. Si se omite la variable de Formspree se usa el valor de configuración. Una cadena vacía deshabilita los envíos y un valor no vacío inválido además genera un aviso.

## 4. Recuperación ante fallos

- **Visor.** Se decodifica la mejora antes de sustituir la imagen. Cada vista recuerda las URL fallidas y su última variante válida. Ante un error inicial se comprueba la variante solicitada y se admite una alternativa adicional. Las respuestas tardías se descartan al cambiar de vista. Agotadas las opciones, se anuncia el fallo en ES o EN, se enlaza el original y se mantienen navegación y cierre. El original también puede fallar si se perdió la conexión.
- **Carruseles.** Si falta la marca de inicialización al completar el DOM o tras cuatro segundos, un script independiente revela las portadas cercanas mediante IntersectionObserver. Se conserva el desplazamiento nativo y los indicadores esperan al módulo. El HTML mantiene el caso sin JavaScript. Si una política bloquea todos los scripts con JavaScript habilitado, también puede bloquear esta recuperación.
- **Video.** Inicio, Animación y las fichas con Vimeo ofrecen acceso al original. Se conserva el permiso de pantalla completa en `allow` y se retira el atributo duplicado. El evento de carga del marco no acredita reproducción. Se revisó y conservó la recuperación de clips de 6.1C.
- **Contacto.** AbortController cancela a los 20 segundos incluso sin AbortSignal.timeout. Se limpia el temporizador, se puede reintentar y solo el éxito restablece el formulario. Continúan los mensajes accesibles y el POST HTML sin JavaScript.

## 5. Refactorizaciones realizadas y justificación

El marco móvil tiene ancho/alto de 2617/3708. La altura común de escritorio usa la inversa redondeada a 1,417 para conservar el cálculo previo. Se comparten el 86 % de ancho de tarjeta y los umbrales de Inicio (768 px) e Ilustraciones (640 px) entre tamaños de imagen y script, coordinados con CSS. Se eliminaron variables sin uso y la búsqueda de una obra concreta. El posicionamiento relativo de la tarjeta contiene la etiqueta accesible del material provisional y evita un desbordamiento detectado con dos destacados.

El cálculo de zoom anclado y el arrastre con mouse pasan a `lightbox-viewport.ts`. Gestos, animación, navegación y ciclo de vida siguen juntos en el diálogo porque comparten estado y cancelaciones. Se centralizó la carga del módulo de carrusel en el componente de indicadores y se retiraron opciones y traducciones redundantes del reel.

## 6. Archivos modificados

| Área | Archivos |
| --- | --- |
| Entorno | `astro.config.mjs`, `package.json`, `package-lock.json` |
| Contenido | `src/content.config.ts`, `src/lib/project-schema.ts`, `src/lib/validate-content.ts`, `src/lib/vimeo.ts` |
| Galerías | `src/lib/gallery.ts`, `src/components/FeaturedGallery.astro`, `src/components/ProjectGrid.astro`, `src/components/CarouselIndicators.astro`, `src/scripts/illustration-carousel.ts`, `src/styles/global.css` |
| Visor y textos | `src/components/project/ProjectLightbox.astro`, `src/scripts/lightbox-images.ts`, `src/scripts/lightbox-viewport.ts`, `src/styles/project.css`, `src/lib/i18n.ts` |
| Multimedia y contacto | `src/layouts/HomePage.astro`, `src/components/Showreel.astro`, `src/components/VimeoPlayer.astro`, `src/scripts/contact-form.ts` |
| Guías | `.env.example`, `AGENTS.md`, `README.md`, `docs/gestion-de-contenido.md`, `docs/calidad-tecnica-6.4.md` |

## 7. Inventario de recursos sin referencias

Se cotejaron las referencias de colección, configuración y componentes con los recursos locales. Que un archivo carezca de enlaces internos no descarta su uso externo.

| Archivo | Bytes | Clasificación |
| --- | ---: | --- |
| `src/assets/projects/contodoestepanico/portada-01.jpg` | 2 857 138 | Original de reserva aparente |
| `src/assets/projects/hoy/portada.jpg` | 3 291 813 | Original de reserva aparente |
| `public/previews/contodoestepanico.mp4` | 5 124 233 | Fuente del clip web |
| `public/previews/jijiji.mp4` | 701 165 | Fuente del clip web |
| `public/previews/ninas.mp4` | 5 722 726 | Fuente del clip web |

Los tres MP4 fuente se copian a la distribución por estar en `public` aunque las tarjetas usan los tres derivados de `public/previews/web/` (2 869 329 bytes en total). No se identificaron derivados de distribución sobrantes ni material confirmado como pendiente de publicación. Consultar con Cata el destino de las reservas y los posibles enlaces externos antes de mover nada. Se conservaron los cinco archivos.

## 8. Documentación actualizada

El README y las convenciones describen el flujo de validación, las rutas bilingües, seis destacados como máximo, carruseles, interacción táctil y teclado. La [guía de contenido](gestion-de-contenido.md) cubre altas, edición, orden, retirada, accesibilidad y SEO. Distingue las variantes que Astro produce automáticamente de los clips, MP4, pósteres y pistas que se preparan manualmente. Incluye ejemplos completos con archivos existentes. `.env.example` diferencia el formulario omitido del deshabilitado y separa vistas previas de producción. Se conservaron los informes y las métricas históricas.

## 9. Resultados de las pruebas

### Compilación y datos

| Comprobación | Resultado |
| --- | --- |
| `npm ci` | Instalación limpia de 284 paquetes. |
| `npm run validate:content` | 9 proyectos y configuración válidos. |
| `npm run check` | 63 archivos, 0 errores, 0 advertencias y 0 sugerencias. |
| `npm run build` | 29 páginas y 484 operaciones de imagen. Compilación limpia y repetición final con caché correctas. |
| `npm audit` | Código 1. Cuatro moderadas antes y después, sin altas ni críticas. Véase el apartado 2. |

- **Rechazos esperados.** Los tres comandos de sincronización, comprobación y compilación rechazaron un conjunto temporal de 17 JSON con archivos ausentes, pistas inválidas, traducción incompleta, texto en blanco, SEO incorrecto, Vimeo inválido, slugs repetidos o mal formados y rutas externas, codificadas o con enlaces simbólicos fuera del directorio. En copias aisladas fallaron también CV inexistente, biografía vacía, correo, redes, reel, altura y orígenes SEO incorrectos.
- **Casos válidos.** Se probaron CV importado y público, formulario deshabilitado o mal configurado y avisos de material provisional. Los tres ejemplos de la guía y el fragmento SEO compilaron en una copia con 12 proyectos y 35 páginas. Se verificó la exclusión de fichas marcadas con noindex del sitemap. No se incorporaron datos de prueba al catálogo.
- **SEO.** Producción local simulada con `SITE_ENV=production SITE_URL=https://portfolio.test npm run build`. Se verificaron 28 páginas indexables con títulos y descripciones únicos, 2 138 referencias internas, canonical, reciprocidad ES/EN y x-default, sitemap, JSON-LD y 404 no indexable. Los diez JPEG de 1200 × 630 suman 498 340 bytes e igualan byte por byte a la base. La configuración inicial y una rama de vista previa simulada que heredaba variables de producción mantuvieron noindex y omitieron el sitemap.

### Regresión en navegador

Se usó la salida estática compilada, Playwright y Chromium 156 en Linux. Los tamaños móviles y el tacto se emularon. Se interceptaron los servicios externos.

- En Inicio e Ilustraciones se probaron controles, enlaces y navegación. Al retirar solo el módulo de carrusel en Inicio ES e Ilustraciones EN a 390 px se descargaron 3 de 6 portadas al principio y las 6 al desplazarse, sin indicadores inactivos visibles.
- En copias sin Luciente y con otros órdenes, proporciones y destacados se comprobaron conjuntos de 1, 2, 3 y 5 obras a 320 y 1440 px, además del conjunto habitual de 6. Se repitieron los casos tras corregir el desbordamiento de etiquetas provisionales.
- En Casimiro ES y Luciente EN se simularon WebP corruptos. Apareció el enlace al original, sin ciclo de solicitudes tras redimensionar. La flecha avanzó a una imagen válida y Escape devolvió el foco. El fallo inducido de la mejora de Luciente conservó la variante de 360 px y produjo un único intento de esa mejora.
- Se comprobaron doble toque, pinza hasta 4×, desplazamiento, cancelación, navegación circular, zoom por pasos, arrastre con mouse y controles en ventanas pequeñas y de escritorio. Se recorrieron menú, teclado, historial y transiciones ES/EN con movimiento normal y reducido.
- En clips se probaron interacción táctil, teclado, pausa, preferencias, fallo de red y rechazo de reproducción. Se comprobó el video local de Jijiji con pistas ES/EN. En Vimeo se revisaron título, proporción, carga diferida, permisos y enlaces. El entorno respondió 403 al acceso externo y no permitió confirmar la reproducción.
- Contacto ES/EN conservó los datos y permitió reintentar ante desconexión, respuesta 422 y espera agotada (reloj acelerado). Se simuló éxito 200 y se revisó el POST sin JavaScript. No se enviaron mensajes reales.
- axe-core 4.14.1 registró 0 infracciones en 11 análisis de 7 rutas y estados interactivos. Quedaron resultados indeterminados de contraste en títulos, menú y control de reducción, y de correspondencia entre símbolo y nombre accesible de ese control. Requieren inspección manual. Los resultados automáticos no certifican conformidad WCAG.

### Geometría y rendimiento

Se compararon Inicio e Ilustraciones con la base a 320, 390, 430, 640, 768, 1024, 1440 y 1920 px. Se usó DPR 2 por debajo de 640 y 1 en los demás casos. En los 16 pares la diferencia máxima de posición y tamaño de listas, portadas, tarjetas y marco del reel fue 0 px. Coincidieron URL, cantidad y bytes de WebP iniciales. A 390 px fueron tres por página, 149 428 bytes en Inicio y 180 684 en Ilustraciones. Se repitieron 390 y 1440 px con la última corrección de posición. El enlace recuperado ocupa una línea debajo del reel.

Lighthouse 13.8.0, perfil móvil local, una ejecución por ruta y versión, Vimeo bloqueado en ambas. Las mediciones corresponden a la revisión previa al ajuste de posición de etiquetas provisionales. Todos los resultados de accesibilidad fueron 100/100.

| Ruta | Rendimiento base → 6.4 | LCP base → 6.4 | CLS base → 6.4 |
| --- | --- | --- | --- |
| `/` | 100 → 100 | 1,8 → 1,7 s | 0 → 0 |
| `/en/illustrations/` | 99 → 100 | 2,0 → 1,8 s | 0 → 0 |
| `/proyecto/luciente/` | 100 → 100 | 1,7 → 1,7 s | 0,008 → 0,008 |

La muestra no indica una regresión. La variabilidad de una pasada local impide atribuir las pequeñas diferencias de tiempo a los cambios.

## 10. Riesgos residuales y tareas pendientes

**Seguridad actual.** En los archivos versionados revisados no se detectaron credenciales privadas. El identificador de Formspree, correo y enlaces son públicos. Mantener los secretos fuera de `PUBLIC_*`, JSON y archivos distribuidos. Astro escapa las interpolaciones de contenido. Los mensajes dinámicos usan texto y la inserción de JSON-LD serializa los datos y escapa `<` para impedir cierres de script. Se revisaron los enlaces externos en pestaña nueva con `noopener noreferrer`, la restricción de Formspree y la normalización de Vimeo por HTTPS.

**Mantenimiento.** Vigilar versiones compatibles de SVGO, css-select y Astro. Cuando admitan css-what corregido, repetir instalación limpia, auditoría, compilación y comparación de tarjetas. Antes de publicar, comprobar Vimeo real y pantalla completa, dispositivos físicos Android/iOS, tecnologías de asistencia y los resultados manuales pendientes de axe. La matriz exhaustiva y la automatización permanente quedan para 6.5.

**Preparación de la fase 7.** No se modificaron Cloudflare, DNS ni servicios externos.

1. Probar primero `Content-Security-Policy-Report-Only` en una vista controlada. Evaluar `default-src 'self'`, `base-uri 'self'`, `object-src 'none'`, scripts y estilos propios con hashes de contenido en línea regenerados en cada compilación, incluido el rescate de carruseles. Revisar estilos dinámicos y la necesidad de permitir incrustar el sitio mediante `frame-ancestors`.
2. Verificar `frame-src https://player.vimeo.com`, `connect-src 'self' https://formspree.io`, `form-action https://formspree.io` y sus redirecciones, `img-src 'self' data:`, fuentes y medios propios. Comprobar el formulario con y sin JavaScript, el visor y Vimeo antes de aplicar restricciones.
3. Evaluar `Referrer-Policy: strict-origin-when-cross-origin` con la privacidad por dominio de Vimeo y `X-Content-Type-Options: nosniff` tras verificar MIME de scripts, estilos, fuentes, imágenes, MP4 y WebVTT.
4. Confirmar el dominio HTTPS y la rama principal antes de activar producción. Proteger las vistas privadas con control de acceso. El bloqueo global en robots.txt puede impedir al rastreador leer noindex en HTML o en X-Robots-Tag. En páginas públicas que deban quedar fuera del índice, permitir que se lea esa directiva. Verificar en el alojamiento final robots, cabeceras, canónicas y sitemap por entorno.
