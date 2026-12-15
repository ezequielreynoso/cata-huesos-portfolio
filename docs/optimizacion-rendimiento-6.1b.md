# Fase 6.1B · Imágenes de fichas y lightbox

## 1. Diagnóstico y estrategia

Alcance exclusivo de R3 y R4 de la [auditoría técnica](auditoria-tecnica.md#44-fichas-y-visor). La comparación parte de `ead69e2`, con las mejoras de [6.1A](optimizacion-rendimiento-6.1a.md). Los carruseles, el contenido, los originales, los reproductores y las dependencias permanecen intactos.

**R3.** El escalón posterior a 1280 px era el ancho del original. Luciente llegaba a servir 8625 px en una caja de 800 px. En móvil, Infantil saltaba de 640 a 960 px aunque necesitaba unos 661. Las dos ilustraciones de proceso también entraban en el umbral de carga nativa durante la navegación inicial.

**R4.** El visor usaba los enlaces directos de la obra activa y sus dos vecinas. Abrir HOY descargaba 17,76 MiB adicionales. Ahora la ficha provee tanto la primera representación como la lista de alternativas WebP. El JPEG original sigue en el enlace para abrirlo directamente y para la navegación sin JavaScript.

## 2. Archivos modificados

| Archivo | Cambio |
| --- | --- |
| `src/components/project/ProjectImage.astro` | Tamaños reales, candidatos y prioridades. Expone las dimensiones de origen y un segundo conjunto de WebP para detalle. |
| `src/scripts/lightbox-images.ts` | Selección según ancho efectivo, decodificación en segundo plano, precarga y descarte de respuestas obsoletas. |
| `src/components/project/ProjectLightbox.astro` | Conecta la selección con apertura, cambios de obra, zoom, redimensionamiento y cierre. Reutiliza un vecino si hay dos obras. |
| `src/styles/project.css` | Fija la geometría del visor según el original mientras cambia el recurso y permite medir inmediatamente el zoom con movimiento reducido. |
| `docs/optimizacion-rendimiento-6.1b.md` | Método, resultados y límites. |

`ProjectPage.astro` ya distingue imagen principal, portada dividida, galería y video. Conserva el marcado de transición, las rutas ES/EN y el orden de galería y proceso. No fue necesario modificarlo.

## 3. Criterios de resolución

### Ficha

- `sizes` reproduce el ancho disponible después de los dos márgenes de `.shell`, hasta 1000 px y el `maxWidth` de cada figura. La portada ilustrada conserva el límite de alto de 680 px. En la vista dividida desde 768 px se descuenta el espacio central y se toma la fracción 1,8/2,8. Las secundarias de media fila descuentan la separación de grilla y dividen por dos desde 640 px. Una figura `full` conserva la fila completa.
- El navegador aplica el DPR. La principal usa carga inmediata y prioridad alta. Galería y proceso usan `loading="lazy"` y prioridad baja. Una secundaria puede entrar pronto si se encuentra cerca de la ventana. Se preserva el criterio de carga cuando la ficha comienza con video.
- La principal parte de 360, 480, 672, 800, 960, 1280 y 1600 px. Las secundarias parten de 360, 512, 672, 960, 1280 y 1600 px. El tope de ficha es 2048 px o 1600 para las secundarias de media fila. Se recorta al ancho real y se omiten escalones a menos de un 5 % del último. El `src` alternativo del elemento se limita a 1280 px.

### Visor

1. Se reutiliza el `currentSrc` completo de la ficha. Si la descarga todavía está pendiente, se inicia una vista previa con el menor candidato. Para cada vecina se reutiliza el recurso disponible o se pide únicamente la vista previa. En galerías de dos imágenes ambas direcciones comparten nodo y URL. En una obra única se omite la precarga.
2. Se calcula la demanda con el ancho CSS real del visor multiplicado por el DPR. Ese ancho ya incluye la escala de la lupa o de la pinza y el ajuste por altura. Se admite alrededor de un 5 % de margen para evitar saltos marginales. Se evalúa al abrir o navegar y tras 120 ms sin cambios de escala o de tamaño. La animación de la lupa y el doble toque sigue durando 280 ms.
3. Los pasos de detalle usan WebP de calidad 85 con un máximo de 4096 px o el ancho real si es menor. Se evalúan 2048 y 3072 px por encima del límite normal y por debajo del 80 % del último escalón. Se omite un último paso que gane como máximo un 5 % sobre el de la ficha. Las 52 imágenes ampliables del catálogo tienen entre 5 y 10 tamaños en total, con mediana de 8.
4. Las solicitudes pendientes se comparten por URL. La variante se decodifica fuera del elemento visible. Antes del cambio se comprueban el diálogo, la identidad de la vista y que el ancho mejore el ya presentado. Cambiar de obra o cerrar invalida la vista. Una respuesta tardía puede terminar de transferirse, pero no puede restaurar una obra anterior. Si la mejora falla, se conserva la versión visible.
5. El tamaño y la proporción se definen a partir del original, independientemente del ancho del WebP. El cambio de URL conserva el nodo, el foco, la escala, el desplazamiento y la captura de punteros.

Pesos de cuerpo de las imágenes principales en la compilación final, sin cabeceras.

| Ficha | Candidatos de ficha, px → KiB | Detalle adicional, px → KiB |
| --- | ---: | ---: |
| Infantil | 360 → 21,2 · 480 → 34,8 · 672 → 79,1 · 800 → 117,2 · 960 → 196,2 · 1280 → 386,6 · 1600 → 612,7 · 2048 → 953,4 | 2480 → 1624,6 |
| HOY | 360 → 32,0 · 480 → 50,6 · 672 → 85,0 · 800 → 109,5 · 960 → 140,5 · 1280 → 216,4 · 1600 → 291,8 · 2048 → 415,9 | 3072 → 791,4 · 4096 → 1072,4 |
| Luciente | 360 → 12,3 · 480 → 19,2 · 672 → 31,6 · 800 → 40,6 · 960 → 54,5 · 1280 → 81,5 · 1600 → 111,6 · 2048 → 166,9 | 3072 → 511,5 · 4096 → 954,5 |

### Costo de generación

Se comparó una ejecución de `npm run build` por versión sin caché de imágenes de Astro. Tiempo real del comando y suma de tamaños de archivos, con 28 páginas en ambos casos. Los originales enlazados también forman parte de `dist`.

| Versión | Tiempo | Archivos | Tamaño de dist | WebP | Tamaño WebP |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6.1A | 54,51 s | 449 | 317,80 MiB | 349 | 67,80 MiB |
| 6.1B | 62,45 s | 583 | 343,55 MiB | 483 | 93,52 MiB |

El costo observado fue de 7,94 s y 25,75 MiB adicionales en la salida estática. Una propuesta intermedia generaba 458 WebP y llevaba `dist` a 357,98 MiB. Se eliminaron tamaños de detalle cercanos al máximo y se agregó una variante liviana de 512 px para columnas de escritorio. Esto redujo el tamaño de publicación a pesar del mayor número de archivos.

## 4. Mediciones antes y después

### Lighthouse en las fichas

Node 24, Chromium en Linux y Lighthouse 13.8.0. Se sirvió cada compilación con `npm run preview` en el puerto 4190. Se repitieron los [perfiles de la auditoría](auditoria-tecnica.md#método-reproducible) con almacenamiento reiniciado, Vimeo bloqueado y tres navegaciones por ficha, versión y perfil. Son 36 informes de producción entre las dos versiones comparadas.

- M usa 412 × 823, DPR 1,75, RTT de 150 ms, 1638,4 kb/s y CPU ×4.
- E usa 1350 × 940, DPR 1, RTT de 40 ms, 10 240 kb/s y CPU ×1.

Las tablas de rendimiento y tiempos muestran mediana (mínimo–máximo). Un valor único indica que coincidieron las tres pasadas al redondear. LCP, FCP y TBT en ms. Los bytes y solicitudes proceden de `resource-summary`. Incluyen la navegación inicial sin abrir el visor.

| Ficha | Perfil | Versión | Puntos | LCP | FCP | CLS | TBT | Solicitudes | Bytes totales | Bytes de imágenes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Infantil | M | Antes | 92 | 3 385 (3 385–3 388) | 910 (910–913) | 0,000 | 0 | 13 | 728 600 | 634 390 |
| Infantil | M | Después | 98 | 2 405 (2 336–2 407) | 992 (911–1 011) | 0,000 | 0 | 13 | 424 854 | 329 912 |
| Infantil | E | Antes | 100 | 469 (467–473) | 249 (247–253) | 0,003 | 0 | 13 | 400 238 | 306 028 |
| Infantil | E | Después | 100 | 353 (348–367) | 253 (248–270) | 0,003 | 0 | 13 | 313 296 | 218 354 |
| HOY | M | Antes | 95 | 2 935 (2 863–2 944) | 913 (910–919) | 0,000 | 0 | 13 | 693 313 | 599 224 |
| HOY | M | Después | 98 | 2 405 (2 405–2 408) | 905 (905–908) | 0,000 | 0 | 13 | 465 563 | 370 726 |
| HOY | E | Antes | 100 | 491 (488–503) | 251 (248–263) | 0,000 | 0 | 13 | 442 319 | 348 230 |
| HOY | E | Después | 100 | 508 (507–515) | 275 (260–298) | 0,000 | 0 | 13 | 391 685 | 296 848 |
| Luciente | M | Antes | 99 | 2 034 (2 034–2 037) | 909 (909–912) | 0,008 | 0 (0–36) | 18 | 634 277 | 539 680 |
| Luciente | M | Después | 100 | 1 587 (1 581–1 588) | 912 (906–1 120) | 0,008 | 0 | 18 | 432 533 | 337 036 |
| Luciente | E | Antes | 100 | 430 (426–431) | 250 (246–251) | 0,000 | 0 | 18 | 496 805 | 402 208 |
| Luciente | E | Después | 100 | 389 (387–389) | 249 (247–287) | 0,000 | 0 | 18 | 434 917 | 339 420 |

La **mediana móvil de Infantil pasó de 3385 a 2405 ms** (−29,0 %). La auditoría había registrado unos 3386 ms. Las tres pasadas finales de cada ficha quedaron bajo 2500 ms en móvil. En Infantil bajó el tráfico inicial un 41,7 %. El FCP móvil de Infantil aumentó 82 ms en la mediana y el LCP de escritorio de HOY subió 17 ms. Las muestras son insuficientes para atribuir estas variaciones pequeñas a un cambio concreto.

En la primera pasada móvil de Infantil, el elemento LCP ocupó 378 px CSS. La imagen pasó de 960 a 672 px, de 201 138 a 81 226 bytes transferidos y mantuvo prioridad alta. Las dos secundarias pasaron en conjunto de 338 964 a 154 398 bytes, con prioridad baja. Hubo 13 solicitudes en ambos casos. La menor competencia se debe a los archivos más livianos. El navegador ya cargaba ambas secundarias en la primera navegación pese a la carga diferida. Estas series no aíslan el efecto de cada política de prioridad.

### Selección real de la ficha

Se comparó `currentSrc` con el WebP en disco. Se registraron el ancho del elemento, las dimensiones físicas del archivo y `encodedBodySize` con Resource Timing. Muestra de la matriz completa de siete anchos y tres DPR por ficha y versión.

| Ficha | Pantalla / DPR | Caja CSS | Antes, px | Antes, bytes | Después, px | Después, bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Infantil | 320 / 2 | 288 | 640 × 905 | 71 924 | 672 × 951 | 80 958 |
| Infantil | 390 / 1 | 357 | 360 × 509 | 21 736 | 360 × 509 | 21 736 |
| Infantil | 390 / 2 | 357 | 960 × 1358 | 200 868 | 800 × 1132 | 120 054 |
| Infantil | 390 / 3 | 357 | 1280 × 1811 | 395 914 | 1280 × 1811 | 395 914 |
| Infantil | 430 / 3 | 394 | 1280 × 1811 | 395 914 | 1280 × 1811 | 395 914 |
| Infantil | 768 / 2 | 438 | 960 × 1358 | 200 868 | 960 × 1358 | 200 868 |
| Infantil | 1024 / 1 | 480 | 640 × 905 | 71 924 | 480 × 679 | 35 610 |
| Infantil | 1440 / 1 | 480 | 640 × 905 | 71 924 | 480 × 679 | 35 610 |
| Infantil | 1440 / 2 | 480 | 960 × 1358 | 200 868 | 960 × 1358 | 200 868 |
| Infantil | 1920 / 3 | 480 | 2480 × 3508 | 1 344 580 | 1600 × 2264 | 627 380 |
| HOY | 320 / 2 | 288 | 640 × 785 | 80 802 | 672 × 825 | 87 016 |
| HOY | 390 / 1 | 357 | 360 × 442 | 32 816 | 360 × 442 | 32 816 |
| HOY | 390 / 2 | 357 | 960 × 1178 | 143 878 | 800 × 982 | 112 148 |
| HOY | 390 / 3 | 357 | 1280 × 1571 | 221 614 | 1280 × 1571 | 221 614 |
| HOY | 430 / 3 | 394 | 1280 × 1571 | 221 614 | 1280 × 1571 | 221 614 |
| HOY | 768 / 2 | 438 | 960 × 1178 | 143 878 | 960 × 1178 | 143 878 |
| HOY | 1024 / 1 | 554 | 640 × 785 | 80 802 | 672 × 825 | 87 016 |
| HOY | 1440 / 1 | 554 | 640 × 785 | 80 802 | 672 × 825 | 87 016 |
| HOY | 1440 / 2 | 554 | 1280 × 1571 | 221 614 | 1280 × 1571 | 221 614 |
| HOY | 1920 / 3 | 554 | 8800 × 10800 | 2 135 786 | 2048 × 2514 | 425 880 |
| Luciente | 320 / 2 | 288 | 640 × 459 | 30 422 | 672 × 481 | 32 366 |
| Luciente | 390 / 1 | 357 | 360 × 258 | 12 608 | 360 × 258 | 12 608 |
| Luciente | 390 / 2 | 357 | 960 × 688 | 55 790 | 800 × 573 | 41 606 |
| Luciente | 390 / 3 | 357 | 1280 × 917 | 83 486 | 1280 × 917 | 83 486 |
| Luciente | 430 / 3 | 394 | 1280 × 917 | 83 486 | 1280 × 917 | 83 486 |
| Luciente | 768 / 2 | 704 | 8625 × 6180 | 3 667 994 | 1600 × 1146 | 114 230 |
| Luciente | 1024 / 1 | 800 | 960 × 688 | 55 790 | 800 × 573 | 41 606 |
| Luciente | 1440 / 1 | 800 | 960 × 688 | 55 790 | 800 × 573 | 41 606 |
| Luciente | 1440 / 2 | 800 | 8625 × 6180 | 3 667 994 | 1600 × 1146 | 114 230 |
| Luciente | 1920 / 3 | 800 | 8625 × 6180 | 3 667 994 | 2048 × 1467 | 170 920 |

A **1440 px y DPR 2**, la principal de Luciente pasó de 8625 × 6180 a **1600 × 1146** para la misma caja de 800 px. El cuerpo WebP bajó de 3 667 994 a **114 230 bytes** (−96,9 %). A 1920 y DPR 3 se aplica el límite de 2048 px. Algunos tamaños intermedios crecen. Por ejemplo, en HOY a 1440 px y DPR 1 se pasa de 640 a 672 px, con 6214 bytes adicionales. En las tres fichas a 390 px y DPR 3 se mantiene la variante de 1280 px.

### Tráfico adicional del visor

Prueba aparte con Playwright y Chromium en los dos builds locales, sin limitar la red. Se hicieron tres recorridos por ficha, versión y perfil, 36 en total. Se compararon 390 × 844 a DPR 3 y 1440 × 900 a DPR 1. Cada recorrido comenzó con un contexto nuevo. Se esperaron 500 ms después de la carga de la ficha antes de abrir la primera obra. Se usó la lupa a 2×, luego una pinza emulada hasta 4×, el botón siguiente, Escape y la reapertura de la primera obra en el mismo documento. Se separaron los registros de Resource Timing antes de cada acción. Las repeticiones fueron independientes. Esta secuencia mide la resolución de la misma obra al ampliar y el costo incremental de avanzar una posición.

**Solicitudes con transferencia / bytes transferidos por acción.** Incluyen las cabeceras que contabiliza Chromium en `transferSize`. Los ceros indican que no hubo tráfico adicional en ese paso. La carga anterior del documento se midió por separado. Los recuentos y transferencias por acción coincidieron en las tres pasadas de cada combinación. Un mismo gasto de red puede distribuirse de manera diferente entre pasos si se interactúa antes.

| Ficha | Perfil | Versión | Abrir | 2× | 4× | Siguiente | Reabrir |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Infantil | 390 | Antes | 3 / 4 333 011 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Infantil | 390 | Después | 0 / 0 | 1 / 1 663 864 | 0 / 0 | 0 / 0 | 0 / 0 |
| HOY | 390 | Antes | 3 / 18 620 352 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| HOY | 390 | Después | 0 / 0 | 1 / 810 690 | 1 / 1 098 430 | 0 / 0 | 0 / 0 |
| Luciente | 390 | Antes | 3 / 8 140 314 | 0 / 0 | 0 / 0 | 1 / 1 027 513 | 0 / 0 |
| Luciente | 390 | Después | 1 / 11 494 | 1 / 524 050 | 1 / 977 750 | 0 / 0 | 1 / 300 |
| Infantil | 1440 | Antes | 3 / 4 333 011 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Infantil | 1440 | Después | 1 / 81 258 | 1 / 396 214 | 1 / 1 663 864 | 1 / 62 026 | 1 / 300 |
| HOY | 1440 | Antes | 3 / 18 620 352 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| HOY | 1440 | Después | 0 / 0 | 1 / 221 914 | 1 / 810 690 | 1 / 141 296 | 0 / 0 |
| Luciente | 1440 | Antes | 3 / 8 140 314 | 0 / 0 | 0 / 0 | 1 / 1 027 513 | 0 / 0 |
| Luciente | 1440 | Después | 2 / 95 280 | 1 / 171 220 | 1 / 977 750 | 0 / 0 | 0 / 0 |

**Apertura desglosada.** Aquí se usan bytes de cuerpo, como en la fase 6.0. La columna de precargas cuenta transferencias adicionales de vecinas, sin contar imágenes reutilizadas de la ficha.

| Ficha | Perfil | Versión | Activa al abrir | Precargas de vecinas | Bytes de vecinas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Infantil | 390 | Antes | 1 891 738 | 2 | 2 440 373 |
| Infantil | 390 | Después | 0 | 0 | 0 |
| HOY | 390 | Antes | 16 207 670 | 2 | 2 411 782 |
| HOY | 390 | Después | 0 | 0 | 0 |
| Luciente | 390 | Antes | 6 426 359 | 2 | 1 713 055 |
| Luciente | 390 | Después | 0 | 1 | 11 194 |
| Infantil | 1440 | Antes | 1 891 738 | 2 | 2 440 373 |
| Infantil | 1440 | Después | 80 958 | 0 | 0 |
| HOY | 1440 | Antes | 16 207 670 | 2 | 2 411 782 |
| HOY | 1440 | Después | 0 | 0 | 0 |
| Luciente | 1440 | Antes | 6 426 359 | 2 | 1 713 055 |
| Luciente | 1440 | Después | 83 486 | 1 | 11 194 |

Con la ficha cargada, **HOY pasó de 18 619 452 bytes de cuerpo a cero adicionales en la apertura** para los dos perfiles. Se reutilizaron las tres imágenes. En las capturas de 390 px la mediana de primera presentación bajó de 1930 a 34 ms. El ahorro de apertura supera el objetivo del 80 % y el tráfico adicional quedó por debajo de 2 MiB. A 390 px, al solicitar después 2× y 4× se transfirieron otros 1 909 120 bytes en conjunto, incluidas las cabeceras. La vista anterior ya había descargado el detalle máximo y por eso ampliar no requería otra solicitud.

A 390 px, Infantil también reutilizó las tres imágenes. En Luciente faltaba la última obra de la galería. Se precargó un WebP de 360 px y 11 194 bytes. Las entradas de 300 bytes al reabrir corresponden a revalidaciones locales. La ficha puede tener un costo significativo antes de abrir el diálogo, especialmente con DPR 3. Los ceros de apertura nunca deben interpretarse como costo total de visita.

### Presentación y disponibilidad de detalle

Se capturaron fotogramas de Chromium mediante CDP al abrir. Para detectar la obra durante el fundido se comparó el área central de cada fotograma con la ficha anterior y el resultado final. Se registró el primer fotograma con una contribución de la imagen final de al menos el 10 % mediante ajuste lineal de los píxeles RGB, descontando el fondo y la vista anterior. El área muestreada abarca el 26 % central del ancho y el 16 % central de la altura. La marca se expresa desde la activación del enlace. Es una medición del contenido capturado por el navegador, sujeta a la cadencia del muestreo y al costo de capturar, sin medición óptica de la pantalla.

Las otras columnas indican ancho del archivo en px y tiempo en ms hasta que `decode()` se resolvió en el elemento del visor para la versión final de cada paso. El reloj arranca en cada acción, antes de iniciar el gesto o la animación. «Misma» indica que se mantuvo la resolución anterior. La presentación puede ocurrir antes de disponer de la variante de mayor detalle. Cuando se reutiliza la imagen de ficha, el instante de decodificación también puede preceder al primer fotograma visible.

| Ficha | Perfil | Versión | Primera presentación (ms) | Lista a 1× | Lista a 2× | Lista a 4× | Lista al avanzar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Infantil | 390 | Antes | 294 (143–1 009) | 2480 px / 205 (176–655) | 2480 px / misma | 2480 px / misma | 1752 px / 23 (21–62) |
| Infantil | 390 | Después | 32 (30–46) | 1280 px / 24 (11–25) | 2480 px / 588 (533–629) | 2480 px / misma | 1280 px / 2 (2–5) |
| HOY | 390 | Antes | 1 930 (1 326–2 269) | 8800 px / 128 (88–192) | 8800 px / misma | 8800 px / misma | 1247 px / 37 (36–45) |
| HOY | 390 | Después | 34 (33–38) | 1280 px / 13 (11–14) | 3072 px / 498 (492–509) | 4096 px / 489 (479–569) | 1247 px / 4 (2–4) |
| Luciente | 390 | Antes | 1 068 (938–1 425) | 8625 px / 639 (600–740) | 8625 px / misma | 8625 px / misma | 3508 px / 63 (62–90) |
| Luciente | 390 | Después | 56 (51–69) | 1280 px / 12 (11–16) | 3072 px / 479 (459–482) | 4096 px / 538 (435–599) | 1280 px / 5 (4–6) |
| Infantil | 1440 | Antes | 245 (134–264) | 2480 px / 136 (112–160) | 2480 px / misma | 2480 px / misma | 1752 px / 22 (21–24) |
| Infantil | 1440 | Después | 46 (38–46) | 672 px / 34 (32–35) | 1280 px / 453 (446–456) | 2480 px / 440 (431–513) | 672 px / 13 (10–15) |
| HOY | 1440 | Antes | 283 (226–288) | 8800 px / 99 (79–107) | 8800 px / misma | 8800 px / misma | 1247 px / 43 (26–60) |
| HOY | 1440 | Después | 53 (42–69) | 672 px / 25 (12–32) | 1280 px / 441 (439–449) | 3072 px / 416 (404–446) | 672 px / 20 (19–27) |
| Luciente | 1440 | Antes | 929 (469–2 115) | 8625 px / 642 (568–1 613) | 8625 px / misma | 8625 px / misma | 3508 px / 70 (43–115) |
| Luciente | 1440 | Después | 68 (68–78) | 1280 px / 34 (28–39) | 2048 px / 461 (431–521) | 4096 px / 433 (419–433) | 1280 px / 5 (2–7) |

### Apertura anticipada en red lenta

Prueba adicional con la ficha todavía en descarga. Se usaron 390 × 844, DPR 3, caché desactivada, 150 ms de latencia y 200 000 bytes/s de bajada, sin ralentización adicional de CPU. Se abrió el visor al conocerse las dimensiones intrínsecas de la principal. Una observación por obra con tiempos de presentación de Element Timing respecto de la apertura. Se identificaron las solicitudes iniciadas antes del clic para evitar atribuirlas al visor.

| Obra | Primera presentación | WebP de 1280 px presentado | Vista previa activa, bytes | Precargas de vecinas, bytes |
| --- | ---: | ---: | ---: | ---: |
| Infantil | 1892 ms | 6024 ms | 21 736 | 24 192 + 22 910 |
| HOY | 2260 ms | 4316 ms | 32 816 | 21 152 + 49 074 |
| Luciente | 1660 ms | 1660 ms | 0 | 11 194 + 10 092 |

En esta prueba de Luciente se completó primero la imagen de la ficha. La solicitud de vista previa de 360 px registró 300 bytes de transferencia y cero de cuerpo. En HOY, las tres respuestas livianas sumaron 103 042 bytes de cuerpo, un 99,4 % menos que los tres originales de la auditoría. La versión de 1280 px ya se estaba descargando con la ficha. En esa misma conexión, al tocar la lupa de HOY, la variante de 3072 px se presentó a los 4965 ms. Durante la espera se mantuvo el WebP de 1280 px ampliado a 729 × 894 px CSS. La posición del desplazamiento se mantuvo en (182, 90) al completarse el cambio.

## 5. Pruebas funcionales

- Se ejecutaron `npm ci`, `npm run check` (55 archivos, cero errores, advertencias o sugerencias) y `npm run build` (28 páginas). Los cambios se limitan a R3 y R4.
- A 320, 390, 430, 768, 1024, 1440 y 1920 px con DPR 1, 2 y 3 se compararon las tres fichas con la versión anterior. En las 126 cargas se comprobó la ausencia de desbordamiento horizontal. En las 63 combinaciones finales se abrió el visor con Enter, se verificó el foco en el cierre, la carga WebP y el retorno al enlace con Escape.
- Se recorrieron con teclado las 52 imágenes de las nueve fichas en español a 1024 px. Se comprobó que se conservaran proporción, texto alternativo y orden, incluyendo proceso y fichas con video. En las 18 rutas ES/EN se compararon los enlaces, textos alternativos y atributos de transición del HTML generado. Los contenidos de Vimeo se interceptaron en las pruebas de navegación.
- Se ensayaron galerías de una y dos obras mediante copias del HTML de HOY modificadas solo en memoria. Se comprobaron controles ocultos en la primera, una sola vecina en la segunda y navegación táctil en ambas direcciones. El catálogo real tiene entre 3 y 20 imágenes por ficha.
- A 390 px se probaron arrastre progresivo, retorno por debajo del umbral, cancelación, seis deslizamientos rápidos, cruces circulares, contador, doble toque para ampliar y reducir, interrupción durante el zoom, pinza a 4×, reducción y desplazamiento con un dedo. La escala del documento permaneció en 1×. Con movimiento reducido, se corrigió la medición del ancho para mantener el punto del doble toque. En Infantil los desplazamientos finales fueron (147, 120) tanto con animación como sin ella.
- A 1440 px y DPR 2 en Luciente, el arrastre con mouse movió la posición de (367, 385) a (552, 477) y se mantuvo al mejorar el detalle. Con el foco sobre la imagen ampliada, la flecha izquierda desplazó el contenido a (512, 477). Con el foco en la barra se verificaron las flechas de navegación, el reinicio de escala y la animación entre imágenes.
- En HOY se retuvo la respuesta de 3072 px para cambiar de obra, cerrar y reabrir, o completar antes la de 4096 px. La respuesta tardía no afectó la nueva posición ni redujo la resolución. Al forzar un fallo de red se conservó el WebP de 1280 px a 2× y se pudo seguir navegando. Se observó el error de red esperado por la simulación.
- Se comprobaron transiciones compartidas de Infantil y Rebélate al entrar y volver, fundido de Luciente, historial y restauración de posición de los carruseles a 390 y 1440 px. También se probó movimiento reducido a 390 px. Se mantuvo la advertencia previa de Chromium sobre los permisos del iframe de Vimeo.
- Sin JavaScript se abrió el JPEG original desde las tres fichas en ES y EN, antes y después. En ambas versiones Chromium indicó que el documento JPEG no admite la transición nativa y se registró un 404 al buscar automáticamente `/favicon.ico` en la vista de imagen suelta. El JPEG cargó correctamente. Los recorridos normales con el visor no registraron errores de consola.

## 6. Evaluación visual

Se compararon 18 capturas del centro de cada obra en Chromium a 390 × 844 y DPR 3, tomadas con la variante correspondiente ya disponible en cada versión a 1×, 2× y 4×.

- **Infantil.** A 1× cambia ligeramente el grano sobre el fondo oscuro. Las marcas amarillas, el contorno de la oreja y el sombreado siguen visibles. A 2× y 4× se usa el ancho completo de 2480 px en WebP. La ampliación a 4× interpola también en la referencia porque el archivo original tiene ese mismo límite.
- **HOY.** Se distinguen las líneas finas de las cejas, el dibujo de los dientes y la trama de la curita. Los bordes cambian ligeramente de suavizado. Las áreas planas de color y la posición del personaje se conservaron al ampliar.
- **Luciente.** Se conserva la transición de color del cielo y se distinguen las luces y las ramas. La textura punteada de las luces y las hojas finas se ven más suaves que en el JPEG de 8625 px. La diferencia se aprecia particularmente al inspeccionar el grano a 4×.

La revisión de estas zonas no sustituye la aprobación artística de las obras completas. El límite de distribución de Luciente es el principal compromiso para revisar con la ilustradora.

## 7. Límites y compromisos

- El ahorro de apertura depende del estado de la ficha y del espacio disponible. Si la obra aún no llegó, ni siquiera la vista previa es instantánea. Una red lenta también puede tardar varios segundos en entregar todo el detalle solicitado.
- El límite de 4096 px controla el peso y la superficie a decodificar. Una ilustración de 1400 px CSS a 4× con DPR alto puede necesitar más píxeles que ese límite. Se conserva el acceso al original. No se midió el consumo de memoria física ni se garantiza la retención de los recursos en la caché del navegador.
- Las cifras corresponden a Chromium 156.0.8078.79 en Linux, con entradas táctiles, tamaño de pantalla y DPR emulados. No se usaron teléfonos físicos. Las políticas de caché del despliegue, la CPU del dispositivo y el comportamiento de cada navegador pueden cambiar tanto la selección como los tiempos.

## 8. Validaciones pendientes

- Comprobar en equipos físicos con Chrome para Android y Safari para iOS la pinza, el doble toque, la continuidad al levantar un dedo, la rotación, el cambio de aplicación y el regreso con poca memoria.
- Repetir en el despliegue real con caché fría y caliente y con conexiones móviles variables. Revisar Firefox y Safari de escritorio.
- Validar con la artista las texturas de Infantil, el entintado de HOY y los degradados de Luciente en pantallas de distintas densidades a 1×, 2× y 4× antes de considerar definitiva la selección de detalle.
