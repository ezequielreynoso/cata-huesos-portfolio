# Fase 6.1C · Videos y recursos multimedia

Los tres clips de distribución suman **2 869 329 bytes frente a 11 548 124 antes** (−75,15 %). Cada archivo queda por debajo de 2 MB. La página puede reproducir una sola vista previa a la vez y permite pausar el movimiento en toda la pestaña. El total de los tres archivos representa el costo de descargarlos completos una vez, independiente del tráfico observado en una visita.

## 1. Diagnóstico

Se verificó que `origin/main` en `9ca127e` incluía [6.1A](optimizacion-rendimiento-6.1a.md) por el PR #13 y [6.1B](optimizacion-rendimiento-6.1b.md) por el #15. El alcance corresponde a R5, R6 y la parte de A4 relativa a previsualizaciones de la [auditoría técnica](auditoria-tecnica.md).

- **R5.** Alcanzaba con que un clip intersectara la pantalla para activarlo en móvil. Cada tarjeta gestionaba su propia reproducción. Al salir se descartaba el archivo incluso si ya estaba disponible. Pánico y Niñas superaban los 5 millones de bytes cada uno.
- **A4.** Los bucles silenciosos carecían de un control explícito de pausa. Se conservan el enlace de la obra y la portada como base sin JavaScript.
- **R6.** Encabezado y pie compartían el PNG transparente de 934 × 283, incluso en pantallas de baja densidad. En Animaciones hay dos portadas de 480 × 480 y una de 1077 × 1077.

## 2. Estrategias evaluadas

### Archivos locales

Se inspeccionaron todos los MP4 de `public/previews/` y `public/videos/` con FFprobe. Se compararon el cambio de contenedor sin recodificar, dos niveles de calidad de x264 y VP9 en WebM. Pesos en bytes de los ensayos sin audio.

| Clip | Copia H.264 | x264 CRF 14 | x264 CRF 17 | VP9 CRF 22 |
|---|---:|---:|---:|---:|
| Con todo este pánico | 5 083 740 | **1 061 352** | 783 945 | 931 620 |
| Niñas | 5 605 314 | **1 328 504** | 1 084 515 | 1 316 537 |
| Jijiji | **479 473** | 604 511 | 478 472 | 549 531 |

Se priorizó H.264 por compatibilidad con móviles y por la conservación de la textura a CRF 14. En Niñas el ahorro adicional con VP9 fue de solo 11 967 bytes. En Pánico el ensayo VP9 redujo más el peso, con menor similitud en los canales de color. En Jijiji, recodificar a CRF 17 ahorraba apenas 1 001 bytes frente a copiar la pista intacta. No se publican las variantes descartadas.

El animatic de Jijiji ya tenía el índice al inicio y audio AAC. Reempaquetar ahorró 37 bytes. Se conserva íntegro. Se usa el primer fotograma como póster para que el componente existente aplique `preload="none"` al video de proceso y muestre la ilustración antes de reproducir.

### Vimeo

Se revisaron `VimeoPlayer.astro`, `Showreel.astro` y `project/ProjectVideo.astro`. Hay diez inserciones en las páginas generadas de ambos idiomas para cuatro videos, una por página que lleva reproductor. Los iframes ya tienen `loading="lazy"`, título, proporción reservada, controles habilitados, autoplay desactivado y permisos de pantalla completa y PiP. El navegador puede iniciar la carga cerca del área visible, en particular en Animaciones y las fichas, donde el reproductor aparece arriba. Posponerla hasta un clic cambiaría el acceso y la presentación del reel. Se mantuvieron los reproductores y los enlaces directos. Vimeo respondió HTTP 403 desde el entorno. No se atribuyen ahorros de tráfico externo.

### Logo y portadas

Se probaron WebP con transparencia a 220, 440, 480, 700 y 934 px. Se eligieron dos variantes compartidas por ambos usos, con `sizes="220px"` según el ancho máximo del encabezado. La de 480 cubre hasta 2× con margen para el hover. La de 934 conserva la resolución disponible para densidades mayores. La misma URL permite reutilizar la descarga en el pie. El PNG queda como alternativa.

En 390 px y DPR 2, los recursos WebP seleccionados en las tarjetas fueron los siguientes.

| Portada | Antes | Ahora | Motivo |
|---|---:|---:|---|
| Pánico | 480 px · 21 676 B | Igual | El fotograma disponible ya está al máximo. |
| Jijiji | 900 px · 28 776 B | 768 px · 23 020 B | Cubre los 714 píxeles físicos de la tarjeta sin saltar a 900. |
| Niñas | 480 px · 11 762 B | Igual | No se encontró una portada equivalente con más detalle. |

## 3. Soluciones implementadas

- El coordinador de Animaciones elige una tarjeta según la distancia de su centro al centro útil de la pantalla, descontando el encabezado. En táctil exige un 55 % de altura visible, relativo al menor entre la tarjeta y el espacio disponible. La activa puede permanecer hasta el 35 % y tiene una ventaja del 10 % de su altura para evitar oscilaciones. En escritorio se usa el puntero del mouse.
- Se espera 140 ms y se vuelve a comprobar el destino antes de asignar `src`. La portada queda visible hasta que se resuelve `play()`. Al salir se pausa, se cancelan cargas sin datos suficientes y se puede reutilizar el búfer de clips ya reproducibles. Cada intento tiene identidad propia para aislar resoluciones y rechazos tardíos, incluso al volver a la misma tarjeta.
- El botón independiente del enlace ocupa el lugar del indicador. Permite iniciar una vista previa o pausar todas. La pausa se recuerda en `sessionStorage` hasta reanudar o terminar la sesión de la pestaña. Si no hay almacenamiento se mantiene en memoria durante la página. Con movimiento reducido, ahorro de datos indicado por el navegador o un error de reproducción se requiere acción explícita para iniciar ese clip.
- Al ocultar o abandonar la página se detiene el video y se cancelan inicios pendientes. Al volver se reevalúan preferencias, geometría y puntero. Los clips siguen silenciados, en línea, en bucle y sin precarga inicial.
- El logo conserva el tamaño CSS, la proporción 934/283 y la animación de escala 1,06. Se mantienen las imágenes fuente y la lógica de carruseles y visor de 6.1A y 6.1B.

## 4. Archivos modificados

| Zona | Archivos |
|---|---|
| Distribución | `public/previews/web/{contodoestepanico,jijiji,ninas}.mp4`, `public/videos/jijiji-animatic.webp`, `public/logo-{480,934}.webp` |
| Referencias | `src/content/projects/{contodoestepanico,jijiji,ninas}.json` |
| Tarjetas y logo | `src/components/ProjectCard.astro`, `src/components/Wordmark.astro`, `src/styles/global.css` |
| Interacción e idiomas | `src/scripts/project-previews.ts`, `src/lib/i18n.ts` |
| Documentación | [Guía de contenido](gestion-de-contenido.md) y este informe |

## 5. Parámetros de codificación

FFmpeg 7.1.5. Los tres clips mantienen 480 × 480, 24 fps constantes, H.264, píxeles YUV 4:2:0 de 8 bits, rango limitado, color SMPTE 170M y ausencia de audio. Los valores de bitrate son del contenedor en bits por segundo. En todos los MP4, incluidos los originales, el átomo `moov` precede a `mdat`.

| Archivo | Duración | Fotogramas | Perfil y nivel antes → después | Bitrate antes → después | Bytes antes → después | Ahorro |
|---|---:|---:|---|---:|---:|---:|
| contodoestepanico.mp4 | 5,375 s | 129 | Main 3.1 → High 3.1 | 7 626 765 → 1 579 686 | 5 124 233 → 1 061 352 | 79,29 % |
| ninas.mp4 | 6,458 s | 155 | Main 3.1 → High 3.1 | 7 088 796 → 1 645 630 | 5 722 726 → 1 328 504 | 76,79 % |
| jijiji.mp4 | 4,167 s | 100 | Baseline 3.0 → igual | 1 346 236 → 920 588 | 701 165 → 479 473 | 31,62 % |
| jijiji-animatic.mp4 | 4,842 s | 145 | High 5.0 → igual | 1 293 220 → igual | 782 722 → igual | 0 % |

El animatic es de 1920 × 1920, 30 fps, YUV 4:2:0 de rango limitado BT.709, con audio AAC LC a 131 539 bit/s. Su pista de video dura 4,833 s. Se preservan los controles nativos y todo el audio.

Para regenerar los derivados desde la raíz, con la carpeta de salida creada, se pueden usar estos comandos. FFmpeg pide confirmación si el destino existe.

```sh
for clip in contodoestepanico ninas; do
  ffmpeg -i "public/previews/$clip.mp4" -an -map_metadata -1 \
    -c:v libx264 -preset slow -crf 14 -profile:v high -level 3.1 \
    -movflags +faststart -threads 1 "public/previews/web/$clip.mp4"
done
ffmpeg -i public/previews/jijiji.mp4 -an -map_metadata -1 \
  -c:v copy -movflags +faststart -threads 1 public/previews/web/jijiji.mp4
ffmpeg -i public/videos/jijiji-animatic.mp4 -frames:v 1 \
  -vf scale=550:550 -c:v libwebp -quality 87 public/videos/jijiji-animatic.webp
```

El ensayo WebM usó `libvpx-vp9 -crf 22 -b:v 0 -row-mt 1 -speed 2`. Para el logo se utilizó Sharp con `resize(ancho).webp({ lossless: true, effort: 6 })`. La compresión sin pérdida es posterior al ajuste de tamaño de la variante pequeña. Ninguna herramienta nueva es necesaria para servir el sitio o ejecutar el build.

## 6. Métricas comparativas

### Navegación inicial en producción

Se compararon los HTML estáticos de `main` y 6.1C servidos localmente con Vite Preview. Node 24.22.3, Chromium 156.0.8078.79 en Linux y Lighthouse 13.8.0. Se hicieron tres navegaciones por versión, página en español y perfil, con almacenamiento reiniciado y `--blocked-url-patterns='*vimeo.com/*'` en ambas versiones. Se emplearon los [perfiles de la auditoría](auditoria-tecnica.md#método-reproducible).

- Móvil de 412 × 823, DPR 1,75, RTT 150 ms, 1638,4 kb/s, CPU ×4.
- Escritorio de 1350 × 940, DPR 1, RTT 40 ms, 10 240 kb/s, CPU ×1.

Las tablas muestran medianas **antes → después**. LCP, FCP y TBT en milisegundos, CLS sin unidades. Las solicitudes, bytes totales y desgloses provienen de `resource-summary`. Las imágenes incluyen logo, portadas y póster. El total incluye otros tipos de recurso y contabiliza solo el tráfico observable con el bloqueo indicado.

### Móvil

| Página | Rendimiento | LCP | FCP | CLS | TBT | Solicitudes | Total B | Imágenes B | Audio/video B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Inicio | 100 → 99 | 1 661 → 1 586 | 761 → 761 | 0 → 0 | 0 → 76 | 12 → 12 | 279 077 → 236 974 | 187 834 → 144 928 | 0 → 0 |
| Animaciones | 98 → 98 | 1 364 → 1 876 | 760 → 762 | 0,0014 → 0,0014 | 174 → 146 | 13 → 13 | 5 337 361 → 1 226 759 | 123 056 → 74 394 | 5 124 579 → 1 061 698 |
| Pánico | 99 → 100 | 2 113 → 1 814 | 913 → 911 | 0 → 0 | 0 → 0 | 19 → 19 | 563 448 → 520 781 | 466 422 → 423 516 | 0 → 0 |
| Jijiji | 100 → 100 | 917 → 972 | 917 → 972 | 0 → 0 | 28 → 0 | 15 → 15 | 269 320 → 253 323 | 173 996 → 158 154 | 342 → 0 |
| Niñas | 100 → 100 | 911 → 908 | 911 → 908 | 0 → 0 | 0 → 0 | 15 → 15 | 252 259 → 209 537 | 157 046 → 114 140 | 0 → 0 |

### Escritorio

| Página | Rendimiento | LCP | FCP | CLS | TBT | Solicitudes | Total B | Imágenes B | Audio/video B |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Inicio | 100 → 100 | 352 → 409 | 212 → 209 | 0,0001 → 0,0001 | 0 → 2 | 15 → 15 | 329 419 → 287 316 | 238 176 → 195 270 | 0 → 0 |
| Animaciones | 100 → 100 | 270 → 283 | 210 → 212 | 0,0018 → 0,0018 | 0 → 0 | 12 → 12 | 187 916 → 145 951 | 98 190 → 55 284 | 0 → 0 |
| Pánico | 100 → 100 | 254 → 247 | 254 → 247 | 0,0004 → 0,0004 | 0 → 0 | 21 → 21 | 468 782 → 426 115 | 371 756 → 328 850 | 0 → 0 |
| Jijiji | 100 → 100 | 269 → 259 | 269 → 259 | 0,0004 → 0,0004 | 0 → 0 | 15 → 15 | 234 866 → 218 869 | 139 542 → 123 700 | 342 → 0 |
| Niñas | 100 → 100 | 257 → 251 | 257 → 251 | 0,0219 → 0,0219 | 0 → 0 | 15 → 15 | 221 171 → 178 449 | 125 958 → 83 052 | 0 → 0 |

**Lectura de los resultados.** Animaciones móvil transfirió 4 110 602 B menos (−77,0 %) con las mismas 13 solicitudes. Lighthouse solo puso en marcha Pánico en este perfil. En escritorio no se transfirió video de las tarjetas durante la navegación sin hover. En las páginas sin previews parte del ahorro del logo se compensa con el peso del CSS y el script compartidos.

El LCP de Animaciones móvil tuvo una mediana mayor en la primera tanda (+512 ms). El elemento elegido alternó entre la portada y el primer fotograma del video. Se repitieron tres navegaciones adicionales por versión, sin pruebas funcionales simultáneas y sin sustituir los resultados anteriores.

| Tanda de Animaciones móvil | LCP de las tres pasadas en ms | Mediana en ms | Elementos en orden |
|---|---|---:|---|
| Inicial, main | 2 260 · 1 364 · 1 359 | 1 364 | video, portada, portada |
| Inicial, 6.1C | 1 355 · 1 959 · 1 876 | 1 876 | portada, video, video |
| Aislada, main | 1 362 · 1 654 · 2 257 | 1 654 | portada, portada, video |
| Aislada, 6.1C | 1 357 · 1 355 · 1 962 | 1 357 | portada, portada, video |

La repetición mostró la misma reducción de bytes y una diferencia de LCP en sentido inverso. La variabilidad impide concluir que haya una mejora estable de LCP. El CLS se mantuvo en los diez pares de página y perfil. Se conservaron en las tablas las caídas puntuales de rendimiento, incluido Inicio en móvil.

En Jijiji la carga de metadatos del animatic generaba una solicitud que Lighthouse contabilizó con 342 B. El nuevo póster agrega 26 796 B de imagen antes de interactuar y reemplaza esa solicitud. En esta prueba la ficha completa ahorra 15 997 B por el cambio del logo. El beneficio del póster es reservar la solicitud y decodificación del MP4 hasta el inicio manual y ofrecer un fotograma estático. No se presupone que se descargaran antes los 782 722 B del video.

### Interacción con previsualizaciones

Se usó Chromium con CDP en 390 × 844 táctil (DPR 3) y 1440 × 940 con mouse (DPR 1). Tres recorridos por versión y condición, sin Lighthouse en paralelo. La prueba fría partió de un contexto nuevo. La caliente recargó en el mismo contexto después de recorrer las tarjetas, desde arriba. La red lenta tuvo la caché deshabilitada, 150 ms de latencia, 200 000 B/s de bajada, 90 000 B/s de subida y sin ralentización de CPU.

Se midió hasta el evento `playing` de Pánico desde el inicio de la navegación en móvil y desde el movimiento del puntero sobre la primera tarjeta ya centrada en escritorio. Estos tiempos incluyen el arranque del reproductor, no la transición visual completa. En móvil incluyen también la carga previa de la página. Se sumó `Network.dataReceived.encodedDataLength` de los MP4 de las tarjetas hasta 900 ms después del primer inicio. Son bytes de cuerpo recibidos durante esa ventana, sin cabeceras. Las respuestas en caché pueden generar eventos de solicitud con cero bytes de red.

| Perfil | Condición | Hasta playing (ms) | Solicitudes de clips | Bytes de clips | Activas al medir |
|---|---|---:|---:|---:|---:|
| Móvil | Fría local | 365 → 415 | 2 → 1 | 5 825 398 → 1 061 352 | 2 → 1 |
| Móvil | Caliente local | 175 → 218 | 2 → 1 | 0 → 0 | 2 → 1 |
| Móvil | Fría lenta | 5 526 → 2 294 | 3 → 1 | 987 638 → 374 250 | 2 → 1 |
| Escritorio | Fría local | 86 → 176 | 1 → 1 | 5 124 233 → 1 061 352 | 1 → 1 |
| Escritorio | Caliente local | 98 → 181 | 1 → 1 | 0 → 0 | 1 → 1 |
| Escritorio | Fría lenta | 2 296 → 1 286 | 1 → 1 | 607 048 → 377 512 | 1 → 1 |

En la red lenta, la mediana hasta reproducir Pánico bajó de 5,53 a 2,29 s en móvil y de 2,30 a 1,29 s en escritorio. En la red local con caché fría, con la espera de 140 ms para evitar inicios al pasar de largo, la mediana subió 50 ms en móvil y 90 ms en escritorio. En red lenta, los bytes hasta esa marca temporal son parciales y las duraciones de observación varían. Las peticiones por rangos pueden producir más de una solicitud por clip. En la recarga caliente se reutilizó la caché local.

### Desplazamiento y cambios rápidos

En cada pasada fría local se recorrieron las tarjetas 2 → 3 → 2 → 1 → 2 → 3 desde Pánico, con 35 ms de espera entre movimientos y 1,4 s al final. Se desplazó la pantalla en móvil y se movió el mouse en escritorio. Los valores son acumulados desde el inicio del recorrido, incluyendo Pánico. Se informa la mediana de solicitudes, tráfico y cantidad final, junto al máximo de videos sin pausar observado al registrar los eventos de reproducción de las tres pasadas.

| Perfil | Solicitudes de clips | Bytes de clips | Activas al terminar | Máximo simultáneo |
|---|---:|---:|---:|---:|
| Móvil | 3 → 2 | 11 548 124 → 2 389 856 | 2 → 1 | 3 → 1 |
| Escritorio | 7 → 2 | 11 548 124 → 2 389 856 | 1 → 1 | 1 → 1 |

La versión nueva solo descargó Pánico y Niñas en este recorrido. No se llegó a iniciar Jijiji durante el paso rápido. Al detenerse sobre cada una de las tres tarjetas en las pruebas funcionales, se verificó que todas se pudieran reproducir.

### Costo en disco y compilación

Se ejecutó `npm run build` con la caché de imágenes de Astro vacía. Se sumaron los tamaños lógicos de los archivos de `dist`. Ambas versiones generan 28 páginas.

| Versión | Archivos | WebP | Bytes de dist | MiB | Tiempo de pared |
|---|---:|---:|---:|---:|---:|
| main | 583 | 483 | 360 234 465 | 343,55 | 62,445 s |
| 6.1C | 590 | 487 | 363 219 641 | 346,39 | 65,142 s |

El sitio generado crece 2 985 176 bytes (2,85 MiB) por los derivados que conviven con los originales en `public/`, la variante de portada y los cambios en HTML, CSS y JS. Ninguna tarjeta solicita los MP4 originales. Los tiempos de la tabla corresponden a una ejecución por versión sin pruebas de navegador simultáneas. Una ejecución adicional de 6.1C con pruebas de navegador en paralelo tardó 87,146 s. La diferencia entre muestras no permite aislar el costo de la única transformación adicional de Astro.

## 7. Evaluación de calidad visual

Se comparó el fotograma 48 de cada par lado a lado a 480 × 480 y se calculó SSIM sobre la secuencia completa con FFmpeg. Los ensayos VP9 se alinearon por número de fotograma para evitar desajustes por la base temporal de WebM.

| Clip | SSIM elegido | SSIM x264 CRF 17 | SSIM VP9 CRF 22 |
|---|---:|---:|---:|
| Pánico | 0,995331 | 0,992388 | 0,985894 |
| Niñas | 0,998343 | 0,996998 | 0,996787 |
| Jijiji | 1,000000 | 0,996959 | 0,997194 |

En la muestra de Pánico se distinguen las líneas negras finas, los trazos de color y el grano sobre el fondo amarillo. En Niñas siguen visibles la textura del pelo y los contornos sobre blanco. No se apreció un cambio de encuadre o color en las muestras. Ambos archivos se recodificaron con pérdida. Jijiji conserva el video codificado original. Las métricas y las capturas orientan la selección y queda pendiente la revisión artística de los bucles en movimiento.

El logo pasó de 59 771 B a 16 864 B a 480 px (−71,79 %) o 31 916 B a 934 px (−46,60 %). En el WebP de 934 px se verificaron el canal alfa y los colores de todos los píxeles visibles contra el PNG. En el de 480 px hay remuestreo. A los siete anchos se compararon las posiciones y las dimensiones CSS de los dos logos y de las tres tarjetas con las de `main`. Se corrigió un desplazamiento inicial de 8,8 px del logo debido al espacio entre elementos flexibles. Las medidas finales coinciden.

## 8. Pruebas funcionales

- `npm ci`, `npm run check` (55 archivos, 0 errores, advertencias o sugerencias) y `npm run build` completados. Sin cambios de dependencias.
- Playwright y Chromium sobre producción. En 320, 390 y 430 px se usó entrada táctil emulada. En 768, 1024, 1440 y 1920 px se probó con mouse. Se recorrieron las tres tarjetas, sin desbordamiento horizontal. Se verificaron la posición del control, el hover del logo, el inicio silencioso, la pausa al salir y la rotación simulada 390 × 850 → 844 × 390 → 390 × 850.
- Con 390 × 505 y solo una franja visible no se asignó ninguna fuente. Al centrar Jijiji se activó y al volver arriba se detuvo. Se demoraron tres promesas de reproducción en una secuencia Pánico → Jijiji → Pánico. Una resolución y un rechazo atrasados no mostraron una tarjeta obsoleta ni detuvieron la nueva. La portada se mantuvo hasta resolver el intento vigente.
- Se probó el botón con toque, Espacio y Enter, etiquetas ES/EN, pausa al recargar y al cambiar de idioma, reanudación, almacenamiento inaccesible, movimiento reducido inicial y dinámico y `saveData` simulado. Con ambas preferencias se comprobó que no se solicitó un clip antes de iniciarlo manualmente. Con JavaScript desactivado quedaron enlaces y portadas sin botones inertes.
- Se simularon un MP4 inaccesible y un rechazo de `play()`. La portada se mantuvo, varios eventos de redimensionado no generaron reintentos automáticos y tras retirar el bloqueo se pudo iniciar manualmente. El fallo de red deliberado produjo el error esperado. No se observaron nuevos errores de consola en los recorridos normales. Sigue la advertencia previa sobre la precedencia de `allow` sobre `allowfullscreen`.
- Se verificaron pausa y reanudación con `visibilitychange` simulado, e historial atrás, adelante y atrás desde la tarjeta a la ficha. En las tres fichas de video se comprobaron proporciones y atributos de los iframes a 390 y 1440 px con el contenido de Vimeo interceptado. El animatic local no solicitó el MP4 ni al desplazarlo hasta la pantalla. Al iniciar la reproducción con la API del elemento se verificó que avanzara el tiempo del video a 1920 × 1920 en ambos perfiles.
- Se recorrieron Inicio, los carruseles, Ilustraciones, las fichas, los vecinos y el cambio de idioma en 390 y 1440 px y en 390 px con movimiento reducido. Se verificaron las transiciones compartidas y su desactivación con movimiento reducido. En el visor se probaron doble toque, pinza, desplazamiento, cancelación y navegación rápida en Casimiro. En Luciente se verificaron lupa, arrastre con mouse, flechas a escala normal, Escape y retorno del foco al enlace de origen.

## 9. Limitaciones

- El entorno no pudo acceder al reproductor de Vimeo (HTTP 403). Los informes excluyen su tráfico real. El tamaño, la configuración del iframe y los enlaces no demuestran reproducción, estado de controles ni pantalla completa en el proveedor.
- Los ensayos son de laboratorio en Chromium para Linux. La emulación táctil no equivale a Chrome en Android ni a Safari en iOS. Chromium sin interfaz mantuvo ambas pestañas como visibles al alternarlas, por lo que se probó el manejador de visibilidad mediante eventos simulados.
- La caché, las respuestas parciales y el soporte de preferencias dependen del navegador y del servidor. Los tiempos de CPU y decodificación varían en una máquina compartida. Parte de la primera serie de Lighthouse coincidió con pruebas funcionales. Las pruebas de interacción se hicieron por separado.
- Las portadas de Pánico y Niñas pueden quedar por debajo de la densidad física del dispositivo. Aumentar los píxeles de las fuentes actuales no aportaría detalle.

## 10. Validaciones pendientes

1. En el dominio autorizado por Vimeo, medir la carga real de terceros y comprobar reel, videos de ficha, controles, enlaces externos y pantalla completa en ambos idiomas.
2. En dispositivos físicos con Android y iOS, comprobar ahorro de datos y batería, reproducción en línea, cambio de pestaña y de aplicación, rotación y navegación atrás desde la caché del navegador.
3. Revisar los bucles completos junto a sus originales en pantallas de alta densidad, con especial atención a grano, color y líneas en movimiento. Sustituir las portadas de 480 px solo si aparece una fuente equivalente de mayor calidad.
