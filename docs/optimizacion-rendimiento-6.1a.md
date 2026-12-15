# Fase 6.1A · Carruseles y portadas responsive

## 1. Problemas abordados

Esta fase cubre R1 y R2 de la [auditoría técnica de la fase 6.0](auditoria-tecnica.md#rendimiento-y-recursos). La referencia de código es `f183884`, que incluye la auditoría y el mismo sitio evaluado en `f5705cc`.

- **R1.** Las seis portadas competían desde el ingreso. En Inicio a 430 px con DPR 3, el ancho anunciado de 94vw llevaba a elegir 1600 px para Ilustración infantil. La caja medía 329 px. En el carrusel de Ilustraciones, las esperas de referencia al llegar a Infantil y HOY fueron 4,48 s y 1,64 s.
- **R2.** Los indicadores y el centrado aparecían después de la primera disposición. La auditoría registró CLS móvil de 0,224 en Inicio y 0,150 en Ilustraciones.

## 2. Soluciones implementadas

**Ancho y calidad.** Inicio descuenta los dos márgenes del contenedor y los 12 px de relleno horizontal antes de calcular el 86 % de la tarjeta. Ilustraciones ocupa el ancho de la ventana en móvil y conserva el 86vw de la tarjeta. En ambos casos se multiplica el ancho por el mayor entre 1 y la proporción de la imagen dividida por la del marco. Así se conserva detalle cuando `object-fit: cover` recorta los laterales. En escritorio se descuentan los espacios entre columnas y se respetan los límites de 1100 y 1360 px. Las destacadas anchas cuentan dos columnas más la separación interna.

Se agregaron candidatos WebP de 480, 560, 768, 1024 y 1400 px a las portadas de estas dos vistas. El límite sigue siendo el menor entre 1600 y el ancho original. Cada navegador aplica el DPR al evaluar `sizes`. El build produjo 349 transformaciones frente a las 314 anteriores. Es un coste adicional de generación, sin transformar ni reemplazar los archivos fuente.

**Descarga.** La primera imagen conserva prioridad alta y la segunda se solicita con prioridad normal. La anterior circular, visible como franja a la izquierda, empieza con un WebP de hasta 400 px. Las demás usan una fuente transparente embebida en `picture` únicamente cuando coinciden la consulta móvil y `scripting: enabled`. El navegador puede seleccionar el WebP habitual de `img` sin esperar al script en escritorio y con JavaScript desactivado.

Durante el desplazamiento se identifica la tarjeta más próxima al centro. Se activa su imagen y se preparan las vecinas, conservando la versión liviana de la última mientras la primera está centrada. El salto por indicador y el foco de teclado activan directamente el destino y sus vecinas. Cada fuente temporal se retira una sola vez por nodo. Original y copias se actualizan juntos. Se mantiene el ajuste final al terminar el desplazamiento nativo.

**Estabilidad.** Los botones salen del servidor con texto ES/EN, estado inicial y las mismas dimensiones y márgenes que tenían tras el montaje. Se muestran bajo 768 px en Inicio y bajo 640 px en Ilustraciones cuando hay al menos dos obras. En escritorio y con JavaScript desactivado no reservan altura. El margen inicial de la primera tarjeta equivale a la mitad del espacio sobrante y desaparece al insertar las copias.

## 3. Archivos modificados

| Archivo | Intervención |
| --- | --- |
| `src/components/FeaturedGallery.astro` | Cálculo de anchos en Inicio, datos de posición e indicadores. |
| `src/components/ProjectGrid.astro` | Cálculo de anchos de Ilustraciones y activación específica del carrusel. La grilla de Animación conserva su estrategia. |
| `src/components/ProjectCard.astro` | Candidatos, selección nativa y vista previa del extremo anterior. |
| `src/components/CarouselIndicators.astro` | Nuevo componente compartido para generar los controles en el HTML inicial. |
| `src/scripts/illustration-carousel.ts` | Conexión de botones, carga por cercanía, sincronización de copias y navegación circular. |
| `src/styles/global.css` | Centrado inicial, visibilidad responsive de los botones y conservación del marco de las portadas. |
| `docs/optimizacion-rendimiento-6.1a.md` | Método, resultados y límites de esta fase. |

## 4. Estrategias evaluadas y descartadas

| Estrategia | Resultado o fundamento |
| --- | --- |
| Seis portadas anticipadas | Versión de referencia. Penaliza el primer ingreso móvil. Se conserva la disponibilidad simultánea de la grilla en escritorio. |
| Tres portadas completas y las demás por proximidad | En una prueba intermedia, Infantil se presentó a 5768 ms tras quedar centrada a 3352 ms. HOY se presentó a 6672 ms tras quedar centrada a 4393 ms. Las esperas fueron 2,42 y 2,28 s. HOY empeoró frente a la auditoría. La anterior circular usaba 490 382 bytes. |
| Primera y siguiente completas, anterior liviana y resto por proximidad | Estrategia elegida. La franja anterior usa 32 074 bytes a 390 px y DPR 3. Al recorrer todo el carrusel se puede solicitar una segunda resolución de esa misma obra. |
| Carga diferida general o prioridad alta para todas | Descartadas por diseño, sin atribuirles una medición. La primera deja la anticipación de tarjetas laterales al umbral del navegador y la segunda elimina la distinción de la portada inicial. |
| Reducir todos los anchos sin considerar el recorte | Descartada por riesgo de pérdida de detalle. Algunas variantes de HOY aumentan de tamaño para cubrir la altura del marco al DPR solicitado. |

## 5. Comparación de métricas

### Lighthouse

Se usaron compilaciones de producción servidas con `npm run preview` en `127.0.0.1:4190`. Se ejecutaron tres navegaciones independientes por página, perfil y versión, **24 informes en total**. Se repitió también la versión anterior para tener tres pasadas de escritorio y condiciones comparables. El primer registro histórico móvil de la fase 6.0 fue 87 puntos en Inicio y 91 en Ilustraciones. Las tablas usan las nuevas series comparativas.

Lighthouse 13.8.0 y Chromium 156.0.8078.79 en Linux, con almacenamiento reiniciado por navegación y `--blocked-url-patterns='*vimeo.com/*'` como en la auditoría. Móvil usa 412 × 823, DPR 1,75, RTT 150 ms, 1638,4 kb/s y CPU ×4. Escritorio usa `--preset=desktop`, 1350 × 940, DPR 1, RTT 40 ms, 10 240 kb/s y CPU ×1. Las herramientas de medición se ejecutaron fuera de las dependencias del proyecto.

Cada celda muestra **mediana (mínimo–máximo)**. Los tiempos se redondean a milisegundos y el CLS a tres decimales. Los totales son bytes transferidos según `resource-summary`. En Inicio incluyen el intento de iframe de Vimeo bloqueado con cero bytes. Imágenes incluye el logo.

| Página y perfil | Versión | Rendimiento | LCP (ms) | FCP (ms) | CLS | TBT (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Inicio móvil | Antes | 87 (87–87) | 2 485 (2 485–2 489) | 760 (760–764) | 0,224 (0,224–0,224) | 0 (0–64) |
| Inicio móvil | Después | 100 (100–100) | 1 661 (1 659–1 694) | 761 (759–1 129) | 0,000 (0,000–0,000) | 0 (0–8) |
| Inicio escritorio | Antes | 100 (100–100) | 348 (347–350) | 210 (208–274) | 0,000 (0,000–0,000) | 0 (0–0) |
| Inicio escritorio | Después | 100 (100–100) | 354 (345–432) | 214 (210–217) | 0,000 (0,000–0,000) | 0 (0–0) |
| Ilustraciones móvil | Antes | 94 (92–99) | 1 958 (1 881–2 408) | 758 (756–1 137) | 0,149 (0,000–0,150) | 0 (0–0) |
| Ilustraciones móvil | Después | 99 (99–100) | 1 958 (1 806–1 958) | 758 (756–1 140) | 0,000 (0,000–0,000) | 0 (0–0) |
| Ilustraciones escritorio | Antes | 100 (100–100) | 466 (463–555) | 206 (203–212) | 0,000 (0,000–0,000) | 0 (0–0) |
| Ilustraciones escritorio | Después | 100 (100–100) | 431 (349–437) | 211 (209–214) | 0,000 (0,000–0,000) | 0 (0–0) |

| Página y perfil | Versión | Solicitudes | Bytes totales | Bytes de imágenes |
| --- | --- | ---: | ---: | ---: |
| Inicio móvil | Antes | 15 (15–15) | 1 019 146 (1 019 146–1 019 146) | 928 628 (928 628–928 628) |
| Inicio móvil | Después | 12 (12–12) | 279 072 (279 072–279 072) | 187 834 (187 834–187 834) |
| Inicio escritorio | Antes | 15 (15–15) | 328 694 (328 694–328 694) | 238 176 (238 176–238 176) |
| Inicio escritorio | Después | 15 (15–15) | 329 414 (329 414–329 414) | 238 176 (238 176–238 176) |
| Ilustraciones móvil | Antes | 14 (14–14) | 601 769 (601 769–601 769) | 511 460 (511 460–511 460) |
| Ilustraciones móvil | Después | 11 (11–11) | 301 285 (301 285–301 285) | 210 270 (210 270–210 270) |
| Ilustraciones escritorio | Antes | 14 (14–14) | 601 769 (601 769–601 769) | 511 460 (511 460–511 460) |
| Ilustraciones escritorio | Después | 14 (14–14) | 330 985 (330 985–330 985) | 239 970 (239 970–239 970) |

Las seis pasadas móviles de la nueva versión cumplieron ambos objetivos. El LCP más alto fue de 1958 ms, por debajo de 2500 ms, y el CLS fue de 0,000 frente al límite de 0,10. En Inicio, la mediana de LCP bajó 824 ms. En Ilustraciones se mantuvo en 1958 ms y se redujo la variación entre pasadas.

En móvil, los bytes totales bajaron un 72,6 % en Inicio y un 49,9 % en Ilustraciones. Las imágenes pesaron un 79,8 % y un 58,9 % menos, respectivamente. En escritorio ambas páginas conservaron los 100 puntos. Inicio transfirió 720 bytes adicionales con el mismo peso de imágenes. En Ilustraciones las imágenes pasaron de 511 460 a 239 970 bytes.

### Deslizamientos en red lenta

Se repitió el recorrido de la fase 6.0 en `/ilustraciones/` mediante Playwright y CDP. Cada destino empezó en un contexto nuevo, con pantalla de 390 × 844, DPR 3, caché desactivada, latencia de 150 ms, descarga de 200 000 bytes/s y sin ralentización de CPU. Desde unos 1500 ms se hicieron dos o tres deslizamientos de x = 310 a 67 en y = 375, con nueve movimientos separados por pausas de 18 ms y 490 ms de espera tras soltar.

Se verificaron la posición central y el indicador y se registró `performance.now()` en ese momento. La espera termina en `renderTime` de Element Timing para el WebP de la tarjeta centrada, con unos 335 px visibles. Se excluyeron las fuentes temporales y las intersecciones parciales. La comparación usa el mismo punto de comprobación de la auditoría, sin inferir el instante exacto en que terminó el ajuste nativo.

| Obra | Pasada | Centrada (ms) | Fin de respuesta (ms) | Presentación (ms) | Espera (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| Infantil | 1 | 3313 | 4191 | 4212 | 899 |
| Infantil | 2 | 3308 | 4301 | 4316 | 1008 |
| Infantil | 3 | 3317 | 4245 | 4264 | 947 |
| HOY | 1 | 4224 | 5105 | 5116 | 892 |
| HOY | 2 | 4244 | 5104 | 5128 | 884 |
| HOY | 3 | 4101 | 5151 | 5160 | 1059 |

La espera de **Ilustración infantil** pasó de 4480 ms a una mediana de **947 ms** (899–1008 ms), un 78,9 % menos. La de **HOY** pasó de 1643 ms a **892 ms** (884–1059 ms), un 45,7 % menos. Para cada obra se compara una observación histórica con tres pasadas nuevas. En las seis pasadas la transferencia seguía en curso al centrar la tarjeta. La mejora reduce la espera en esta red, aunque todavía puede verse la tarjeta sin la imagen durante un desplazamiento rápido.

### Resoluciones elegidas

Se leyó `currentSrc` después de seleccionar Infantil y preparar la vecina HOY. Se comprobaron las dimensiones físicas del archivo y los bytes de cuerpo en Resource Timing. Las dos compilaciones se sirvieron a Chromium con los archivos de cada build. En las tablas se separa el peso del cuerpo WebP de los totales de Lighthouse, que incluyen cabeceras.

**Inicio · Ilustración infantil**

| Ancho / DPR | Caja CSS | Antes, px | Antes, bytes | Después, px | Después, bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| 320 / 2 | 237 | 650 × 919 | 75 004 | 480 × 679 | 35 610 |
| 390 / 1 | 297 | 400 × 566 | 25 320 | 400 × 566 | 25 320 |
| 390 / 2 | 297 | 900 × 1273 | 171 442 | 650 × 919 | 75 004 |
| 390 / 3 | 297 | 1200 × 1697 | 340 582 | 900 × 1273 | 171 442 |
| 412 / 1,75 | 314 | 900 × 1273 | 171 442 | 560 × 792 | 52 986 |
| 430 / 3 | 329 | 1600 × 2263 | 627 420 | 1024 × 1448 | 233 260 |
| 768 / 2 | 226 | 650 × 919 | 75 004 | 480 × 679 | 35 610 |
| 1024 / 1 | 302 | 400 × 566 | 25 320 | 400 × 566 | 25 320 |
| 1440 / 1 | 352 | 400 × 566 | 25 320 | 400 × 566 | 25 320 |
| 1920 / 1 | 352 | 400 × 566 | 25 320 | 400 × 566 | 25 320 |

**Ilustraciones · Ilustración infantil**

| Ancho / DPR | Caja CSS | Antes, px | Antes, bytes | Después, px | Después, bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| 320 / 2 | 275 | 650 × 919 | 75 004 | 560 × 792 | 52 986 |
| 390 / 1 | 335 | 400 × 566 | 25 320 | 400 × 566 | 25 320 |
| 390 / 2 | 335 | 900 × 1273 | 171 442 | 768 × 1086 | 108 444 |
| 390 / 3 | 335 | 1200 × 1697 | 340 582 | 1024 × 1448 | 233 260 |
| 412 / 1,75 | 354 | 650 × 919 | 75 004 | 650 × 919 | 75 004 |
| 430 / 3 | 370 | 1200 × 1697 | 340 582 | 1200 × 1697 | 340 582 |
| 768 / 2 | 344 | 900 × 1273 | 171 442 | 768 × 1086 | 108 444 |
| 1024 / 1 | 301 | 400 × 566 | 25 320 | 400 × 566 | 25 320 |
| 1440 / 1 | 424 | 650 × 919 | 75 004 | 480 × 679 | 35 610 |
| 1920 / 1 | 436 | 650 × 919 | 75 004 | 480 × 679 | 35 610 |

**Ilustraciones · HOY**

| Ancho / DPR | Caja CSS | Antes, px | Antes, bytes | Después, px | Después, bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| 320 / 2 | 275 | 650 × 798 | 82 664 | 650 × 798 | 82 664 |
| 390 / 1 | 335 | 400 × 491 | 38 936 | 400 × 491 | 38 936 |
| 390 / 2 | 335 | 900 × 1105 | 130 540 | 900 × 1105 | 130 540 |
| 390 / 3 | 335 | 1200 × 1473 | 201 152 | 1200 × 1473 | 201 152 |
| 412 / 1,75 | 354 | 650 × 798 | 82 664 | 768 × 943 | 106 290 |
| 430 / 3 | 370 | 1200 × 1473 | 201 152 | 1400 × 1718 | 249 786 |
| 768 / 2 | 344 | 900 × 1105 | 130 540 | 768 × 943 | 106 290 |
| 1024 / 1 | 301 | 400 × 491 | 38 936 | 400 × 491 | 38 936 |
| 1440 / 1 | 424 | 650 × 798 | 82 664 | 480 × 589 | 51 862 |
| 1920 / 1 | 436 | 650 × 798 | 82 664 | 480 × 589 | 51 862 |

En Inicio a **430 px y DPR 3**, los 329 px CSS de Infantil requieren unos 987 píxeles de ancho. Chromium eligió el WebP de **1024 × 1448** (227,8 KiB) en lugar del de 1600 × 2263 (612,7 KiB). Se ahorró un 62,8 % del cuerpo de esa respuesta.

En Ilustraciones, con el mismo perfil, HOY pasó de 1200 a 1400 px y de 201 152 a 249 786 bytes. El incremento permite cubrir la altura del marco sin perder resolución al recortar los lados. A 390 px y DPR 3 se mantuvo el mismo archivo de HOY en ambas versiones, por lo que la menor espera en red lenta se obtuvo sin reducir el peso de esa portada.

### Aislamiento de los desplazamientos

En otra prueba de 412 × 823 y DPR 1,75 se retuvieron primero los módulos JS y las fuentes WOFF2. Se liberó el JS tras la primera disposición, se midió la geometría y luego se liberaron las fuentes. Se registraron entradas de `layout-shift` sin interacción reciente.

| Medición en px CSS | Antes del cambio, sin montar → montado | Después del cambio, sin montar → montado |
| --- | --- | --- |
| Inicio, x de la primera tarjeta | 23,19 → 49,06 | 48,78 → 49,06 |
| Inicio, y del reel | 625,45 → 663,84 | 663,84 → 663,84 |
| Ilustraciones, x de la primera tarjeta | 0,02 → 28,58 | 28,84 → 28,58 |
| Ilustraciones, y del pie | 737,00 → 765,97 | 765,97 → 765,97 |

El alto de la lista permaneció en 486,95 px en Inicio y 537,41 px en Ilustraciones. En la referencia, el cambio de posición de las tarjetas y la inserción de indicadores coincidieron con entradas de 0,2240 y 0,1494. En el nuevo montaje, el cambio horizontal residual fue inferior a 0,3 px y no hubo entradas. Liberar las fuentes después no generó desplazamientos adicionales en esta prueba. Por ese motivo se conservaron las fuentes y el diseño.

## 6. Resultados de las pruebas funcionales

- `npm ci` instaló el árbol bloqueado sin actualizar versiones. `npm run check` revisó 54 archivos con 0 errores, advertencias o sugerencias. `npm run build` generó 28 páginas y 349 variantes. No hubo cambios en dependencias, originales, JSON, fichas, visor, videos ni en el informe de la fase 6.0.
- A 320, 390, 430, 768, 1024, 1440 y 1920 px de ancho por 850 de alto se probaron Inicio e Ilustraciones en ES/EN con y sin JS. Las 56 combinaciones conservaron ancho de documento dentro de la ventana y portadas decodificables al recorrerlas. Los botones solo aparecieron en los carruseles activos. Con JS desactivado se abrió Infantil desde ambas páginas ES. La lista mantiene desplazamiento nativo sin el bucle añadido por JS.
- A 390 × 844 y DPR 3 se probó el ingreso en frío, una segunda navegación con caché disponible, ambos cruces de extremo, una vuelta completa y cinco gestos sucesivos con pausas de 80 ms. Coincidieron tarjeta real e indicador después de estabilizar el scroll. Los altos se mantuvieron en 462 px en Inicio y 511 px en Ilustraciones. Se conservó la selección al pasar a 900 px y volver a 390.
- Hubo tres solicitudes WebP de portada al entrar en cada carrusel y tres revalidaciones de 300 bytes cada una en la siguiente visita local. Al completar la vuelta se registraron siete URL WebP distintas para seis obras, contando las dos resoluciones de Vampirxs. No se observaron transferencias de URL duplicadas por las cuatro copias. Se excluyeron de la tabulación y se comprobó que no duplicaran identificadores.
- Se probaron saltos a indicadores distantes y flechas de teclado entre la primera y la última tarjeta. Los nueve recorridos de navegación terminaron sin excepciones ni errores de consola. Se mantuvo la advertencia previa de Chromium sobre `allowfullscreen` del iframe. Las transiciones compartidas de Infantil desde Inicio y de Rebélate desde Ilustraciones funcionaron al entrar y regresar. Luciente conservó su fundido al tener imágenes diferentes. Se comprobó cambio ES → EN → ES, atrás, adelante, selección restaurada y movimiento reducido a 390 y 1440 px.
- Se compararon capturas de Infantil en Inicio a 390 px con DPR 1 y 2 y a 430 px con DPR 3, junto con HOY en Ilustraciones a 430 px con DPR 3. A DPR 1 las capturas de Infantil fueron idénticas. Al cambiar de candidato se aprecian pequeñas diferencias de textura en el fondo oscuro, sin pérdida significativa de detalle a tamaño de presentación ni cambios de encuadre. En las 20 comparaciones de geometría tras el montaje, la diferencia máxima de posición o tamaño entre versiones fue de 0 px CSS en móvil y 0,313 px CSS en escritorio.

## 7. Limitaciones

Las mediciones provienen de Chromium de Linux y emulación de tamaño, densidad, tacto y red. No se probó en dispositivos físicos, Safari ni Firefox. En Lighthouse se excluyó Vimeo y en los recorridos se interceptaron los iframes. Estas cifras no predicen la experiencia del CDN, del reproductor real o de usuarios de campo. Tres pasadas describen variación local, sin establecer significación estadística.

La descarga selectiva utiliza la consulta de medios `scripting`. Si un navegador no reconoce la condición de la fuente, conserva la imagen normal. Un bloqueo del módulo con el motor de JS habilitado es distinto de desactivar JavaScript en el navegador. La prueba sin JS cubre esta última situación. El catálogo actual no tiene destacadas anchas en Inicio, por lo que la fórmula de dos columnas se revisó en código.

## 8. Recomendaciones pendientes

1. Repetir las pruebas de red y saltos rápidos en Android e iOS físicos con caché fría y caliente, incluyendo la navegación en sentido inverso desde la primera tarjeta.
2. Validar las texturas y el recorte con la artista en pantallas de alta densidad. Repetir la selección de candidatos si cambia la proporción de referencia, se incorporan destacadas anchas o se ajustan márgenes y separaciones.
3. Contrastar el resultado en el despliegue real con las políticas de caché y los terceros activos. Conservar por separado las mediciones de laboratorio y de campo.
