# Fase 6.5 — Testing integral y prevención de regresiones

## Objetivo y alcance

El hallazgo V1 de la [auditoría](auditoria-tecnica.md) identificó la falta de pruebas funcionales versionadas. La base de esta fase es `main` en `a215110`. Se comprobó la integración de los PR #12, #13, #15, #16, #17, #18 y #19, desde la auditoría hasta calidad técnica. Los informes anteriores conservan sus métricas.

La estrategia combina validación de datos, comprobación del HTML construido por Astro e interacción con el sitio estático. Las pruebas se ejecutan localmente y en GitHub Actions. Los dispositivos físicos, la evaluación editorial, los lectores de pantalla y los servicios reales se revisan por separado.

## Cómo ejecutar las pruebas

Usa la versión de Node indicada en `.node-version` y ejecuta desde la raíz. El flujo ordinario funciona con comandos de npm y Node sin utilidades específicas de una shell. En Windows puedes usar PowerShell con `npm.cmd` y `npx.cmd` si la política de ejecución impide iniciar los scripts de npm.

```sh
npm ci
npx playwright install chromium
npm run audit:ci
npm run validate:content
npm run check
npm run build
npm test
```

En Linux sin las bibliotecas del sistema usa `npx playwright install --with-deps chromium`. Para usar excepcionalmente una instalación compatible de Chromium, define `CHROMIUM_PATH` con la ruta a su ejecutable. El flujo habitual usa la versión que descarga Playwright.

| Comando | Uso |
| --- | --- |
| `npm run test:unit` | Funciones puras con el ejecutor de Node 24 y lectura nativa de TypeScript. |
| `npm run test:integration` | Regenera la salida de pruebas con Astro. Ejecutar tras cambiar contenido, estilos, plantillas, lógica, configuración o datos de prueba. |
| `npm run test:e2e` | Interacciones, navegación y salida estática en Chromium sobre la última integración. |
| `npm run test:a11y` | Pruebas con la etiqueta `@axe`, incluido el cálculo adicional de contraste. |
| `npm test` | Unitarias, integración y todo Chromium, incluida accesibilidad. |
| `npm run test:browsers` | Usa la salida de integración y añade los perfiles de Firefox y WebKit. |
| `npm run audit:ci` | Imprime el informe de npm y contrasta los avisos con la lista revisada en 6.4. |

Para la matriz completa instala los navegadores con `npx playwright install chromium firefox webkit`. Añade `--with-deps` en Linux cuando corresponda. Después ejecuta `npm run test:integration` y `npm run test:browsers`. Los proyectos comparten el servidor local de Astro en 127.0.0.1, puerto 4391. Ejecuta una corrida de Playwright a la vez.

### Reproducir un fallo

1. Identifica la ruta, el navegador, el estado y el primer error en el informe. Abre el último resultado con `npx playwright show-report`.
2. Repite el archivo, por ejemplo `npx playwright test lightbox.spec.mjs --project=chromium --workers=1`. Para depurar usa `--debug` en un equipo con escritorio. Una ejecución nueva reemplaza el informe anterior.
3. Revisa la traza, la captura, las solicitudes y el estado accesible. Confirma el comportamiento al margen de la prueba antes de cambiar el sitio. Conserva el caso mínimo que demuestre el defecto.
4. Para una obra nueva basta con agregar el JSON y los medios siguiendo la [guía de contenido](gestion-de-contenido.md). El recorrido bilingüe, el sitemap, los vecinos y axe se generan desde el catálogo. Al agregar una sección, actualiza también el par de rutas esperado en `tests/catalog.mjs`.

## Herramientas y aislamiento

Se incorporaron `@playwright/test` 1.66.0 y `@axe-core/playwright` 4.14.1 como dependencias exclusivas de desarrollo. Se reutilizan Node Test Runner y Sharp. Las funciones que dependen de módulos virtuales de Astro se verifican por su efecto en el sitio compilado. Así se ejercitan las rutas, el orden, los esquemas y las transformaciones de imágenes reales.

| Archivo | Responsabilidad |
| --- | --- |
| `tests/catalog.mjs` | Lectura de la colección, pares ES/EN y tres proyectos sintéticos sin dependencia de las ilustraciones de la artista. |
| `tests/unit/helpers.test.mjs` | Vimeo válido, privado y mal formado, proporciones y cálculo de zoom anclado. |
| `tests/integration/build.test.mjs` | Crea y retira una copia temporal. Comprueba rechazos, Preview, producción, recursos, rutas, sitemap y robots. |
| `playwright.config.mjs` y `tests/e2e/support.mjs` | Perfiles, servidor, aislamiento de red, detección de excepciones, gestos y geometría. |
| `tests/e2e/*.spec.mjs` | Navegación y SEO, carruseles, visor, multimedia, contacto y accesibilidad. |
| `tests/audit.mjs` y `.github/workflows/portfolio.yml` | Seguimiento de dependencias y ejecución continua. |

La prueba de integración crea una carpeta temporal dentro de `.testing/` con el código y los recursos necesarios. Genera cuatro JPEG de colores planos y tres galerías de una, dos y cuatro imágenes. Las fichas sintéticas pertenecen a la categoría de experimentos para conservar las galerías reales. Dos tienen igual orden y una queda bajo `noindex`. Los cambios negativos se crean y retiran exclusivamente en esa copia.

Primero se simula una rama Preview que hereda valores de producción. Luego se incorporan los proyectos reales y se compila con `SITE_ENV=production` y el origen reservado `https://portfolio.test`. La salida de pruebas queda en `.testing/production/`. **Nunca publiques esa carpeta.** La salida normal de `npm run build` sigue en `dist/`. El informe, las trazas, los datos sintéticos y los resultados locales quedan fuera de Git.

Cada contexto de Playwright bloquea destinos externos, incluidos envíos HTML. Solo se permiten solicitudes locales y respuestas controladas. El formulario usa un identificador de prueba en la copia, y las solicitudes se interceptan. El iframe recibe un documento local simulado. No se usan credenciales ni se envían correos.

## Cobertura funcional

| Área | Señales que se verifican |
| --- | --- |
| Contenido | 13 entradas negativas con campos ausentes, espacios, traducciones incompletas, slug inválido o duplicado, rutas codificadas e inseguras, imágenes, pósteres y pistas ausentes, URL inválida y SEO incorrecto. Se incluye un origen de producción con ruta como caso adicional. |
| Rutas | Secciones, fichas y 404 bilingüe. Enlaces, fragmentos, archivos locales y variantes de imagen. H1, selector de idioma y slug, orden, categorías, destacados, vecinos circulares, menú, enlace de salto, teclado, foco, atrás, adelante y scroll. |
| SEO | Canonical propia, alternativos recíprocos y x-default, títulos y descripciones, Open Graph, imagen de Twitter, grafo JSON-LD y JPEG de 1200 × 630. Comparación exacta de las URL indexables con el sitemap. Preview, 404 y obra excluida. |
| Carruseles | Centrado, indicadores distantes, flechas, barrido táctil, desplazamiento rápido, extremos, rotación, regreso desde una obra y desbordamiento. Se retira solo el módulo integrado por Astro para probar la recuperación, además del caso sin JS. |
| Visor | Apertura, cierre, foco, navegación circular, cancelación de arrastre, doble toque, pinza, referencia bajo los dedos y desplazamiento. Animación, pasos hasta 4×, controles alternativos, mouse y movimiento reducido. Mejora fallida, respuesta tardía ya en otra obra, mensaje ES/EN, enlace al original y recuperación. |
| Multimedia | Hover, reproducción automática, sesión nueva frente a pausa persistida, reactivación, visibilidad de pestaña simulada, historial, ahorro de datos, movimiento reducido y portada ante fallo. Reproducción local de Jijiji, pistas y descripción. En Vimeo se verifican URL, permisos, título, proporción y alternativa. |
| Formulario | Errores ES/EN, foco, región de estado, validación, envío bloqueado mientras hay una solicitud, 422, desconexión, espera agotada con reloj virtual, reintento, conservación de los cuatro campos, éxito y POST nativo. |
| Accesibilidad | axe en todas las rutas y 404, carruseles, menú desplegado, formulario con errores, diálogo normal y ampliado, clips activos y pausados. Comprobaciones adicionales de contraste de texto, borde y foco en contacto. |

La referencia es WCAG 2.2 AA. El informe HTML incluye los resultados indeterminados de axe como adjuntos para revisión. La detección automática cubre solo parte de los criterios. Mantener las comprobaciones manuales de [6.3](accesibilidad-6.3.md), en especial contraste sobre imágenes, nombres accesibles de iconos, orden de lectura y alternativas audiovisuales.

## GitHub Actions

El workflow **Portfolio** ejecuta **Regresión del portfolio** en cada PR hacia `main` y en cambios de `main` salvo modificaciones exclusivamente de Markdown. Cancela ejecuciones anteriores del mismo evento y referencia. El trabajo usa Ubuntu, lectura de contenido, checkout sin credenciales persistidas, Node desde `.node-version`, caché de npm, `npm ci`, auditoría, validación, tipos, unitarias, build normal, integración y Chromium con axe. No despliega ningún resultado.

La ejecución manual desde Actions → Portfolio → Run workflow añade Firefox y WebKit. La matriz distribuye los escenarios entre Chromium completo, un grupo compartido de escritorio `@cross` y un grupo táctil `@mobile` de WebKit. Los gestos con dos punteros vía CDP se reservan a Chromium. El informe HTML y los diagnósticos de fallos se conservan siete días. Se usan dos trabajadores y las pruebas fallidas no pasan por reintentos automáticos.

Para exigir el control antes de integrar, esperar una ejecución satisfactoria y revisar el nombre que muestra GitHub. En Settings → Rules → Rulesets, editar o crear una regla para `main`, activar Require status checks to pass y seleccionar **Regresión del portfolio** de GitHub Actions. Confirmar que se ejecuta en todos los PR antes de activar la regla. Esta configuración remota queda a cargo del propietario.

### Alertas de npm

La [evaluación de 6.4](calidad-tecnica-6.4.md#2-dependencias-y-avisos-de-seguridad) sigue vigente. El informe completo de `npm audit --json` se escribe en el registro de CI. Solo se toleran los tres identificadores GHSA moderados de css-what documentados allí y su propagación concreta a css-select, SVGO y Astro. Fallan los cambios de gravedad, dependencias o avisos desconocidos y los errores de auditoría. Cuando exista una corrección compatible, actualizar el árbol y retirar las excepciones resueltas. Se verificó el criterio con informes de prueba limpio, conocido, nuevo y agravado. Los dos últimos devolvieron código 1.

## Resultados locales y limitaciones

Se usaron Debian 13, Node 24.22.3, npm 11.19.1 y Chromium 156.0.8078.79 instalado en el entorno. La descarga desde la CDN de Playwright devolvió HTTP 403 para los tres motores, incluso al reintentarlo. Se ejecutó Chromium mediante `CHROMIUM_PATH` y se comprobó el descubrimiento de los perfiles restantes con `npx playwright test --list`. Firefox, WebKit y Windows quedan sin ejecución local. WebKit móvil es emulación. No hubo pruebas en Safari de iPhone, Android físico ni con lectores de pantalla.

| Verificación | Resultado |
| --- | --- |
| `npm ci` | 289 paquetes con el archivo de bloqueo. |
| `npm run validate:content` | Los 9 proyectos actuales y su configuración pasaron la validación. |
| `npm run check` | 75 archivos, 0 errores, 0 advertencias y 0 sugerencias. |
| `npm run build` | 29 páginas reales y 484 operaciones de imagen, sin obras de prueba. |
| Unitarias e integración | 4 unitarias y 4 casos de integración agrupados en una prueba de Astro. Se generaron 34 rutas de contenido más 404, con 32 URL en el sitemap de prueba. |
| Playwright | 120 de 120 pruebas pasaron en Chromium en 4,3 minutos durante la corrida de `npm test`. Sin reintentos ni omisiones. |
| Auditoría | Cuatro alertas moderadas ya conocidas, sin altas ni críticas. El control de CI las informa y admite. |

En los 41 análisis de axe no se detectaron infracciones. Se incluyeron las 34 rutas ES/EN, la 404 y seis estados interactivos. La prueba independiente de contraste pasó en los campos de contacto. Quedaron seis adjuntos de revisión manual por contraste indeterminado en Inicio e Ilustraciones ES/EN, menú y visor ampliado. En el visor también se debe comprobar la correspondencia entre el símbolo visible y el nombre de los controles de zoom. Las 143 pruebas que enumera Playwright al seleccionar todos los perfiles incluyen escenarios repetidos entre motores.

Los recuentos describen el catálogo de esta ejecución. Las pruebas construyen sus expectativas desde los JSON, los idiomas y las secciones públicas.

### Hallazgos y correcciones

- Tailwind detectaba palabras como `contents`, `border` y `filter` en la infraestructura de pruebas. El CSS global de la aplicación pasó a 26 361 bytes y el de la copia aislada llegó a 27 385. Se acotó la detección a `src` con `source("../")` desde `src/styles/global.css`. El CSS final pesa 24 320 bytes y coincide byte por byte en ambas compilaciones. También se eliminaron utilidades que solo procedían de la documentación. Se verificó que las clases eliminadas no aparecían en el HTML de las obras.
- Tras un fallo de Playwright, Astro analizaba el JavaScript generado para el visor de trazas. Se excluyeron únicamente las salidas de compilación, informes y resultados en `tsconfig.json`. Se conservó el análisis de las propias pruebas.
- En un regreso desde la caché de historial, Chromium restauraba el documento sin repetir el evento de carga y podía perder la emulación de puntero grueso. Se reprodujo el cambio con consultas de medios y eventos de visibilidad. El escenario de video reaplica la emulación cuando hace falta. Se comprueba el contenido tras la navegación y se usa el reloj virtual solo en las interacciones que lo necesitan.
- Se ajustaron las expectativas a la alineación real del carrusel, al desplazamiento disponible en una imagen vertical, a la resolución de enlaces relativos y al contenido del documento simulado de Vimeo. El enlace sin JavaScript al JPEG se comprueba con movimiento reducido para evitar que Chromium intente una transición a un documento de imagen. Se conservaron los componentes y sus interacciones.
- En la primera ejecución de Actions pasaron 119 de 120 casos. La traza mostró que la orden de hover alcanzó la primera portada pero no hubo solicitud MP4. La prueba de escritorio ahora espera las fuentes, centra la tarjeta, mueve el cursor desde fuera y exige que se active el estado CSS de hover. Cuando el entorno sin pantalla carece de puntero fino con hover, se simula esa capacidad para la consulta de medios. La interacción, la descarga del clip y la reproducción siguen verificándose en el navegador. Se actualizaron las acciones oficiales para usar Node 24.

### Rendimiento y geometría

Se midió la salida de pruebas con Lighthouse 13.8.0 y Chromium local, simulación móvil predeterminada, tres pasadas por ruta, caché reiniciada y `*vimeo.com/*` bloqueado. Las cifras son medianas. La primera serie coincidió parcialmente con el procesamiento de imágenes en el entorno compartido y hubo variación del tiempo de bloqueo. Las mediciones se hicieron antes de acotar el escaneo de Tailwind. Se conservan como referencia de laboratorio y quedan fuera de los criterios automáticos de aprobación.

| Página | Puntos | LCP en ms | CLS | Transferencia en bytes |
| --- | ---: | ---: | ---: | ---: |
| Inicio | 97 | 1 588 | 0,000 | 237 989 |
| Ilustraciones | 99 | 1 741 | 0,000 | 260 262 |
| Casimiro | 99 | 2 201 | 0,000 | 385 150 |
| Animación | 92 | 1 364 | 0,001 | 1 226 688 |
| Jijiji | 100 | 918 | 0,000 | 256 909 |

En [6.1A](optimizacion-rendimiento-6.1a.md), Inicio e Ilustraciones registraron 1 661 y 1 958 ms y CLS cero. En [6.1B](optimizacion-rendimiento-6.1b.md), Infantil (Casimiro) obtuvo 2 405 ms y transfirió 424 854 bytes. En [6.1C](optimizacion-rendimiento-6.1c.md), Animación transfirió 1 226 759 bytes y Jijiji 253 323. Los LCP y CLS medidos aquí se mantienen dentro de las referencias de 2,5 s y 0,1. La puntuación de Animación varió entre 91 y 100, con 0 a 376 ms de bloqueo. Repetir en un equipo sin carga antes de atribuir diferencias al sitio. Estas mediciones no estiman el costo real de Vimeo.

Tras acotar el escaneo de Tailwind se compararon Inicio e Ilustraciones con la referencia de 6.4 a 320, 390, 430, 640, 768, 1024, 1440 y 1920 px. En las 16 comparaciones la diferencia máxima de posición y tamaño de las listas, tarjetas y marco del reel fue 0 px. Coincidieron las URL y los bytes de las portadas iniciales. A 390 px fueron tres solicitudes por página, 149 428 bytes en Inicio y 180 684 en Ilustraciones.

Los controles permanentes se basan en geometría, recursos y estado del navegador. Verifican la proporción del marco, hasta tres solicitudes iniciales distintas de portadas en móvil, variantes de hasta 1600 px para esas tarjetas, progresión de resolución sin descargar el original, un solo clip activo y ausencia de descarga anticipada del animatic. Se usan 320, 390, 430, 768, 1024, 1440 y 1920 px, más 844 × 390 horizontal. Se ejecutaron DPR 1 y 2. El perfil WebKit móvil configura DPR 3. Se guardan capturas de fallos sin introducir referencias visuales sensibles a fuentes o sistema operativo.

## Checklist manual para Cata y la persona responsable del sitio

Registrar por prueba el dispositivo, versión, idioma, ruta, conexión, resultado esperado y observado. Para fallos intermitentes, anotar si era una pestaña nueva, si se había pulsado pausa y si estaban activos el ahorro de datos o el movimiento reducido.

### Antes de publicar

- [ ] **Chrome en Android físico y Safari en iPhone físico.** Deslizar rápido en ambos carruseles, cruzar extremos, girar la pantalla, abrir una ficha y volver. Comprobar posición, menú, scroll y ausencia de desbordamiento.
- [ ] **Visor táctil.** Probar pinza con centro desplazado, acercar hasta 4×, juntar los dedos, soltar uno y arrastrar, doble toque y cancelación al cambiar de aplicación. Navegar y cerrar. Confirmar que la página mantiene su escala y que la siguiente imagen se abre centrada.
- [ ] **Firefox, Chrome y Safari de escritorio.** Recorrer con Tab, Mayús + Tab, Enter, Espacio, flechas y Escape. Revisar foco visible, retorno al disparador, zoom del navegador, controles alternativos, arrastre y transiciones con y sin movimiento reducido.
- [ ] **Calidad artística.** Comparar recortes y detalles con los originales en 1×, 2× y 4×. Revisar texturas, trazos, gradientes, color, legibilidad y calidad de las miniaturas sociales. Validar textos alternativos ES/EN con Cata.
- [ ] **Multimedia real.** Reproducir el reel y cada video de Vimeo desde una vista permitida, entrar y salir de pantalla completa y probar enlaces directos. Revisar audio, subtítulos, sincronía, descripción y necesidad de audiodescripción en el animatic y las obras externas.
- [ ] **Red móvil.** Probar con datos reales, conexión lenta, pérdida de señal y reconexión. Comparar una pestaña recién abierta con una sesión pausada. Revisar portadas, avance de resolución, recuperación y consumo de datos.
- [ ] **Contacto.** Comprobar validación, foco, estado de error y conservación del mensaje con respuestas simuladas. Reservar los envíos reales para una prueba autorizada.

### Lectores de pantalla y ayudas técnicas antes de publicar

- [ ] **NVDA con Firefox o Chrome en Windows.** Verificar idioma, encabezados, enlace de salto, controles de reproducción y navegación sin anuncios duplicados de las copias del carrusel.
- [ ] **VoiceOver en iOS y macOS.** Abrir el menú, cambiar idioma y comprobar que el diálogo anuncia título, posición y zoom, mantiene el foco y vuelve a la obra al cerrar.
- [ ] **TalkBack en Android.** Usar indicadores y botones como alternativa a gestos, localizar los errores de formulario y comprobar los anuncios de envío y recuperación. Registrar los pendientes de [accesibilidad audiovisual](accesibilidad-6.3.md#10-requisitos-de-accesibilidad-audiovisual).

### Con el dominio definitivo y autorización del propietario

- [ ] Verificar HTTPS, redirecciones, 404 real, MIME, caché, cabeceras, sitemap, robots, canonical y hreflang servidos. Confirmar que las vistas previas siguen separadas de producción y que no hay enlaces al origen de prueba.
- [ ] Revisar la privacidad por dominio de Vimeo, reproducción, pantalla completa y carga de medios desde la red pública. Probar tarjetas sociales con las URL finales.
- [ ] Solo con autorización expresa, enviar un mensaje de prueba identificable por Formspree, confirmar su recepción en la casilla prevista, comprobar la carpeta de spam y descartar duplicados.
- [ ] Revisar navegación y tiempos en teléfonos físicos fuera de la red de desarrollo. Conservar evidencia sin datos personales. Las decisiones de publicación y servicios externos quedan para la fase 7.
