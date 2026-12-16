# Fase 6.2 · SEO, metadatos y posicionamiento

## Diagnóstico y alcance

La [auditoría](auditoria-tecnica.md#5-resultados-de-seo) encontró 28 páginas con título, descripción y un H1, pero ninguna canonical, 84 enlaces de idioma relativos, SEO 91 en Lighthouse y ausencia de sitemap, robots, tarjetas sociales, JSON-LD y página de error propia. La base `cc60b0f` ya incorporaba los PR #13, #15 y #16. Se preservaron los criterios de [carruseles](optimizacion-rendimiento-6.1a.md), [fichas y visor](optimizacion-rendimiento-6.1b.md) y [multimedia](optimizacion-rendimiento-6.1c.md).

| Hallazgo | Implementación | Archivos principales |
|---|---|---|
| S1 | Origen validado al compilar, canonical por idioma y alternativos completos | `astro.config.mjs`, `.env.example`, `src/layouts/BaseLayout.astro`, `src/components/Metadata.astro` |
| S2 | Robots y sitemap estáticos con el mismo mapa de rutas ES/EN y colección de fichas | `src/pages/[file].ts` |
| S3 | Metadatos, tarjetas, textos SEO y datos estructurados | `src/components/Metadata.astro`, `src/layouts/ProjectPage.astro`, `src/lib/i18n.ts`, `src/content.config.ts`, `src/content/projects/*.json`, `src/pages/social/[name].jpg.ts`, `package.json`, `package-lock.json` |
| S4 | Página de error bilingüe con seis enlaces, independiente de JavaScript | `src/pages/404.astro` |

También se actualizaron el [README](../README.md) y la [guía de contenido](gestion-de-contenido.md). Se conservaron slugs, encabezados visibles y las cuatro reglas 301 de `public/_redirects`.

## Dominio y Cloudflare Pages

No se conoce el dominio definitivo. No se modificó Cloudflare. En Pages, dentro de la configuración del proyecto, revisar la rama de producción, el comando `npm run build`, Node 24 y el directorio `dist`. En **Variables and Secrets** separar estos valores por entorno y volver a compilar después de cambiarlos.

| Entorno | Variables | Salida |
|---|---|---|
| Desarrollo, Preview o sin origen | `SITE_ENV=preview`, `SITE_URL` vacía o ausente | HTML con `noindex`, rastreo bloqueado en robots, sin sitemap ni datos que anuncien URLs públicas |
| Production, rama `main` | `SITE_ENV=production` y `SITE_URL` con el origen HTTPS confirmado | Canonical, alternativos, tarjetas, JSON-LD, robots permisivo y sitemap absoluto |
| Obra con `seo.noindex` | Aun en producción | Dos fichas públicas con `noindex`, fuera del sitemap |
| Error | Todos | `404.html` con `noindex`, sin canonical ni entrada en el sitemap |

El origen admite una barra final. Se rechazan rutas, credenciales, parámetros, puertos no estándar, IP, localhost y hosts temporales de Pages. Una URL inválida en producción detiene el build. Sin URL se mantiene la salida no indexable. Con las variables de Pages presentes se exige además `CF_PAGES_BRANCH=main`. Si se cambia la rama de producción habrá que ajustar esa condición. El despliegue de producción puede servir los mismos archivos en varios hosts. Al publicar, redirigir los alias y el host temporal al elegido sin afectar las vistas previas. Robots no es un mecanismo de privacidad ni garantiza que un buscador elimine una URL conocida. Confirmar también las cabeceras de las previews.

Para reproducir la salida indexable **solo en una terminal local**, se usó el dominio reservado de prueba siguiente. No subir ese `dist` ni guardar ese valor en Pages. La configuración de Pages rechaza el sufijo `.test`.

```sh
npm ci
npm run check
SITE_ENV=production SITE_URL=https://portfolio.test npm run build
npm run preview
```

Sin esas variables, `npm run build` vuelve a generar la versión no indexable. Las rutas absolutas apuntan al origen configurado, aunque la inspección se haga contra el servidor local.

## Estrategia de metadatos

- Cada página indexable declara su propia URL con barra final. Las alternativas ES y EN se enlazan en ambos sentidos y `x-default` apunta a ES. El nombre de la obra y la disciplina se combinan con la marca salvo que haya un título SEO específico. La descripción se normaliza sin alterar el cuerpo de la ficha. Los textos cortos y largos de Pánico y Niñas recibieron extractos independientes.
- Se eligió una ruta estática nativa de Astro en lugar de incorporar otra integración. Las cinco secciones y la colección ordenada se resuelven con `pageUrl` para ambos idiomas. El archivo XML excluye redirecciones, fichas marcadas y errores. No declara fechas de modificación. Una sección nueva requiere añadirla al listado de secciones, una obra nueva se incorpora sola.
- Open Graph utiliza `website`, `es_AR` y `en_US` como convenciones de idioma para compartir. Las tarjetas de X usan `summary_large_image`. Un JPEG de 1200 × 630 por obra se comparte entre ambos idiomas con texto alternativo localizado. Sharp centra el arte completo sobre el fondo crema sin ampliarlo. El logo es la alternativa general. Se declaró para compilación la misma versión de Sharp que ya figuraba en el lockfile de Astro, sin actualizar paquetes. La lectura del archivo local depende de `fsPath` en los activos de Astro 7 y se debe comprobar al actualizar Astro.
- El grafo incluye WebSite, Person y una página localizada. Sobre mí usa ProfilePage con la artista como entidad principal. Se reutilizan la presentación del perfil y las URL sociales. VisualArtwork identifica ilustraciones y CreativeWork las demás obras. Cata figura como participante y se admiten los créditos registrados, sin presumir autoría exclusiva. No se declara VideoObject por falta de fechas de publicación y miniaturas de video verificadas para todas las obras. Se conserva el crédito de guion de Nuria Mattos en el extracto de Niñas.

## Nuevos proyectos y revisión editorial

Una obra con slug `mi-obra` y los campos obligatorios habituales genera `/proyecto/mi-obra/`, `/en/project/mi-obra/` y `/social/work-mi-obra.jpg`. La ficha Luciente demuestra la alternativa automática sin objeto SEO. Para reemplazar solo el extracto, usa `seo.description` con las dos traducciones. La [guía](gestion-de-contenido.md#metadatos-opcionales-de-una-obra) incluye un ejemplo completo y explica `seo.image` y `seo.noindex`.

Se cotejaron los 57 registros de imagen de los nueve proyectos, incluidas portadas y series de proceso. Se corrigió «Full ilustration» en HOY. En los siguientes casos falta criterio editorial de la artista para precisar la descripción o confirmar los matices de traducción.

| Proyecto | Revisión propuesta |
|---|---|
| Casimiro | Diferenciar boceto y estudio del personaje. Confirmar si el título público debe seguir siendo «Ilustración infantil». |
| Con todo este pánico | Distinguir los estudios, fondos, personajes y viñetas de storyboard que repiten el mismo texto. |
| Jijiji | Identificar el fotograma de portada y explicar qué diferencia los tres estudios numerados. |
| Luciente | Revisar la equivalencia inclusiva de «Une niñe» y «A small kid» y diferenciar las láminas numeradas y los estudios. |
| Vampirxs | Confirmar el título traducido «Vampires» y reemplazar los ordinales de serie por detalles pertinentes. |
| Rebélate | Confirmar qué rasgos distinguen el boceto y la versión final. |
| HOY | Complementar «Ilustración completa» y las dos referencias por orden de aparición. |
| Niñas | Identificar el fotograma y los cuatro estudios sin atribuir acciones ni intenciones no documentadas. |
| Sketchbook | Precisar «Un personaje» y las cuatro imágenes numeradas. |

No se modificaron títulos visibles, nombres propios ni traducciones artísticas dudosas. El análisis exhaustivo de alternativas y contexto accesible queda para 6.3.

## Validación local

- Node 24 y Astro estático. `npm ci` completado, `npm run check` con 59 archivos y cero diagnósticos, `npm run build` con 28 páginas de contenido y `404.html`.
- En el build de prueba con origen se analizaron los 28 HTML de contenido. Hubo 28 títulos y 28 descripciones distintos, un H1 por página sin saltos de nivel, 28 canonical propias y 84 alternativos recíprocos. El conjunto de 28 URL del sitemap coincidió exactamente con las canonical. Se resolvieron 2 142 referencias internas de navegación y recursos, incluidos fragmentos y candidatos responsive. Se comprobó la exclusión de la 404 y sus seis destinos.
- Se analizaron los 28 bloques JSON-LD y se cotejaron URL e idioma. Se verificaron etiquetas sociales, títulos, extractos, imágenes y dimensiones. Los diez JPEG sumaron 498 340 bytes en disco. Durante la navegación sin JavaScript no hubo solicitudes a `/social/`.
- En una simulación de rama de Preview con las variables de producción presentes y en un build sin origen se comprobó la ausencia de sitemap, el bloqueo en robots y la exclusión de indexación. Se probaron también orígenes inválidos. Dos entradas temporales verificaron el alta automática sin SEO adicional y la exclusión explícita de una obra. El sitemap subió de 28 a 30 URL y volvió a 28 al retirar los datos de prueba.
- Chromium en Linux, sin JavaScript, recorrió las 28 páginas a 390 px. Se probaron la 404, Inicio, Animaciones en inglés y Luciente en 320, 390, 430, 768, 1024, 1440 y 1920 px sin desbordamiento horizontal. Con JavaScript se probaron carruseles, transiciones, cambio de idioma, historial, apertura del visor, zoom, arrastre, flechas, Escape, retorno de foco, reproducción de vistas previas y animatic local. Los recorridos de navegación se completaron en 390 y 1440 px sin errores nuevos.
- Lighthouse móvil sobre el build con origen, una pasada por ruta en la última serie. Vimeo bloqueado como en las mediciones de rendimiento anteriores. Las diferencias pequeñas entre mediciones de laboratorio no permiten atribuir cambios de rendimiento al SEO.

| Ruta | SEO | Rendimiento |
|---|---:|---:|
| `/` | 100 | 100 |
| `/en/` | 100 | 100 |
| `/ilustraciones/` | 100 | 99 |
| `/en/animation/` | 100 | 99 |
| `/proyecto/luciente/` | 100 | 100 |
| `/en/project/jijiji/` | 100 | 100 |

## Límites y publicación pendiente

Estas pruebas comprueban la salida estática. No prueban indexación, posición en resultados, reproducción remota de Vimeo, interpretación por todas las redes ni comportamiento del CDN. No se hicieron cambios en DNS, Cloudflare ni Google Search Console.

1. Confirmar el host HTTPS definitivo y los créditos y textos con la artista. Configurar las dos variables solo en Production y desplegar.
2. Verificar en red pública los 200 de contenido, imágenes, robots y sitemap, los 301 de host y rutas antiguas y el **estado HTTP 404 real** de una URL inexistente en ambos idiomas. Descartar una respuesta 200 con la portada. Revisar `X-Robots-Tag` y que las vistas previas no se indexen.
3. Validar el grafo con el validador de Schema.org, probar tarjetas en las plataformas de destino y revisar encuadres, títulos y cachés. Repetir Lighthouse con terceros reales.
4. Cuando se autorice, verificar la propiedad del dominio en Google Search Console, enviar el sitemap definitivo, inspeccionar páginas ES/EN y controlar las canonical elegidas, duplicados, exclusiones y problemas de rastreo.
