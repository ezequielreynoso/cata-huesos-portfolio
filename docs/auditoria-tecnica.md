# Auditoría técnica del portfolio Cata Huesos

**Fase 6.0 · 15 de diciembre de 2026 (UTC)**

Repositorio `ezequielreynoso/cata-huesos-portfolio` · Referencia de `main` [f5705cc](https://github.com/ezequielreynoso/cata-huesos-portfolio/commit/f5705cca54f779d1e4453ca56abbfa5230706ab5) · Compilación estática de producción.

[Métricas](#3-métricas-iniciales-de-rendimiento) · [Demora del carrusel](#43-demora-de-ilustración-infantil-y-hoy) · [SEO](#5-resultados-de-seo) · [Accesibilidad](#6-resultados-de-accesibilidad) · [Validaciones](#7-calidad-técnica-y-seguridad) · [Pruebas](#8-pruebas-funcionales) · [Problemas](#9-problemas-detectados) · [Prioridades](#10-recomendaciones-priorizadas) · [Fases](#11-propuesta-de-implementación-para-las-siguientes-fases)

## 1. Resumen ejecutivo

El sitio genera **28 páginas bilingües** y permite navegar por las obras, cambiar de idioma, ampliar imágenes y volver a la posición anterior. Pasaron el chequeo de tipos y la compilación. La revisión de 28 rutas en siete anchos no encontró desbordamiento horizontal del documento. Hay problemas reproducibles de carga móvil, estabilidad visual y foco que conviene resolver antes de publicar en el dominio definitivo.

| Decisión | Evidencia principal |
| --- | --- |
| Priorizar las portadas visibles y próximas | En Ilustraciones, con 1,6 Mb/s y caché desactivada, pasaron unos **4,48 s** desde la comprobación de la tercera tarjeta centrada hasta su presentación y **1,64 s** en la cuarta. En ambas la transferencia seguía incompleta. |
| Estabilizar el montaje de los carruseles | El CLS móvil fue **0,224** en Inicio y **0,150** en Ilustraciones en tres pasadas por página. Los indicadores se insertan después del HTML inicial. |
| Acotar los archivos descargados para ver una obra | El visor de HOY pidió **17,76 MiB** al abrir la primera imagen. En Luciente, a 1440 px y DPR 2, la propia ficha seleccionó un WebP de 8625 px para mostrar 800 px CSS. |
| Revisar los clips móviles | Una previsualización aportó **5004,5 KiB** de los 5212,2 KiB de Animación móvil. Se observaron dos reproducciones simultáneas y no hay un control de pausa en las tarjetas. |
| Corregir foco, contraste y descubrimiento | La cabecera cubre el primer enlace de teclado. Faltan URL canónicas en las 28 páginas y los enlaces de idioma son relativos. |
| Tratar las alertas de npm en un cambio aislado | Cuatro paquetes señalados con severidad moderada, tres avisos en una dependencia transitiva. No se demostró explotación en el sitio estático. |

**Alcance y límites.** Esta fase solo incorpora el informe. Se revisaron los archivos versionados, el resultado en `dist/` y el comportamiento en Chromium sobre Linux. El control de Cloudflare Pages en GitHub informó un despliegue exitoso para el commit. El proxy de pruebas rechazó la conexión al sitio público, al despliegue específico y a Vimeo. Las cifras corresponden a una compilación local con los recursos externos indicados bloqueados. Se desconoce el rendimiento del CDN y de los reproductores reales. No hubo envíos a Formspree, cambios de dependencias, compresión de originales ni modificaciones del sitio.

## 2. Estado actual del proyecto

| Área | Estado verificado |
| --- | --- |
| Arquitectura | `astro.config.mjs` configura Astro estático, barra final, ES por defecto, EN bajo `/en/` y Tailwind mediante Vite. La salida se sirve como archivos, sin servidor de aplicación, base de datos ni enrutador de cliente. |
| Entorno | Node 24.22.3 según `.node-version`, npm 11.19.1, Astro 7.4.14 y TypeScript 6.0.3. `tsconfig.json` extiende `astro/tsconfigs/strict`. `package.json` también acepta Node `^22.23.4` o `>=24.0.0`. Se probó únicamente Node 24. |
| Rutas y composición | 12 archivos en `src/pages/`, 7 layouts y 20 componentes. Diez páginas fijas y dos plantillas dinámicas generan 18 fichas. `BaseLayout.astro` centraliza metadatos, cabecera, pie, salto, transiciones y vuelta arriba. `InfoPage.astro` sirve únicamente a Animación. |
| Colección | `src/content.config.ts` carga JSON con `glob` y valida con Zod. Hay 6 ilustraciones, 3 animaciones y ningún proyecto de la categoría opcional `experiments`. Se validan slug, textos y alt ES/EN, imágenes importadas, orden, créditos, procesos y formatos multimedia. |
| Orden y presentación | `src/lib/projects.ts` detecta slugs repetidos, ordena por `order` y luego slug, y calcula vecinos circulares por categoría. `ProjectPage.astro` admite `single`, `gallery` y `video`, infiere las ausencias y distingue imagen principal, galería y proceso. Inicio selecciona hasta seis destacadas de ambas disciplinas. |
| Idiomas | `src/lib/i18n.ts` concentra rutas, nombres y textos. El selector conserva el slug. Las 14 parejas de páginas tienen correspondencia recíproca. Las traducciones de obras residen en cada JSON. |
| Cliente | HTML nativo con mejoras en TypeScript. Cuatro módulos en `src/scripts/` gestionan carrusel, previews, formulario y copiado. Los componentes también aportan lógica para menú, diálogo, vuelta arriba y transiciones. Los enlaces de proyecto y las imágenes ampliables funcionan como enlaces sin JS. |
| Estilos | `global.css` reúne 895 líneas de tema, estructura, cabecera, galerías y controles. `project.css`, `profile.css` y `transitions.css` separan ficha, perfil/contacto y navegación. Fuentes variables DM Sans y Fraunces locales. |
| Configuración | `src/config/` separa perfil, correo y redes, reel y destino del formulario. CV e ilustración de contacto son opcionales. No se renderiza enlace a CV sin una ruta configurada. |

### Documentación y mantenimiento

- `README.md` refleja la pila, el mapa ES/EN, los seis destacados, las transiciones y la publicación en Pages. `docs/transiciones.md` coincide con el fundido de 250 ms, el recorrido de la obra de 350 ms y la exclusión de clones.
- `AGENTS.md` y el paso 5 de `docs/gestion-de-contenido.md` conservan el límite anterior de cuatro ilustraciones. La guía describe apilado móvil y anchos alternados. En ejecución hay carrusel y la variante se infiere por proporción si no se declara. Las instrucciones sobre previews omiten la reproducción táctil por visibilidad.
- La guía cita HOY para `span: "full"`, pero ambas imágenes de galería tienen `"half"`. Afirma que los archivos de ejemplo existen y faltan, entre otros, `bosque-dormido.webp`, `ritmo-de-papel.webp` y `ritmo-variante.webp`.
- Los dos componentes de listado buscan a Luciente para calcular proporciones. `global.css` también lleva la proporción fija `1.417`. Si falta la obra, los componentes usan valores de reserva distintos. En `ProjectGrid.astro` se usa ancho/alto y la alternativa fija equivale aproximadamente a alto/ancho. La inconsistencia está en el código de reserva, sin fallo observado con el catálogo actual.

## 3. Métricas iniciales de rendimiento

### Método reproducible

Se instaló el árbol bloqueado con `npm ci`, se ejecutó `npm run build` y se levantó `npm run preview -- --host 127.0.0.1 --port 4190` sobre `dist/`. Entorno Debian 13, cuota de 2 CPU, 8 GiB de memoria, Chromium 156.0.8078.79 sin interfaz gráfica. Lighthouse 13.8.0 y axe-core 4.14.1 se instalaron en un directorio de trabajo externo al repositorio.

Se usó el modo de navegación de Lighthouse con almacenamiento reiniciado, simulación predeterminada y `--blocked-url-patterns='*vimeo.com/*'`. Para repetir, ejecutar con Lighthouse 13.8.0 disponible en el entorno de medición, sustituyendo la ruta y guardando cada informe por separado.

```sh
lighthouse http://127.0.0.1:4190/ilustraciones/ --output=json --output-path=ilustraciones-mobile.json --blocked-url-patterns='*vimeo.com/*' --chrome-flags='--headless --disable-dev-shm-usage'
lighthouse http://127.0.0.1:4190/ilustraciones/ --preset=desktop --output=json --output-path=ilustraciones-desktop.json --blocked-url-patterns='*vimeo.com/*' --chrome-flags='--headless --disable-dev-shm-usage'
```

| Perfil | Pantalla y relación de píxeles (DPR) | Red simulada y CPU |
| --- | --- | --- |
| M · móvil | 412 × 823, DPR 1,75 | RTT 150 ms, 1638,4 kb/s, CPU ×4 |
| E · escritorio | 1350 × 940, DPR 1 | RTT 40 ms, 10 240 kb/s, CPU ×1 |

Rutas ES en el orden de las tablas — `/`, `/ilustraciones/`, `/animacion/`, `/proyecto/casimiro/`, `/proyecto/contodoestepanico/`, `/sobre-mi/` y `/contacto/`. Las tablas presentan la **primera pasada completa** de 14 combinaciones. Se hicieron seis repeticiones adicionales para cuantificar la variación móvil. No se eligieron los mejores registros.

### Carga y estabilidad

FCP (First Contentful Paint) mide la primera aparición de contenido. LCP (Largest Contentful Paint) mide la del mayor elemento visible. SI corresponde a Speed Index. TBT (Total Blocking Time) indica bloqueo del hilo principal. Todos los tiempos están en **milisegundos**, el rendimiento en puntos sobre 100 y el CLS (Cumulative Layout Shift) es adimensional.

| Página | Perfil | Rend. | FCP | LCP | SI | TBT | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Inicio | M | 87 | 762 | 2487 | 1031 | 8 | 0,224 |
| Inicio | E | 100 | 210 | 432 | 215 | 0 | 0,000 |
| Ilustraciones | M | 91 | 764 | 2646 | 764 | 0 | 0,150 |
| Ilustraciones | E | 100 | 210 | 470 | 269 | 0 | 0,000 |
| Animación | M | 100 | 762 | 1362 | 762 | 52 | 0,001 |
| Animación | E | 100 | 218 | 378 | 229 | 0 | 0,018 |
| Ilustración infantil | M | 92 | 911 | 3386 | 911 | 0 | 0,000 |
| Ilustración infantil | E | 100 | 248 | 468 | 248 | 0 | 0,003 |
| Con todo este pánico | M | 99 | 914 | 2264 | 914 | 0 | 0,000 |
| Con todo este pánico | E | 100 | 253 | 253 | 258 | 0 | 0,000 |
| Sobre mí | M | 100 | 904 | 1729 | 904 | 0 | 0,019 |
| Sobre mí | E | 100 | 257 | 377 | 257 | 0 | 0,004 |
| Contacto | M | 100 | 906 | 906 | 906 | 0 | 0,032 |
| Contacto | E | 100 | 252 | 252 | 252 | 0 | 0,001 |

**INP (Interaction to Next Paint) sin datos.** No se dispuso de CrUX ni de medición de interacciones de usuarios reales. El TBT y las pruebas de gestos no permiten calcular el INP de campo.

### Solicitudes y transferencia

Valores en **KiB transferidos** de `resource-summary`, redondeados por columna. Se incluye el intento de documento de Vimeo con cero bytes en Inicio, Animación y la ficha de animación. Las imágenes incluyen el logo. Los MP4 se contabilizan en multimedia. No se suma la categoría transversal de terceros. Cada fila corresponde a la navegación inicial, sin abrir el visor ni recorrer toda la página.

| Página | Perfil | Solicitudes | Total | JS | CSS | Imágenes | Fuentes | Multimedia | HTML | Otros |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Inicio | M | 15 | 995,3 | 1,9 | 6,4 | 906,9 | 72,5 | 0,0 | 5,1 | 2,5 |
| Inicio | E | 15 | 321,0 | 1,9 | 6,4 | 232,6 | 72,5 | 0,0 | 5,1 | 2,5 |
| Ilustraciones | M | 14 | 587,7 | 1,9 | 6,4 | 499,5 | 72,5 | 0,0 | 4,9 | 2,5 |
| Ilustraciones | E | 14 | 587,7 | 1,9 | 6,4 | 499,5 | 72,5 | 0,0 | 4,9 | 2,5 |
| Animación | M | 13 | 5212,2 | 1,9 | 6,4 | 120,2 | 72,5 | 5004,5 | 4,3 | 2,5 |
| Animación | E | 12 | 183,5 | 1,9 | 6,4 | 95,9 | 72,5 | 0,0 | 4,3 | 2,5 |
| Ilustración infantil | M | 13 | 711,4 | 3,0 | 9,0 | 619,5 | 72,5 | 0,0 | 5,0 | 2,5 |
| Ilustración infantil | E | 13 | 390,8 | 3,0 | 9,0 | 298,9 | 72,5 | 0,0 | 5,0 | 2,5 |
| Con todo este pánico | M | 19 | 821,4 | 3,0 | 9,0 | 728,1 | 72,5 | 0,0 | 6,4 | 2,5 |
| Con todo este pánico | E | 21 | 572,9 | 3,0 | 9,0 | 479,6 | 72,5 | 0,0 | 6,4 | 2,5 |
| Sobre mí | M | 8 | 201,6 | 0,0 | 8,2 | 115,2 | 72,5 | 0,0 | 3,3 | 2,5 |
| Sobre mí | E | 8 | 188,5 | 0,0 | 8,2 | 102,1 | 72,5 | 0,0 | 3,3 | 2,5 |
| Contacto | M | 7 | 146,3 | 0,0 | 8,2 | 58,6 | 72,5 | 0,0 | 4,6 | 2,5 |
| Contacto | E | 7 | 146,3 | 0,0 | 8,2 | 58,6 | 72,5 | 0,0 | 4,6 | 2,5 |

Las columnas JS y CSS corresponden a archivos externos. El HTML ya contiene scripts y estilos en línea. En bytes de código sin comprimir, Inicio incorpora 3383 de JS, Ilustraciones 3798, Animación 2205, ambas fichas 2172 cada una, Sobre mí 579 y Contacto 2679. Los estilos en línea ocupan 99 o 237 bytes por documento analizado. Por eso una fila con 0 KiB de JS externo puede seguir teniendo interacciones.

### Variabilidad e interpretación

| Móvil, tres pasadas | Puntuaciones | LCP en ms | Mediana LCP | CLS en las tres |
| --- | --- | --- | ---: | ---: |
| Inicio | 87 / 81 / 87 | 2487 / 3393 / 2481 | 2487 | 0,224 |
| Ilustraciones | 91 / 94 / 94 | 2646 / 1879 / 1879 | 1879 | 0,150 |
| Ilustración infantil | 92 / 92 / 92 | 3386 / 3382 / 3388 | 3386 | 0,000 |

- El LCP móvil de la ficha infantil excedió 2,5 s en las tres pruebas. El elemento fue la imagen principal, de 960 × 1358 y 196,2 KiB en la primera. En Inicio e Ilustraciones fue la portada de Luciente. El LCP de Ilustraciones cruzó ese umbral en una de tres pasadas. La referencia de 2,5 s sirve para orientar el diagnóstico, sin inferir el percentil 75 de visitantes.
- Lighthouse identificó desplazamientos del reel en Inicio y del pie en Ilustraciones. En una observación separada a 412 px, al pasar de 6 a 10 elementos e insertarse los indicadores de 32 px, el reel bajó de 625,45 a 663,84 px y se desplazó una tarjeta. En Ilustraciones el pie pasó de 758 a 765,97 px y también se movió una tarjeta. Esa coincidencia apunta al montaje y centrado inicial. Queda aislar cuánto aportan fuentes, geometría y momento de ejecución. El objetivo sugerido es CLS ≤ 0,10.
- El TBT máximo fue 52 ms. Los mayores costes medidos provienen de imágenes, cambios de disposición y clips. El 100 de Animación móvil coexistió con más de 5 MiB transferidos. La exclusión del reproductor externo limita especialmente la comparación de esa ruta.

## 4. Análisis de imágenes y multimedia

### 4.1. Inventario en disco

Se leyeron tamaño real y cabecera de las imágenes, se compararon hashes SHA-256 y se inspeccionaron las variantes declaradas en los HTML. 1 KiB equivale a 1024 bytes y 1 MiB a 1 048 576 bytes. **El tamaño de `dist/` no es la descarga de una visita.**

| Carpeta en `src/assets/` | Archivos | MiB | Mayor por peso | Dimensiones en px | MiB del mayor |
| --- | ---: | ---: | --- | ---: | ---: |
| `projects/casimiro` | 3 | 4,13 | portada.jpg | 2480 × 3508 | 1,80 |
| `projects/contodoestepanico` | 22 | 110,65 | concept-02.png | 3508 × 2480 | 17,89 |
| `projects/hoy` | 4 | 20,90 | imagen1.jpg | 8800 × 10 800 | 15,46 |
| `projects/jijiji` | 4 | 4,43 | concept-01.png | 1619 × 1196 | 3,55 |
| `projects/luciente` | 9 | 24,80 | portada-01.jpg | 2617 × 3708 | 12,28 |
| `projects/ninas` | 5 | 14,18 | concept-04.jpg | 5709 × 4134 | 4,49 |
| `projects/rebelate` | 3 | 9,13 | portada.png | 2222 × 1684 | 5,62 |
| `projects/sketchbook` | 5 | 43,13 | dibujo3.png | 3480 × 2490 | 17,69 |
| `projects/vampiro` | 3 | 12,69 | vampiro2.png | 1900 × 2750 | 9,53 |
| `about` | 1 | 0,09 | autorretrato.jpg | 720 × 719 | 0,09 |

Los 59 originales suman **244,12 MiB** (41 JPEG y 18 PNG). Sin coincidencias binarias entre ellos. La colección no referencia `hoy/portada.jpg` ni `contodoestepanico/portada-01.jpg`, unos 5,86 MiB en conjunto. Verificar si son material de archivo antes de cualquier decisión sobre su conservación.

La salida contiene **414 archivos y 312,87 MiB**. En `dist/_astro/` hay 314 WebP que suman 62,89 MiB, sin duplicados binarios dentro de ese grupo, y 237,35 MiB en JPEG/PNG. Además se publican logo, favicon, clips, video, HTML, CSS, scripts y fuentes. El mayor archivo publicado pesa 17,89 MiB. El WebP más pesado es el de 8625 × 6180 de Luciente, 3,50 MiB.

### 4.2. Qué recurso elige el navegador

- `ProjectCard.astro` genera WebP con candidatos de 400, 650, 900, 1200 y hasta 1600 px, respetando el límite de la fuente. Usa `homeCover ?? cover` en Inicio y `cover` en los listados. En móvil, `FeaturedGallery.astro` anuncia 94vw, `ProjectGrid.astro` anuncia 86vw para Ilustraciones. Las dos vistas recortan con `object-fit: cover` dentro del marco, sin estirar el archivo.
- Inicio y las seis ilustraciones salen con `loading="eager"`. Solo la primera tarjeta recibe `fetchpriority="high"`. En Animación se cargan anticipadamente las tres primeras, que hoy son todas. Las imágenes de tarjeta usan decodificación asíncrona. Las dos portadas cuadradas de 480 × 480 en Animación limitan el detalle en pantallas de alta densidad.
- `ProjectImage.astro` usa 360, 640, 960, 1280 y el ancho de origen. El recurso principal es prioritario y las imágenes secundarias son diferidas. El navegador puede pedir varias de ellas antes de que entren en pantalla. `ProjectNavigation.astro` usa imágenes de 240 px con carga diferida. La portada de la ficha y la tarjeta pueden seleccionar URL diferentes para el mismo dibujo.
- El logo común se sirve como `/logo.png` de 934 × 283 y 59 771 bytes. En Contacto es toda la columna de imágenes. Se descargaron dos WOFF2 latinas por visita, aunque se generaron cinco archivos de fuente.

**Selección medida por `currentSrc` en Chromium**, con contextos separados y caché desactivada. Se identificó la dimensión física leyendo el archivo seleccionado. La columna CSS mide el ancho visible redondeado. Los pesos son del cuerpo de archivo, sin cabeceras.

| Pantalla / DPR | CSS Ilustraciones | Infantil, px y KiB | HOY, px y KiB | CSS Inicio | Infantil en Inicio, ancho en px |
| --- | ---: | --- | --- | ---: | ---: |
| 320 / 2 | 275 | 650 × 919 · 73,2 | 650 × 798 · 80,7 | 237 | 650 |
| 390 / 3 | 335 | 1200 × 1697 · 332,6 | 1200 × 1473 · 196,4 | 297 | 1200 |
| 412 / 1,75 | 354 | 650 × 919 · 73,2 | 650 × 798 · 80,7 | 314 | 900 |
| 430 / 3 | 370 | 1200 × 1697 · 332,6 | 1200 × 1473 · 196,4 | 329 | 1600 |
| 768 / 2 | 344 | 900 × 1273 · 167,4 | 900 × 1105 · 127,5 | 226 | 650 |
| 1024 / 1 | 301 | 400 × 566 · 24,7 | 400 × 491 · 38,0 | 302 | 400 |
| 1440 / 1 | 424 | 650 × 919 · 73,2 | 650 × 798 · 80,7 | 352 | 400 |
| 1920 / 1 | 436 | 650 × 919 · 73,2 | 650 × 798 · 80,7 | 352 | 400 |

En Inicio a 430 px, 94vw × 3 equivale a unos 1213 px frente a 987 px para la caja de 329 px × 3. Chromium superó el escalón de 1200 y escogió **1600 × 2263, 612,7 KiB**, frente a 332,6 KiB en Ilustraciones. Al recalcular `sizes` conviene tener en cuenta el recorte vertical y horizontal, el ancho disponible con márgenes y el detalle visible. HOY tiene `featured: false` y no aparece en Inicio.

### 4.3. Demora de Ilustración infantil y HOY

La investigación se centró en `/ilustraciones/`. Ambos proyectos tienen `order: 3`. El desempate por slug coloca a `casimiro` tercero y a `hoy` cuarto. En esta página se usa `casimiro/portada.jpg` como fuente de la primera y `hoy/imagen1.jpg` para la segunda. **El carrusel descarga variantes WebP**, por lo que los 15,46 MiB del JPEG de HOY no explican directamente la demora inicial.

**Prueba de red.** Emulación táctil 390 × 844, DPR 3, caché desactivada, 150 ms de latencia y 200 000 bytes/s de bajada configurados en Chromium por CDP. Sin ralentización adicional de CPU. En una navegación con saltos mediante indicadores se registró lo siguiente con Resource Timing. Los tiempos se expresan desde el inicio de la navegación.

| Tarjeta | KiB en disco | Inicio de solicitud en ms | Fin de respuesta en ms |
| --- | ---: | ---: | ---: |
| Luciente | 133,2 | 203 | 4257 |
| Rebélate | 141,9 | 203 | 4514 |
| Ilustración infantil | 332,6 | 204 | 7806 |
| HOY | 196,4 | 204 | 5766 |
| Sketchbook | 278,1 | 204 | 7867 |
| Vampirxs | 478,9 | 204 | 9186 |

**Prueba con deslizamiento.** Se abrieron dos contextos fríos independientes, se iniciaron gestos táctiles desde aproximadamente 1,5 s y se mantuvo centrada la obra objetivo. Se instrumentó `elementtiming` solo en memoria durante la prueba. Se correlacionaron `responseEnd`, el evento `load` y `renderTime` de la imagen centrada con unos 335 px de intersección. Es una referencia de presentación del navegador, sin medición óptica de pantalla.

| Obra y gestos | Centrada y aún incompleta | Fin de respuesta | Evento load | Presentación | Fin de respuesta a presentación |
| --- | ---: | ---: | ---: | ---: | ---: |
| Infantil, dos deslizamientos | 3308 ms | 7754 ms | 7756 ms | 7788 ms | 34 ms |
| HOY, tres deslizamientos | 4169 ms | 5778 ms | 5780 ms | 5812 ms | 34 ms |

**Diagnóstico por mecanismo**

| Mecanismo | Qué se observó | Conclusión y límite |
| --- | --- | --- |
| Descarga | Las seis transferencias se iniciaron casi juntas. Las dos estudiadas seguían incompletas al centrarlas. Infantil pesaba 2,5 veces la primera. Vampirxs tardó aún más. | La espera de varios segundos se concentró antes del fin de la respuesta. La competencia por ancho de banda es consistente con la carga anticipada del conjunto. No se aisló el efecto individual de la prioridad. |
| Resolución | En 390 px y DPR 3 se eligieron 1200 px para ambas. En el perfil de Lighthouse de 412 px y DPR 1,75 se eligieron 650 px. | La densidad y los escalones de `srcset` cambian el coste. No conviene extrapolar el peso de Lighthouse a todos los celulares. |
| Decodificación | Con el cuerpo ya disponible, cinco pruebas de `new Image().decode()` por obra con URL de blob distintas dieron medianas de 45,8 ms en Infantil y 22,8 ms en HOY. Hubo un valor de 122,7 ms en HOY. | Ensayo aislado de preparación de imagen en esta CPU. Incluye planificación y asignaciones. No mide trabajo puro de CPU ni puede sumarse a la prueba de presentación. |
| Caché | En otra pareja de visitas locales sin limitación de red, ambas respuestas terminaron a 193 ms en la primera y a 26 ms en la siguiente. En la segunda, `transferSize` fue de 300 bytes por imagen. | Compatible con revalidación y reutilización del cuerpo. Las políticas de caché del CDN y la expulsión de memoria en teléfonos siguen pendientes. |
| Clones | `illustration-carousel.ts` agrega dos tarjetas a cada lado, marca `aria-hidden` y quita el enlace del orden de tabulación. Las copias cargan en modo anticipado con prioridad automática. Hubo 10 nodos, 6 URL elegidas y 6 entradas de recurso de portada por carrusel móvil. | Sin evidencia de cuatro transferencias de imagen adicionales. La reutilización de bytes no garantiza que todos los nodos estén pintados o se conserven decodificados. |
| Renderizado | Tras la transferencia quedaron unos 34 ms hasta la presentación medida en ambas visitas. El montaje inicial también mueve tarjetas. | En estos dos casos domina la red. Quedan por comprobar otras CPU, presión de memoria, GPU y Safari. El CLS inicial es un hallazgo separado. |

### 4.4. Fichas y visor

| Imagen principal | WebP de la ficha, ancho en px → KiB |
| --- | --- |
| Infantil | 360 → 21,2 · 640 → 70,2 · 960 → 196,2 · 1280 → 386,6 · 2480 → 1313,1 |
| HOY | 360 → 32,0 · 640 → 78,9 · 960 → 140,5 · 1280 → 216,4 · 8800 → 2085,7 |
| Luciente | 360 → 12,3 · 640 → 29,7 · 960 → 54,5 · 1280 → 81,5 · 8625 → 3582,0 |

En 390 px y DPR 3, las tres fichas eligieron 1280 px para una caja de 357 px. En 1440 px, Luciente mostró una imagen de 800 px CSS. Con DPR 1 eligió 960 × 688 y con DPR 2 saltó a **8625 × 6180**. La falta de escalones entre 1280 y el original produjo una descarga de 3 667 994 bytes en esta segunda prueba.

El enlace de `ProjectImage.astro` apunta al original como alternativa sin JS. Al abrir, `ProjectLightbox.astro` asigna ese enlace a la imagen activa y los dos enlaces vecinos a otras imágenes, incluso ocultas. Se observó el siguiente tráfico adicional al abrir la primera obra, sumando cuerpos de los tres JPEG y excluyendo logo y favicon.

| Ficha | Activa | Dos vecinas | Total | Imágenes navegables |
| --- | ---: | ---: | ---: | ---: |
| Infantil | 1 891 738 B | 2 440 373 B | 4,13 MiB | 3 |
| HOY | 16 207 670 B | 2 411 782 B | 17,76 MiB | 3 |
| Luciente | 6 426 359 B | 1 713 055 B | 7,76 MiB | 8 |

En las dos fichas de tres imágenes, abrir una solicita toda la serie. HOY tiene 95,04 millones de píxeles. Una superficie RGBA de cuatro bytes por píxel a tamaño completo equivaldría a unos **362,5 MiB**. Es una estimación teórica. No se midió la asignación real del navegador ni se comprobó un cierre por memoria. Al forzar el fallo del JPEG principal de HOY, el diálogo conservó controles y texto alternativo, con `naturalWidth = 0`, sin mensaje específico ni reintento.

Conviene mantener los másteres intactos, ensayar variantes intermedias según tamaño visible, DPR y escala de zoom, y servir a las vecinas una representación liviana hasta que se necesite más detalle. Comparar a tamaño real y con lupa las texturas, línea fina, grano, degradados y color antes de fijar calidad o formato.

### 4.5. Videos y terceros

Se inspeccionaron los archivos con `ffprobe`. Los tres clips de `public/previews/` son H.264 sin audio.

| Archivo bajo `public/` | Resolución | Duración | Bytes | Uso |
| --- | --- | ---: | ---: | --- |
| `previews/contodoestepanico.mp4` | 480 × 480 | 5,375 s | 5 124 233 | Preview |
| `previews/jijiji.mp4` | 480 × 480 | 4,167 s | 701 165 | Preview |
| `previews/ninas.mp4` | 480 × 480 | 6,458 s | 5 722 726 | Preview |
| `videos/jijiji-animatic.mp4` | 1920 × 1920 | 4,842 s | 782 722 | Proceso, H.264 y AAC |

- Dos clips superan los 2 MB sugeridos por la guía. `project-previews.ts` asigna `src` al entrar el mouse o al intersectar la pantalla con puntero táctil. En 390 × 850, a los 7,1 s se reproducían los dos primeros. Tras desplazarse se detuvo el primero, se retiró su `src` y se reprodujeron los dos últimos. En el perfil Lighthouse móvil se contabilizó un clip. La cantidad depende de cuánto entra en la pantalla.
- Si el MP4 falla, permanece la portada. Con movimiento reducido se detuvieron las reproducciones automáticas. En escritorio se verificó inicio por puntero. El MP4 local de proceso dispone de controles y reproducción en línea, y se comprobó avance de `currentTime`.
- Hay 10 iframes de Vimeo en el HTML bilingüe, con cuatro URL distintas, `loading="lazy"`, título, proporción reservada y controles habilitados, sin inicio automático. El atributo diferido permite que el navegador solicite el iframe antes de que sea visible. El bloqueo externo impidió medir JS, medios, cookies, controles y tiempos de Vimeo. Las fichas y Animación incluyen enlace externo. En Inicio `hideLinks` lo oculta y no se ofrece salida directa junto al reel si falla el iframe.

## 5. Resultados de SEO

Se analizaron los 28 `index.html` generados y sus destinos con un analizador HTML. Se contrastaron idioma, autorreferencia, retorno de alternativos, fragmentos, recursos de `srcset`, encabezados y enlaces de fichas.

| Estado | Elemento | Evidencia y criterio |
| --- | --- | --- |
| Implementado | Títulos, descripción y lengua | Las 28 páginas tienen `lang` coherente, título con marca y descripción. Hay 27 títulos distintos de 19 a 67 caracteres. Luciente comparte nombre propio en ES y EN. Las 28 descripciones son distintas. |
| Requiere ajuste editorial | Extractos | `contodoestepanico` usa 29 caracteres en ES y 19 en EN. `ninas` usa 250 y 225 respectivamente. La misma descripción alimenta presentación y metadato. Conviene evaluar especificidad y posible truncamiento, sin imponer un número fijo de caracteres. |
| Implementado | Encabezados y rutas | Un H1 por página, sin saltos de nivel detectados. Rutas estables `/proyecto/<slug>/` y `/en/project/<slug>/`. Hay correspondencia de ida y vuelta para todas las fichas. No se recomienda cambiar slugs publicados solo para traducirlos. |
| Parcial | Canonical | `BaseLayout.astro` lo genera cuando existe `Astro.site`. `astro.config.mjs` no define `site`. Resultado en esta salida, 0 de 28. |
| Parcial | Hreflang | 84 enlaces recíprocos ES, EN y `x-default` dirigido a ES. Son rutas relativas a la raíz. Lighthouse señaló `hreflang` en las 14 combinaciones, con SEO 91/100. Generar URL completas HTTPS. |
| Implementado con revisión editorial | Imágenes | 282 elementos `img` en el HTML, todos con `alt`. De los 90 vacíos, 36 son miniaturas de enlaces con título, 36 vecinos ocultos y 18 imágenes del diálogo que reciben el texto al abrir. Hay descripciones poco informativas en el catálogo. |
| Verificado localmente | Enlaces | Se resolvieron 656 apariciones de enlaces `a` locales, incluidos fragmentos y originales, y las referencias locales comprobadas en `link`, `src`, `srcset`, `poster` y clips. Sin destinos locales ausentes en el HTML actual. |
| Pendiente en red pública | Enlaces externos | 13 URL HTTPS únicas entre perfiles, enlaces de Vimeo e iframes, además de correo `mailto:`. Los intentos HEAD a esas 13 URL recibieron bloqueo 403 del túnel. No se deduce que los destinos estén caídos. |
| Configurado, sin prueba en el CDN | Redirecciones | `public/_redirects` declara 301 de `/obras` y `/obras/` a `/ilustraciones/`, y de `/en/work` y `/en/work/` a `/en/illustrations/`. Comprobar estado, destino y número de saltos en Pages. |
| Ausente | Descubrimiento e indexabilidad | No hay sitemap XML, `robots.txt` ni `meta robots` en la salida. Las páginas están enlazadas en HTML. La ausencia de robots.txt no impide por sí misma la indexación. Falta verificar cabeceras HTTP, acceso de rastreadores e indexación efectiva. |
| Ausente | Compartir y datos estructurados | Ninguna página presenta Open Graph, tarjetas de Twitter/X ni JSON-LD. Preparar metadatos localizados y una imagen representativa por obra. Usar datos estructurados solo cuando el contenido los respalde. |
| Ausente en el proyecto | Página de error | No se emite `404.html`. `/ruta-no-existe/` devolvió 404 en la vista previa local. Hay que comprobar cómo resuelve Pages las rutas desconocidas y descartar que sirva Inicio con 200. |

**Dominio.** Se pueden preparar plantillas, validaciones, textos, 404, imágenes sociales y estructura de sitemap antes de decidir el host. La URL canónica de cada idioma, `hreflang` absoluto, `og:url`, `og:image`, identificadores públicos de JSON-LD, entradas de sitemap, la referencia al sitemap en robots y las redirecciones de host requieren una base pública validada. Al publicar, elegir un único origen HTTPS, comprobar variantes de host y distinguir las vistas previas del sitio indexable.

## 6. Resultados de accesibilidad

**Referencia WCAG 2.2 AA.** Se combinaron revisión de código y HTML, teclado, comprobaciones de visibilidad del foco, contraste calculado, emulación táctil, Lighthouse y axe-core 4.14.1. Se ejecutó axe con reglas A/AA de WCAG 2.0, 2.1 y 2.2 en nueve rutas a 390 y 1440 px, además del diálogo abierto y una revisión específica del menú desplegado. Las rutas fueron las siete de rendimiento, `/proyecto/jijiji/` y `/en/contact/`. Lighthouse dio 100 en accesibilidad en las 14 combinaciones iniciales. **No se certifica conformidad.**

### Hallazgos comprobados y verificaciones pendientes

| Criterio de referencia | Observación |
| --- | --- |
| 2.4.1, 2.4.7 y 2.4.11 · salto y foco | El primer Tab alcanza `#inicio.skip-link` y Enter lleva a `main#contenido`. La cabecera posterior y el enlace comparten `z-index: 10`. A 320, 390 y 1440 px, ninguno de 840 puntos interiores muestreados por ancho tenía el enlace por encima. Se puede activar aunque queda oculto. |
| 1.4.10, 2.4.3 y 2.4.11 · menú | Escape cierra `details` y devuelve el foco al resumen. Tab permite salir con el panel abierto. A 320 px cubría el centro de la tarjeta enfocada. A 568 × 320, el último enlace enfocado quedó entre y = 331 y 375 px pese al desplazamiento del documento. El panel con posición absoluta de la cabecera adhesiva no tiene desplazamiento interno. |
| 1.4.3 y 1.4.11 · contraste | `#390f24` sobre `#f8f3e9` da 14,98:1 y sobre `#eadcc9` da 12,29:1. El borde `#dbcec0` de campos da 1,40:1 frente al fondo y 1,44:1 frente al relleno. Los indicadores inactivos con opacidad 0,35 dan aproximadamente 2,17:1. El fondo del idioma actual frente a la página da 1,22:1. Revisar cada señal necesaria para identificar el control o su estado frente a 3:1. El indicador activo también cambia de ancho. |
| 2.5.3 · etiqueta en el nombre | axe informó `label-content-name-mismatch` en los dos enlaces de idioma de las nueve vistas de escritorio y en el menú móvil abierto. Los textos visibles ES/EN se exponen como Español/English. Aunque las letras coinciden al inicio, conviene conservar la abreviatura como palabra independiente y verificar con control por voz antes de concluir incumplimiento. |
| 1.1.1 · contenido gráfico | En HOY, «Ilustración completa», «Primera imagen de la serie» y «Segunda imagen de la serie» no describen la escena. También hay un error en «Full ilustration». El fotograma de `contodoestepanico` usa un texto genérico. Revisar intención, técnica y detalles pertinentes con la artista en ambos idiomas. |
| 2.2.2 · movimiento | Los clips móviles se inician por visibilidad, se repiten junto al resto del contenido y continuaron pasados 5 s. Sin control explícito de pausa o detención. La preferencia de movimiento reducido es una protección adicional. |
| 1.2.2, 1.2.3 y 1.2.5 · alternativas audiovisuales | El animatic de Jijiji contiene audio AAC y no incluye `track`. axe lo dejó para revisión manual. Determinar si contiene información sonora significativa, comprobar subtítulos y necesidad de descripción del contenido visual. Revisar también los cuatro recursos de Vimeo con acceso real. La presencia de audio por sí sola no demuestra un incumplimiento. |
| 2.5.1 y 2.5.7 · gestos | Los botones sustituyen el deslizamiento entre imágenes y la lupa permite alternar 1× y 2× con un toque. La escala continua hasta 4× depende de la pinza. El desplazamiento táctil ampliado exige arrastrar. Evaluar controles de un solo puntero para todo el rango y el desplazamiento, además de las alternativas de teclado. |

### Controles y patrones que conviene conservar

- Hay `header`, `nav` con nombres, `main`, `article`, secciones y pie. Botones e iconos relevantes tienen nombres. Los enlaces de redes se anuncian por plataforma. Se revisaron roles, etiquetas, relaciones y estados en el DOM. Queda escuchar el recorrido con lectores de pantalla reales, especialmente tras cambiar de página, imagen e idioma.
- El contorno habitual de foco es de 2 px. El selector de idioma mide al menos 34 × 32 px, cada indicador 32 × 32, los iconos del pie móvil 28 × 44, y los botones del visor 44 × 44 o 48 × 48. Superan los 24 × 24 px de 2.5.8 en esta muestra. El objetivo ampliado de 44 px puede mejorar la comodidad.
- El carrusel expone botones nombrados con posición y título, un único `aria-current`, navegación por flechas y acceso por teclado a las tarjetas originales. Los clones quedan fuera de la secuencia. Conviene verificar anuncios al deslizar con VoiceOver y TalkBack.
- El diálogo nativo tiene nombre, foco inicial en cierre, contador `aria-live="polite"`, controles persistentes y retorno al disparador. Con ampliación se habilita el foco del área desplazable. En 390 px, Flecha derecha movió el área de 182 a 222 px. Fuera de ella, las flechas cambian la obra.
- Los campos tienen etiqueta, `required`, errores vinculados mediante `aria-describedby`, `aria-invalid` y estado general con `role="status"`. Se comprobaron foco en el primer campo inválido y mensajes en ES/EN. Falta evaluar el anuncio real de los cambios y la posible repetición con la validación nativa.
- El zoom del navegador sigue disponible fuera del diálogo. La gestión especial de los gestos se limita al visor. Se confirmó la desactivación de transiciones de página y previews automáticas con `prefers-reduced-motion`. La revisión a 320 px y la pinza fuera del visor no sustituyen el ensayo de zoom de escritorio a 200 % y 400 %, espaciado de texto y ampliación con tecnología asistiva.

## 7. Calidad técnica y seguridad

### Validaciones ejecutadas

| Comando | Resultado | Observaciones |
| --- | --- | --- |
| `npm ci --no-audit --no-fund --prefer-offline` | Correcto | 282 paquetes instalados según el lockfile. Auditoría ejecutada por separado. |
| `npm run check` | Salida 0 | Astro revisó 53 archivos. 0 errores, 0 advertencias y 0 sugerencias. |
| `npm run build` | Salida 0 | 28 páginas y 314 transformaciones de imagen en 48,59 s totales. La generación de imágenes informó 47,08 s. Sin errores ni advertencias emitidas por el build. |
| `npm audit --json` | Salida 1 | 4 paquetes con severidad moderada, 0 críticos, altos, bajos o informativos. No se ejecutó `audit fix`. |

La cadena instalada es `astro@7.4.14 → svgo@4.1.0 → css-what@7.0.0`, también a través de `css-select@6.0.0`. npm cuenta los tres consumidores y la dependencia afectada. Los tres avisos se refieren a `css-what`.

| Aviso | Naturaleza | Rango informado por npm |
| --- | --- | --- |
| [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | Delimitadores estructurales de CSS que pueden alterar el alcance de selectores en consumidores | `>=3.0.0 <8.1.0` |
| [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) | Desbordamiento de pila al analizar selectores muy anidados | `>=2.0.0 <8.1.0` |
| [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) | Agotamiento de pila durante la serialización | `>=3.0.0 <8.1.0` |

El contexto identificado es la cadena de herramientas de compilación. No se encontró una interfaz pública que envíe selectores o SVG de visitantes a ese procesador. La exposición efectiva de una compilación con entradas externas requiere evaluación aparte. npm propone pasar a Astro 5.15.9, un cambio mayor hacia atrás. Revisar primero una actualización compatible de la cadena y volver a ejecutar la batería. No se aplicó esa propuesta.

### Configuración, protección y operación

- **Dependencias.** Las cinco directas tienen uso en Astro, los dos paquetes de fuentes y la integración de Tailwind 4. Las dos de desarrollo son TypeScript y el verificador de Astro. No se identificó una dependencia directa inequívocamente prescindible. La mayor parte de la lógica de interacción emplea API del navegador.
- **Datos y secretos.** Se inspeccionaron archivos versionados, configuración, referencias a variables y patrones de credenciales. La plantilla `.env.example` contiene una variable pública vacía y `.gitignore` excluye los demás archivos de entorno. No se encontraron claves privadas ni credenciales en la revisión del árbol actual. No incluye historia completa, ajustes remotos ni paneles de terceros. El correo y el destino de formulario son públicos por diseño. Confirmar autorización editorial de datos, imágenes y créditos al publicar.
- **Formspree.** `src/config/contact.ts` usa por defecto un destino HTTPS fijo. Una variable vacía o inválida deshabilita el formulario. El patrón restringe el dominio y el identificador. Hay método POST nativo, campo trampa `_gotcha`, límites de longitud, bloqueo durante el envío, tiempo de espera de 20 s donde existe `AbortSignal.timeout`, estado localizado y alternativa por correo. La validación del cliente no garantiza protección frente a abuso. Verificar controles del proveedor, destinatario y tratamiento de datos antes del lanzamiento. No se probaron entrega real ni filtros del servicio.
- **Servicios externos.** `src/lib/vimeo.ts` valida HTTPS, host, identificador y hash, y rechaza credenciales o puerto no admitido. Las redes se filtran por HTTPS y las ventanas nuevas usan `noopener noreferrer`. No se detectaron usos de `set:html`, `innerHTML` ni `eval` en `src/`. Chromium advirtió que `allow` prevalece sobre `allowfullscreen` en `VimeoPlayer.astro`. No se atribuye a esa advertencia un fallo de reproducción.
- **Contenido.** Los recursos de Astro se resuelven en compilación. Una ruta sintácticamente válida de MP4, WebM, VTT, póster o CV no certifica que el archivo exista. Los textos `min(1)` sin recorte admiten espacios. `placeholder: true` identifica material provisional y no evita publicarlo. El estado actual no mostró referencias locales rotas en las páginas generadas.
- **Cloudflare Pages.** Salida estática, Node fijado, directorio `dist` y reglas de redirección copiadas. El despliegue fue informado como exitoso. No hay `public/_headers` versionado. No se pudieron comprobar cabeceras efectivas, política de caché, compresión, dominio, destino ante 404 ni restricciones de inserción de Vimeo. Comprobar esos valores antes de definir una política CSP compatible con estilos y scripts en línea, `frame-src`, `form-action` y `connect-src`.
- **Mantenimiento.** El visor reúne cerca de 530 líneas entre marcado, gestos, precarga y animaciones. El bloque de transiciones en línea depende de ejecutarse pronto. Conservar ese orden al refactorizar. `--mobile-cover-height` solo se declara y la opción `showLink` del reel no se activa en sus dos usos. No se encontró una suite de regresión, comando de pruebas ni flujo de CI de pruebas en el árbol revisado.

## 8. Pruebas funcionales

### Cobertura real

Se usaron Playwright y Chromium de Linux contra la compilación en el puerto 4190. Se probaron tamaños de ventana y se emularon eventos táctiles mediante CDP. Para carga y gestos específicos se empleó además el modo móvil con DPR configurable. **No se usaron teléfonos físicos, Chrome instalado en Android, Safari en iOS, Firefox ni lectores de pantalla reales.** El intento de descargar WebKit para una prueba adicional fue rechazado por la red con 403. Tampoco habría sustituido una prueba en un iPhone.

En los recorridos funcionales se interceptó el contenido HTTPS externo. Se usaron un documento vacío para los iframes y respuestas controladas para el formulario. Las pruebas de red lenta del carrusel se hicieron por separado, con la caché desactivada explícitamente y sin interceptar los cuerpos de imágenes locales.

| Ancho CSS × alto | Sin desborde de documento | Inicio / Ilustraciones | Recorrido ES/EN, ficha, historial, visor y contacto simulado |
| --- | --- | --- | --- |
| 320 × 850 | 28/28 | Carrusel / carrusel | Completado, menú móvil |
| 390 × 850 | 28/28 | Carrusel / carrusel | Completado, también con movimiento reducido |
| 430 × 850 | 28/28 | Carrusel / carrusel | Completado, menú móvil |
| 768 × 850 | 28/28 | Grilla / grilla | Completado, menú móvil |
| 1024 × 850 | 28/28 | Grilla / grilla | Completado, incluida apertura de fichas con Enter |
| 1440 × 850 | 28/28 | Grilla / grilla | Completado, también con movimiento reducido |
| 1920 × 850 | 28/28 | Grilla / grilla | Completado, navegación de escritorio |

Los 196 casos de ancho verificaron `scrollWidth` frente al ancho de la ventana al cambiar de resolución. Las pruebas de interacción se realizaron con recorridos representativos por ancho. Esta matriz no supone que se haya completado cada gesto en las 28 rutas. Los problemas de superposición y navegación de la sección 6 pueden coexistir con un documento sin desborde.

| Función | Resultado y evidencia |
| --- | --- |
| Navegación y transiciones | Se registraron los efectos de `pagereveal`. Hubo fundido de 250 ms y grupo de imagen compartida en Infantil y Rebélate, también al regresar. Luciente usa una portada diferente a su imagen principal y presentó fundido, al igual que video, idioma y vecinos. No se asignó la transición a clones. Con movimiento reducido quedó inactiva. |
| Idioma y barra | Cambio de Luciente ES → EN → ES conservando slug y navegación por páginas traducidas. Cabecera en y = 0 tras bajar 610 px, botón de subida visible. Escape cerró el menú. Se registraron las excepciones de foco y altura en la sección 6. |
| Carruseles | En móvil, seis botones por carrusel, acción de indicadores y posición restaurada tras historial. Se cruzaron los extremos por tacto en Inicio. En Ilustraciones se comprobó el avance y retroceso táctil, y por teclado la vuelta Luciente → Vampirxs → Luciente con indicador 1 → 6 → 1. |
| Fichas circulares | Se comprobaron anterior y siguiente en las 18 fichas generadas, incluidos extremos e idioma, contra el orden por categoría. En navegador se recorrió Luciente → Rebélate → Luciente. Sin JS se navegó del listado a Infantil y se verificó el enlace al JPEG. |
| Historial y scroll | Atrás, adelante y regreso a la tarjeta seleccionada en los anchos de la matriz. En 1440 px, Ilustraciones → Sketchbook → atrás devolvió exactamente `scrollY = 700`. |
| Visor y mouse | Apertura con Enter, foco en cierre, lupa, flechas, reinicio de zoom, Escape y retorno al enlace. En escritorio, arrastrar Luciente ampliada cambió la posición de (297, 360) a (517, 430). |
| Deslizamiento y cancelación | A 390 px se observó `translateX(-180px)` durante el gesto. `pointercancel` conservó la imagen. Al repetir y soltar se pasó a la siguiente. El diálogo siguió abierto. Cerrar y reabrir devolvió la escala y el desplazamiento iniciales. |
| Pinza y doble toque | En Infantil se pasó de 364 a 1458 px de ancho, aproximadamente 4×, se redujo la escala y se continuó con un dedo. El viewport siguió en 1×. En el doble toque se midieron 364 → 425 → 729 px durante la animación. Tras cerrar el visor se comprobó que la pinza de página sí cambiaba `visualViewport.scale`. |
| Variabilidad del doble toque | Una primera secuencia en Luciente no amplió. La repetición instrumentada registró 412 ms entre toques, fuera del umbral de 350 ms del componente. Tras estabilizar la carga, con 96 ms registrados sí amplió. No se estableció la causa del retraso inicial ni se confirmó un defecto del gesto en hardware físico. |
| Multimedia | Reproducción local, hover en escritorio, activación y detención móvil, movimiento reducido y portada de reserva tras abortar los MP4. En Vimeo solo se comprobaron contenedor, URL, título y configuración. |
| Formulario | Éxito simulado en los siete anchos. En ES y EN, cuatro campos vacíos indicaron error, el foco llegó al nombre y un correo inválido no produjo solicitudes. En cada idioma, un POST interceptado con 422 mostró error localizado, conservó el mensaje y rehabilitó el botón. No se envió información al proveedor. |
| Errores | Los nueve recorridos principales terminaron sin excepciones JavaScript ni errores de consola registrados. Se observó la advertencia de permisos del iframe. Las respuestas 422 y fallos de medios inyectados se registraron aparte. |

## 9. Problemas detectados

La prioridad combina impacto, alcance y evidencia. **Crítica** implica bloqueo general o daño grave demostrado, **alta** afecta tareas centrales o acceso, **media** indica degradación parcial o riesgo acotado y **baja** corresponde a mantenimiento o mejoras menores. No se acreditaron incidencias críticas. La complejidad es una estimación relativa de implementación y validación. Las filas rotuladas como revisión o riesgo describen límites identificados, sin atribuir fallos a servicios no probados.

### Rendimiento y recursos

| ID y componente | Problema y evidencia | Impacto | Prioridad | Complejidad | Solución propuesta | Fase |
| --- | --- | --- | --- | --- | --- | --- |
| R1 · `FeaturedGallery.astro`, `ProjectGrid.astro`, `ProjectCard.astro` | Seis portadas anticipadas. Infantil y HOY incompletas al llegar con red lenta. Inicio anuncia 94vw y elige 1600 px a 430/DPR 3. | Espera al explorar y tráfico móvil evitable. | Alta | Media | Ajustar `sizes` al marco medido y comparar una estrategia que favorezca primera y vecinas, incluida la anterior circular. Preparar la siguiente antes del gesto, sin retrasar indiscriminadamente todas las tarjetas. | 6.1 |
| R2 · `illustration-carousel.ts`, `global.css` | Montaje posterior, cambio de posición de tarjeta, indicadores y secciones. CLS 0,224 y 0,150 reproducido. | Desplazamiento durante la primera lectura. | Alta | Media | Reservar espacio para indicadores, alinear la primera tarjeta desde el HTML/CSS y aislar clonación, fuentes y centrado con trazas comparables. | 6.1 |
| R3 · `project/ProjectImage.astro` | Luciente salta de 1280 a 8625 px y descarga 3,50 MiB en DPR 2. El LCP móvil de Infantil ronda 3,39 s. | Sobrecoste en pantallas densas y espera en la imagen central. | Alta | Media | Añadir escalones útiles para la ficha, por ejemplo 1600 y 2048, revisar `sizes` y medir por separado competencia de secundarias y tiempos del LCP de Infantil. | 6.1 |
| R4 · `project/ProjectLightbox.astro` | Activa y dos vecinas usan originales. HOY suma 17,76 MiB al abrir. | Consumo de datos y posible presión de memoria. | Alta | Alta | Mostrar primero una versión ya disponible, escoger detalle por zoom y limitar la precarga a vecinos ligeros. Mantener enlace al original y proporciones. | 6.1 |
| R5 · `public/previews/`, `project-previews.ts` | Dos clips de más de 5 millones de bytes y reproducción simultánea comprobada. | Transferencia alta aunque la puntuación inicial sea 100. | Alta | Media | Ensayar versiones de distribución, limitar a un clip suficientemente visible y ofrecer inicio solicitado en ahorro de datos. Conservar los másteres. | 6.1 |
| R6 · `Wordmark.astro` y portadas de Animación | Logo de 934 px en todas las rutas y portadas cuadradas de 480 px en dos proyectos. | Coste fijo en páginas ligeras y detalle potencialmente insuficiente en alta densidad. | Baja | Baja | Comparar variantes del logo y revisar las portadas con originales de mayor resolución si existen. Evitar reescalado artificial. | 6.1 |

### Descubrimiento y metadatos

| ID y componente | Problema y evidencia | Impacto | Prioridad | Complejidad | Solución propuesta | Fase |
| --- | --- | --- | --- | --- | --- | --- |
| S1 · `astro.config.mjs`, `BaseLayout.astro` | 0 canonical y 84 alternativos relativos. Lighthouse marcó `hreflang`. | Señales internacionales y de URL preferida incompletas. | Alta | Baja | Introducir origen configurable y comprobar URL absolutas, autorreferencias, retorno y `x-default` en cada build de publicación. | 6.2 / 7 |
| S2 · `public/` y generación de rutas | Faltan sitemap y robots. | Menor control explícito del descubrimiento de rutas y entornos. | Media | Baja | Generar sitemap con las 28 rutas canónicas y publicar directivas y referencia coherentes con el dominio. | 6.2 / 7 |
| S3 · `BaseLayout.astro` y metadatos de obras | Ausencia de OG, tarjetas sociales y JSON-LD. Descripciones de 19 a 250 caracteres. | Vista previa al compartir y contexto de la obra poco controlados. | Media | Media | Definir extracto opcional, imagen social y metadatos bilingües por página. Validar datos de persona y obra contra contenido real. | 6.2 |
| S4 · `src/pages/`, Pages | No hay 404 propia. Respuesta remota sin verificar. | Una URL obsoleta podría desorientar y provocar una respuesta de error ambigua. | Media | Baja | Crear salida de error con navegación ES/EN y probar estado real 404 y redirecciones antiguas. | 6.2 / 7 |

### Accesibilidad

| ID y componente | Problema y evidencia | Impacto | Prioridad | Complejidad | Solución propuesta | Fase |
| --- | --- | --- | --- | --- | --- | --- |
| A1 · `BaseLayout.astro`, `global.css` | La cabecera oculta el enlace de salto enfocado en tres anchos. | Primer control invisible al navegar con teclado. | Alta | Baja | Elevar el enlace enfocado sobre la cabecera y comprobar Tab y Enter en ambos idiomas. | 6.3 |
| A2 · `Header.astro`, `global.css` | Menú abierto al salir con Tab y enlace fuera de pantalla en 568 × 320. | Parte de la navegación puede quedar oculta. | Alta | Media | Limitar alto al espacio visible, permitir desplazamiento del panel y resolver el cierre al salir del menú sin perder el foco. | 6.3 |
| A3 · `profile.css`, `global.css` | Bordes de campos 1,40:1, indicadores inactivos 2,17:1 y señal de idioma 1,22:1. | Dificultad para distinguir controles y selección. | Alta | Baja | Asegurar al menos 3:1 en señales necesarias y añadir una marca de estado independiente del color. Volver a medir foco y estados. | 6.3 |
| A4 · `ProjectCard.astro`, `project-previews.ts` | Reproducción automática en bucle sin pausa explícita pasados 5 s. | Distracción persistente y falta de control. | Alta | Media | Ofrecer pausa persistente accesible o detener el movimiento antes de superar los cinco segundos. Conservar movimiento reducido y portada. | 6.3 |
| A5 · `HeaderNavigation.astro` | Hallazgo de axe en los dos nombres ES/EN. | Riesgo de discordancia para comandos de voz. | Media | Baja | Mantener ES y EN como palabras visibles dentro de sus nombres accesibles y probar con voz y lector de pantalla. | 6.3 |
| A6 · `content/projects/*.json` | Textos genéricos y errata en HOY. Fotograma sin descripción específica. | Se pierde información artística al escuchar la página. | Media | Media | Revisión editorial bilingüe por función de cada imagen, incluyendo el nombre del enlace ampliable. | 6.3 |
| A7 · `ProjectVideo.astro`, `jijiji.json` y Vimeo | Animatic con AAC y sin pista de texto. Accesibilidad externa pendiente. | Posible pérdida de información audiovisual. | Media | Media | Auditar audio e imagen, preparar subtítulos ES/EN y alternativas cuando correspondan. Validar teclado en Vimeo. | 6.3 |
| A8 · `ProjectLightbox.astro` | La lupa alterna 1× y 2×, la pinza ofrece hasta 4× y el desplazamiento táctil requiere arrastre. | El detalle máximo depende de destreza gestual. | Media | Media | Probar zoom por pasos y desplazamiento mediante controles simples con teclado y toque. | 6.3 |

### Calidad, pruebas y publicación

| ID y componente | Problema y evidencia | Impacto | Prioridad | Complejidad | Solución propuesta | Fase |
| --- | --- | --- | --- | --- | --- | --- |
| T1 · `package-lock.json`, Astro/SVGO | Tres avisos moderados en `css-what@7.0.0`, cuatro paquetes señalados. | Riesgo de la cadena de compilación. | Media | Media | Comprobar versiones compatibles corregidas en una rama aparte, revisar cambios de salida y repetir auditoría. | 6.4 |
| T2 · `src/content.config.ts`, `config/profile.ts` | Validación sintáctica sin control general de existencia de medios públicos ni rechazo uniforme de texto en blanco. | Un error editorial futuro puede llegar al sitio. | Media | Media | Comprobar rutas locales, textos tras recorte, pistas por idioma y avisar de material provisional antes de publicar. | 6.4 |
| T3 · `ProjectLightbox.astro`, `Showreel.astro`, `VimeoPlayer.astro` | Al fallar el JPEG no aparece recuperación. Inicio oculta el enlace alternativo al reel. Advertencia por permisos duplicados. | Posible interrupción de la exploración si falla un medio. | Media | Media | Dar estado localizado, reintento o recurso alternativo, enlace directo al reel y unificar atributos de pantalla completa tras probar compatibilidad. | 6.4 |
| T4 · `AGENTS.md`, `docs/gestion-de-contenido.md` | Límite de cuatro, comportamiento táctil, ejemplo HOY y archivos de ejemplo desactualizados. | Edición incorrecta y ejemplos imposibles de compilar tal cual. | Media | Baja | Alinear la guía y las convenciones con README, componentes y JSON reales. Verificar ejemplos de forma automática. | 6.4 |
| T5 · `FeaturedGallery.astro`, `ProjectGrid.astro`, `global.css` | Proporciones dependientes de Luciente, alternativas inconsistentes y variable sin uso. | Fragilidad al sustituir una obra o ajustar el diseño. | Baja | Baja | Centralizar la proporción y su unidad, probar ausencia de Luciente y retirar opciones obsoletas solo tras confirmar que no se usan. | 6.4 |
| T6 · `ProjectLightbox.astro`, `src/assets/projects/` | Lógica de gestos, animación y precarga concentrada. Dos originales sin referencia de colección. | Mayor coste de mantenimiento y revisión de recursos. | Baja | Media | Separar responsabilidades tras cubrir regresiones. Inventariar y etiquetar archivos de reserva sin borrar originales. | 6.4 |
| V1 · `package.json` y automatización | Sin conjunto versionado de pruebas funcionales. Faltan dispositivos, lectores, servicios y medición de campo. | Regresiones de interacción o accesibilidad difíciles de detectar. | Alta | Media | Automatizar recorridos clave y combinar con validación manual física, verificación de publicación y datos de campo. | 6.5 / 7 |
| P1 · Cloudflare Pages, `public/_redirects` y configuración externa | Host definitivo, cabeceras, caché, servicio de correo y reproducción pública pendientes de prueba. | No se puede dar por validada la operación externa. | Alta | Media | Comprobar dominio, HTTP, políticas, permisos de Vimeo y configuración de Formspree desde una red con acceso. Requerir autorización para el envío real. | 7 |

## 10. Recomendaciones priorizadas

1. **Optimizar la primera exploración móvil (R1, R2).** Empezar por la correspondencia entre el tamaño declarado y el efectivo, la entrega de las tarjetas próximas y la reserva de espacio del carrusel. Repetir exactamente las dos pruebas de deslizamiento y comparar tiempo de espera, KiB, LCP y CLS. Probar el salto al último elemento, el historial y navegación sin JS.
2. **Separar la lectura de la obra del coste del detalle máximo (R3, R4).** Añadir escalones entre el último tamaño de ficha y el máster. Medir el primer contenido visible del visor y la descarga de vecinos. Validar con la artista la nitidez a 1×, 2× y 4× antes de establecer límites de distribución.
3. **Controlar video y consumo (R5, A4).** Hacer que una sola previsualización use recursos a la vez, con pausa, portada disponible y comportamiento estable al entrar y salir de pantalla. El presupuesto inicial de menos de 2 MB por clip proviene de la guía y debe contrastarse con la calidad visual.
4. **Resolver barreras de uso y preparar la publicación (A1–A3, S1, S4).** Dar visibilidad al salto, asegurar el recorrido completo del menú y reforzar señales de controles. Preparar las URL absolutas y la respuesta 404 antes del cambio de dominio.
5. **Reducir el riesgo de regresión (T1–T6, V1, P1).** Conservar los escenarios de esta auditoría como referencia, revisar alertas en un cambio específico y validar el entorno real. Una actualización de dependencias mezclada con cambios visuales dificultaría atribuir variaciones de rendimiento.

Las prioridades reflejan lo observado en esta fase. Los objetivos que siguen son criterios propuestos para validar cambios futuros. Ninguna reducción de bytes o tiempo se da por conseguida.

## 11. Propuesta de implementación para las siguientes fases

| Fase | Entrega propuesta | Criterio de salida verificable |
| --- | --- | --- |
| **6.1 · Rendimiento y recursos** | R1–R6. Comparar primero selección de portada y montaje. Después, variantes de ficha, carga del visor y clips. | Repetir tres o más veces cada perfil con condiciones equivalentes y conservar mediana y rango. Objetivos iniciales de laboratorio de LCP ≤ 2500 ms y CLS ≤ 0,10, una sola preview activa, sin descargas indiscriminadas de originales. Comparar la espera al centrar Infantil y HOY y revisar detalle artístico en DPR 1, 2 y 3. |
| **6.2 · SEO** | S1–S4. Origen configurable, alternativos y canónicas, sitemap, robots, metadatos sociales, datos estructurados y página de error. | Analizar todos los HTML y comprobar una canonical por página indexable, enlaces recíprocos completos, rutas del sitemap y textos revisados. Verificar posteriormente en el dominio. |
| **6.3 · Accesibilidad** | A1–A8. Foco, menú, contraste, contenido audiovisual, controles y descripciones. | Completar navegación solo con teclado y con un puntero, incluido paisaje corto. Validar zoom a 200 % y 400 %, alto contraste, movimiento reducido, lectores y medios. Repetir axe y revisar manualmente los estados dinámicos. |
| **6.4 · Calidad y mantenimiento** | T1–T6. Actualización compatible evaluada, validaciones de contenido, recuperación de errores y documentación coherente. | Repetir instalación limpia, `check`, `build` y `audit`. Documentar cualquier alerta residual y su alcance. Probar archivos ausentes, medios fallidos, textos vacíos y ejemplos editoriales. |
| **6.5 · Testing integral** | V1. Automatizar la matriz de rutas, condiciones de red y estados del visor, con medios y formulario interceptados. | Registrar sistema, navegador, versión, DPR y dispositivo. Cubrir Chromium, Firefox y WebKit, además de Chrome en Android y Safari en iPhone físicos, VoiceOver y TalkBack. Comprobar caché fría y caliente, orientación, cancelación del gesto, vuelta desde segundo plano, historial, teclado y desplazamiento. |
| **7 · Publicación definitiva** | P1 y validación pública de S1–S4. Dominio, HTTPS, políticas de caché y seguridad, servicios e indexación. | Probar 200/301/404, cabeceras, redirecciones y duplicados de host. Verificar sitemap, robots, tarjetas sociales, permisos de Vimeo, correo autorizado y privacidad. Repetir Lighthouse con terceros reales y contrastar con la línea de base local. |

Tras publicar, recopilar métricas de usuarios reales con una fuente adecuada y respetuosa de la privacidad. Cuando exista una muestra suficiente, evaluar por separado móvil y escritorio en el percentil 75. Como referencias de campo, LCP ≤ 2,5 s, CLS ≤ 0,10 e INP ≤ 200 ms. Hasta disponer de esos datos, mantener el INP como no disponible.

### Referencias de validación

- [WCAG 2.2, recomendación del W3C](https://www.w3.org/TR/WCAG22/)
- [Métricas web y umbrales de campo](https://web.dev/articles/vitals)
- [Medición de la presentación de elementos](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceElementTiming)
- [Versiones localizadas y enlaces alternativos](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Comportamiento de las rutas y errores en Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)
