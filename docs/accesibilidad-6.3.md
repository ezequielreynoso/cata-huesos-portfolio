# Fase 6.3 — Accesibilidad y usabilidad inclusiva

## 1. Diagnóstico inicial

La rama parte de `origin/main` en `0e5f74e`. El historial de primera línea confirmó la [auditoría](auditoria-tecnica.md) (#12), [6.1A](optimizacion-rendimiento-6.1a.md) (#13), [6.1B](optimizacion-rendimiento-6.1b.md) (#15), [6.1C](optimizacion-rendimiento-6.1c.md) (#16) y [6.2](seo-6.2.md) (#17). Se conservaron la generación estática de Astro, las rutas bilingües, los recursos originales, la carga progresiva y las transiciones.

La auditoría había obtenido 100 en Lighthouse aun con el primer enlace de teclado oculto y parte del menú fuera de pantalla. La revisión combina interacción, medidas, inspección del HTML y del árbol de accesibilidad y pruebas automáticas. **WCAG 2.2 AA es la referencia. Esta revisión no certifica conformidad integral.**

## 2. Estado de A1–A8

| Hallazgo | Resultado | Comprobación o límite |
| --- | --- | --- |
| A1 · Foco oculto | Corregido | El primer Tab muestra el salto por delante de la cabecera. Enter enfoca el contenido. Se comprobó el retorno desde el visor y el historial. |
| A2 · Menú móvil | Corregido | El panel cabe en la altura disponible, permite scroll interno y se cierra al salir. Escape vuelve al control. Sin scripts el menú ocupa espacio en el documento. |
| A3 · Contraste | Corregidos los casos confirmados | Bordes, indicadores y selección superan 3:1. La forma del indicador, el subrayado y los mensajes distinguen estados. |
| A4 · Movimiento | Solución de 6.1C conservada y verificada | Pausa persistente por pestaña, control por teclado y toque e inicio manual con movimiento reducido. El reproductor externo queda sujeto a A7. |
| A5 · Idioma | Corregido | Los nombres incluyen ES y EN, con idioma propio y selección programática. Pendiente prueba de voz real. |
| A6 · Imágenes | Revisión bilingüe aplicada | 57 usos de 56 archivos en los nueve proyectos. El póster de Pánico se usa dos veces. Quedan decisiones de autoría en §9. |
| A7 · Audiovisual | Alternativas locales incorporadas, revisión externa abierta | Pistas y texto del animatic, descripción de tres clips mudos. Pendientes audiodescripción y evaluación de Vimeo en §10. |
| A8 · Gestos complejos | Alternativas incorporadas | Todos los pasos de 25 puntos porcentuales entre 100 y 400 %, cuatro direcciones y botones de galería con teclado o un puntero. La pinza conserva variación continua. |

## 3. Criterios WCAG evaluados

| Referencia de [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Alcance de la evaluación |
| --- | --- |
| 1.1.1, 1.2.1, 1.2.2, 1.2.3, 1.2.5 | Alternativas gráficas, video sin audio, subtítulos y acceso a información visual. Límites en §9–11. |
| 1.3.1, 1.3.2, 1.3.4, 1.3.5 | Estructura, secuencia del DOM, orientación, etiquetas y propósito de datos personales. |
| 1.4.1, 1.4.2, 1.4.3, 1.4.4, 1.4.10, 1.4.11, 1.4.12 | Color, control del audio, contraste, zoom, redistribución y espaciado. |
| 2.1.1, 2.1.2, 2.2.2 | Teclado, salida de los controles y pausa del movimiento. |
| 2.4.1–2.4.4, 2.4.6, 2.4.7, 2.4.11 | Salto, títulos, orden, propósito de enlaces, encabezados y foco visible sin ocultación completa. |
| 2.5.1–2.5.3, 2.5.7, 2.5.8 | Alternativas a gestos, cancelación, coincidencia entre etiqueta y nombre, arrastre y tamaño de objetivos. |
| 3.1.1, 3.1.2, 3.2.1, 3.2.2, 3.3.1–3.3.3, 4.1.2, 4.1.3 | Idioma, cambios de contexto, validación, nombres, funciones, estados y anuncios. |

## 4. Soluciones implementadas

- **Teclado.** La cabecera conserva su posición sticky. El enlace de salto tiene prioridad de apilamiento y el foco en el contenido queda por encima del botón de retorno. Si la cabecera tapa un control enfocado, se ajusta el desplazamiento sin animación. En elementos más altos que el espacio útil se mantiene visible una porción del elemento.
- **Navegación.** Se conserva `details/summary`. El panel descuenta la altura del encabezado y el área segura inferior. Al salir con Tab, tocar fuera o abandonar la página se cierra. Escape devuelve el foco al resumen. Los enlaces de idioma se llaman «ES — Español» y «EN — English» y conservan `lang`, `hreflang` y `aria-current`. El logotipo identifica Inicio o Home. La frase que presenta la biografía pasa a ser el encabezado de segundo nivel de ese bloque.
- **Formulario.** Se hace visible la leyenda de obligatoriedad. El error tiene borde reforzado, texto asociado y `aria-invalid`. Se conservan las etiquetas nativas, la validación, el primer campo inválido, el estado de envío atómico y el POST HTML.
- **Movimiento y medios.** Se mantienen la política de carga y la pausa de 6.1C. El botón de cada clip recibe la descripción de la acción con `aria-describedby`. El video local muestra un contorno cuando se recorren sus controles internos y permite desplegar la descripción con un control nativo. Los nuevos campos son opcionales y bilingües.
- **Visor.** El diálogo modal nativo abre con foco en Cerrar. La lupa mantiene el salto de 1× a 2× y el retorno a 1×. Una vez ampliada la imagen aparecen los pasos −/+ y cuatro controles cuadrados de desplazamiento entre los botones circulares de galería. Cada pulsación recorre el 60 % del eje visible, hasta el borde. Tras una pinza, el primer paso toma el siguiente cuarto de escala en la dirección pedida. Las pulsaciones rápidas acumulan destinos. A 4× el botón de aumento queda marcado como inactivo y sigue siendo enfocable. Al volver a 1× desde un control que desaparece, el foco pasa a la lupa.
- **Anuncios.** La posición de galería conserva su región cortés y atómica. El porcentaje se actualiza en una región de estado tras 150 ms sin cambios para evitar anunciar cada cuadro. Las flechas con foco en el área ampliada desplazan la imagen. Desde los botones, izquierda y derecha recorren circularmente las imágenes. Se conserva el punto focal, la duración de zoom de 280 ms y el cambio progresivo de recurso de 6.1B.

## 5. Archivos modificados

| Área | Archivos |
| --- | --- |
| Navegación y formularios | `src/components/{Header,HeaderNavigation,Wordmark,ContactForm}.astro`, `src/layouts/AboutPage.astro` |
| Controles y medios | `src/components/ProjectCard.astro`, `src/components/project/{ProjectLightbox,ProjectVideo}.astro`, `src/lib/i18n.ts` |
| Presentación | `src/styles/{global,profile,project}.css` |
| Contenido | `src/content.config.ts`, los nueve JSON de `src/content/projects/`, `public/videos/jijiji-animatic-{es,en}.vtt` |
| Guías | `README.md`, `docs/gestion-de-contenido.md`, este informe |

## 6. Mediciones de contraste y tamaño

Relación de luminancia relativa sRGB, con mezcla en el fondo correspondiente y canales redondeados a 8 bits. Referencias de 4,5:1 para texto normal y 3:1 para texto grande y señales no textuales necesarias. El bordó es `#390f24`, el crema `#f8f3e9` y la arena `#eadcc9`.

| Combinación | Relación |
| --- | ---: |
| Texto, enlaces, iconos y foco bordó sobre crema o a la inversa | 14,98:1 |
| Texto, subrayado y contorno del idioma sobre arena | 12,29:1 |
| Borde de campo, copiar correo y volver arriba sobre crema, de `#dbcec0` a `#8f727d` | 1,40 → 3,90:1 |
| Borde nuevo contra el interior del campo `#faf7f0` | 4,03:1 |
| Texto y borde de error bordó contra el interior del campo | 15,48:1 |
| Indicador inactivo sobre crema, opacidad del 35 % al 55 % | 2,17 → 3,76:1 |
| Indicador actual de 16 px frente a los demás de 7 px | 14,98:1 |
| Texto arena o icono crema sobre el fondo del visor al pasar el puntero | 8,14 o 9,92:1 |
| Iconos de reproducción y pausa sobre disco bordó, con contorno crema | 14,98:1 |

La arena sobre crema conserva 1,22:1 como relleno decorativo. La selección se reconoce por el contorno bordó de 2 px y el subrayado. Los enlaces y botones principales tienen un contorno de foco de 2 px. El de pausa combina crema y bordó sobre imágenes variables.

Se revisaron objetivos de 24 × 24 px CSS como mínimo, además de la regla de separación de axe. Los indicadores tienen botones de 32 × 32, la insignia de reproducción mide 27 × 27 con área extendida a 43 × 43, y el visor usa 40–48 px. El selector de idioma móvil y los campos alcanzan 44 px de altura.

## 7. Lighthouse y axe-core

Se sirvió `dist/` localmente con Astro en Chromium 156.0.8078.79 para Linux. Lighthouse 13.8.0 usó su perfil móvil, las categorías de accesibilidad y rendimiento, y bloqueo de `*vimeo.com/*`. Una corrida por ruta salvo la repetición indicada. Las puntuaciones corresponden al documento anfitrión.

| Ruta | Accesibilidad | Rendimiento | LCP | CLS |
| --- | ---: | ---: | ---: | ---: |
| `/` | 100 | 100 | 1,6 s | 0 |
| `/en/` | 100 | 100 | 1,6 s | 0 |
| `/ilustraciones/` | 100 | 100 | 1,7 s | 0 |
| `/en/animation/` | 100 | 99 | 1,4 s | 0,001 |
| `/proyecto/luciente/` | 100 | 100 | 1,6 s | 0,008 |
| `/en/project/jijiji/` | 100 | 79 | 0,9 s | 0 |
| `/sobre-mi/` | 100 | 100 | 1,7 s | 0,019 |
| `/en/contact/` | 100 | 99 | 0,9 s | 0,013 |
| `/404.html` | 100 | 95 | 1,4 s | 0,001 |

La primera corrida de Jijiji coincidió con otras pruebas y registró 950 ms de bloqueo total. En tres repeticiones aisladas se obtuvo 100 en ambas categorías, LCP de 0,9–1,0 s y CLS de 0,027–0,028. La caída no se reprodujo en aislamiento. Son mediciones de laboratorio, con carga del equipo variable y sin el costo de Vimeo. No permiten inferir datos de campo.

**axe-core 4.14.1.** Se seleccionaron las reglas de las etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` y se incluyeron explícitamente `label-content-name-mismatch` y `target-size`. La primera pasada detectó `p-as-heading` en Sobre mí. Después de corregirlo hubo **0 infracciones detectadas en 69 análisis**.

- 58 análisis de las 29 rutas a 390 y 1440 px.
- 11 estados adicionales entre menú abierto en horizontal (2), formulario con errores (2), visor abierto y ampliado (4), carrusel desplazado (1) y reproducción y pausa (2).
- Quedaron resultados automáticos inconclusos en el contraste de títulos de tarjetas parcialmente visibles y los signos de zoom, y en la comparación de etiqueta y nombre de esos signos. Se revisaron los colores en §6 y los nombres del árbol de accesibilidad. Los símbolos − y + corresponden a Alejar y Acercar, o Zoom out y Zoom in. Queda la prueba con control por voz.

## 8. Pruebas funcionales

Se usaron Node.js 24.22.3, npm y herramientas de prueba externas al proyecto. Se ejecutaron `npm ci`, `npm run check` (59 archivos, 0 errores, advertencias o sugerencias) y `npm run build` (29 páginas). Se hizo otra compilación local con `SITE_ENV=production` y `SITE_URL=https://portfolio.test`. Se validaron 28 páginas localizadas, títulos, descripciones, jerarquía de encabezados, alternativos recíprocos, 2144 referencias internas y 10 imágenes sociales. El dominio de prueba se usó únicamente durante esa compilación.

La matriz incluyó Inicio, Ilustraciones, Animaciones, Sobre mí, Contacto y las fichas de Casimiro, Con todo este pánico, HOY, Jijiji, Luciente, Niñas, Rebélate, Sketchbook y Vampirxs en ES/EN, más la única 404 bilingüe. Playwright controló Chromium de escritorio y contextos con emulación táctil.

| Prueba | Resultado observado |
| --- | --- |
| Tabulación | Recorrido desde el primer Tab hasta salir del documento en 29 rutas a 320 y 1440 px. Se inspeccionaron foco, contorno, geometría y superposición. El video local usa foco interno nativo y contorno del elemento contenedor. Salto con Enter en las 28 páginas con cabecera. La 404 contiene seis enlaces en dos secciones con idioma propio. |
| Menú | En 320 × 610 y 568 × 320 se abrió con Espacio, se recorrieron los enlaces hasta salir con Tab y se comprobó Escape y retorno. En horizontal el panel empieza a 66 px y tiene 254 px de alto. Al volver por historial desde el cambio de idioma se recuperó el resumen cerrado. |
| Reflow | En las 29 rutas se comparó ancho del documento con el viewport a 320, 390, 430, 568, 768, 1024, 1280, 1440 y 1920 px. Se repitió con interlineado 1,5, separación de letras 0,12 em, palabras 0,16 em y margen de párrafo 2 em. 522 combinaciones sin desbordamiento horizontal del documento. Los carruseles siguen teniendo desplazamiento propio. |
| Zoom del navegador | Se cambió el zoom predeterminado de un perfil local de Chromium. Se verificaron `devicePixelRatio` de 2 y 4 y áreas de 640 × 406 y 320 × 203. Las 29 rutas se redistribuyeron en ambas escalas sin scroll horizontal de página. Se abrieron menú y visor. |
| Visor | En Luciente se probaron desplazamiento por botones y teclado, pasos rápidos hasta 4× y descenso hasta 1×, foco de la lupa al ocultar controles, navegación circular, Escape y retorno al enlace. Se probaron 320 × 203, 568 × 320, 390 × 844 y 1440 × 900. Arrastre con mouse en escritorio. En Casimiro se inyectaron eventos táctiles con CDP para doble toque, pinza hasta 4× y reducción, cambio a un dedo, cancelación, swipe corto y circular, con y sin movimiento reducido. La escala del viewport se mantuvo en 1 durante los gestos. |
| Historial y movimiento | Ida y vuelta ES/EN, carrusel con flechas e indicadores, Atrás y Adelante y transiciones compartidas en móvil y escritorio. Al volver desde Sketchbook se recuperó la misma tarjeta con foco y scroll vertical de 0 px a 390 y 705 px a 1440. Con movimiento reducido no hubo transición entre documentos y el zoom fue inmediato. El logo pasó de escala 1,06 en hover a ninguna transformación con la preferencia activa. |
| Vistas previas | Una sola reproducción simultánea. Pausa con Espacio, reactivación con Enter y toque, persistencia al recargar y cambiar de idioma en la pestaña. Sin arranque automático con movimiento reducido o ahorro de datos simulado. Se comprobó la portada ante descarga o reproducción fallida y el retorno desde otra ficha. |
| Contacto | En ES/EN se probaron etiquetas, cuatro campos obligatorios, mensajes enlazados, primer error, correo inválido y reintento. Se interceptaron todos los POST. Con 422 se conservaron datos, foco y posibilidad de reenvío. Con 200 se limpió el formulario. Se observaron los cambios de estado de envío a error o éxito. Cero mensajes reales. |
| Sin JavaScript | Las 29 rutas a 390 px y una muestra en los otros seis anchos pedidos conservaron estructura y navegación. Se probaron menú nativo, enlace de la 404, logo, enlace de imagen al JPEG original y presencia del POST con campos requeridos. |
| Árbol de accesibilidad | Inspección mediante CDP y capturas semánticas de Playwright. Se revisaron regiones, botones y descripciones de clips, enlaces, diálogo, imagen activa, posición y porcentaje. Las copias de carrusel y los iconos decorativos quedan fuera de la lectura. La inspección no comprueba la locución de un lector real. |

No se detectaron errores nuevos de aplicación en los recorridos. Las respuestas 422 y los fallos forzados de clips generan los diagnósticos de red esperados. Chromium advierte sobre la precedencia de `allow` en el iframe. Al abrir el JPEG original sin JavaScript informa `ViewTransition opt-in disabled`, también reproducido en la salida de 6.2. La imagen abrió correctamente en ambas versiones.

## 9. Textos alternativos pendientes de revisión artística

Se cotejaron las imágenes locales y los pares ES/EN, incluidas portadas alternativas, series, fondos, bocetos, estudios, storyboards y fotogramas. Se reemplazaron ordinales y frases repetidas por rasgos visibles. En la base de esta rama «Full illustration» ya tenía la ortografía correcta. En HOY seguía faltando distinguir contraportada, portada y foto del libro. Se mantuvieron los originales y las descripciones visibles de las obras.

El retrato se identifica como autorretrato de Cata Huesos. El logo enlazado comunica destino y marca. Los logos de entidades con nombre adyacente usan alternativa vacía. En los metadatos sociales se reutiliza el texto de la portada o de la imagen SEO específica, y el nombre de la marca en la tarjeta común.

La tabla recoge las decisiones que requieren contexto adicional de la artista. La columna de la base conserva los dos textos anteriores. La propuesta ya aplicada se limita a lo observable. Los archivos son relativos a `src/assets/projects/`. En cada celda bilingüe se lee primero español y luego inglés.

| Proyecto | Archivo | ES / EN en main | Problema | Propuesta aplicada ES / EN | Confirmar con la artista |
| --- | --- | --- | --- | --- | --- |
| Casimiro | `casimiro/portada.jpg` | Un pequeño vampiro hablándole a una planta.<br>A small vampire talking to a plant. | No distingue los globos. | Un pequeño vampiro le habla a un cactus en una maceta. Sobre ellos flotan globos con dibujos de plantas.<br>A little vampire talks to a potted cactus. Speech bubbles filled with plants float above them. | Si los dibujos de los globos tienen una lectura verbal específica. |
| Con todo este pánico | `contodoestepanico/frame.png` | Fotograma de la animación.<br>Frame from the animation. | No identifica el fotograma. | Un chico de pelo verde sostiene una hoja amarilla y mira hacia un lado con los ojos muy abiertos.<br>A wide-eyed boy with green hair holds a yellow sheet of paper and looks to one side. | Nombre del protagonista y relevancia de la hoja. |
| Con todo este pánico | `contodoestepanico/concept-07.jpg` | Estudio conceptual del proyecto.<br>Concept study for the project. | No identifica la forma violeta. | Un chico con una hoja en la mano frente a una gran forma violeta de la que asoman dedos.<br>A boy holding a sheet of paper stands before a large purple shape with fingers poking out. | Si tiene nombre propio en la obra. |
| Con todo este pánico | `contodoestepanico/storyboard-01.jpg` | Storyboard del cortometraje.<br>Storyboard for the short film. | Texto compartido por ambas planchas. | Storyboard en filas de viñetas, con escenas del escenario que pasan de amarillo a rojo y negro.<br>Storyboard in rows of panels showing stage scenes shifting from yellow to red and black. | Orden narrativo y descripción extensa de los planos. |
| Con todo este pánico | `contodoestepanico/storyboard-02.jpg` | Storyboard del cortometraje.<br>Storyboard for the short film. | No distingue la segunda secuencia. | Storyboard con siluetas negras en secuencias rojas, verdes y azules.<br>Storyboard with black silhouettes in red, green and blue sequences. | Si hay acciones o textos indispensables para comprenderla. |
| HOY | `hoy/imagen1.jpg` | Ilustración completa.<br>Full illustration. | Omite la estructura de la historieta. | Contraportada de HOY con nueve viñetas en una cuadrícula de tres por tres.<br>Back cover of HOY with nine comic panels in a three-by-three grid. | Lectura de las nueve viñetas y transcripción autorizada de los textos. |
| Jijiji | `jijiji/portada.png` | Fotograma de la animación.<br>Frame from the animation. | No describe lo que se ve. | Una figura con remera «Ji Ji Ji» levanta los brazos entre círculos blancos y banderas.<br>A figure in a “Ji Ji Ji” T-shirt raises both arms among white circles and flags. | Identidad del personaje y relevancia de las banderas. |
| Luciente | `luciente/portada-01.jpg` | Une niñe mirando a las estrellas.<br>A small kid gazing at the stars. | La mirada y los puntos luminosos admiten interpretación. | Portada de Luciente. Una figura pequeña se sienta entre árboles bajo luces verdes.<br>Cover of Luciente. A small figure sits among trees beneath green lights. | Denominación inclusiva preferida y naturaleza de las luces. |
| Luciente | `luciente/ilustracion-03.jpg` | Tercera ilustración del libro Luciente.<br>Third illustration from the book Luciente. | El ordinal no distingue la escena. | Una figura pequeña envuelta en luz verde y luego acurrucada dentro de una gran forma naranja.<br>A small figure bathed in green light and then curled up inside a large orange shape. | Cómo nombrar la forma naranja sin anticipar el relato. |
| Niñas | `ninas/concept-02.jpg` | Segundo estudio conceptual del proyecto.<br>Second concept study for the project. | El ordinal no diferencia el estudio. | Dos diseños de ropa sobre maniquíes y un personaje pequeño a un lado.<br>Two outfits on dress forms with a small character to one side. | Terminología del diseño y relación entre los bocetos. |
| Rebélate | `rebelate/poster.png` | Dos chicas en una marcha.<br>Two girls at a protest. | Omite el texto de portada. | Portada rosa de «Rebélate, revista x Espreb» con dos chicas en una marcha.<br>Pink cover of “Rebélate, revista x Espreb” showing two girls at a protest. | Grafía editorial de la cabecera y denominación de la marcha. |
| Sketchbook | `sketchbook/portada.png` | Un personaje.<br>A character. | No describe al personaje. | Personaje de perfil con pelo rosa, mangas verdes y grandes botas negras.<br>Character in profile with pink hair, green sleeves and oversized black boots. | Si existe un nombre o referencia que deba figurar. |
| Vampirxs | `vampiro/portada.jpg` | Dos vampiros.<br>Two vampires. | Solo indica cantidad. | Dos vampiros de pelo en puntas y ropa a rayas y a cuadros sobre fondo negro.<br>Two spiky-haired vampires in striped and plaid clothes against black. | Denominación preferida para la serie y sus personajes. |
| Vampirxs | `vampiro/vampiro3.jpg` | Segunda imagen de la serie.<br>Second image of the series. | No distingue la escena. | Una figura pequeña bajo una ventana iluminada, rodeada de rosas rojas y espinas.<br>A small figure beneath a lit window, surrounded by red roses and thorns. | Identidad de la figura y contexto de la ventana. |

## 10. Requisitos de accesibilidad audiovisual

| Recurso | Evidencia y medida | Qué falta |
| --- | --- | --- |
| Clips de Pánico, Jijiji y Niñas | Los tres derivados de distribución carecen de pista de audio. Se revisaron fotogramas y se incluyó una alternativa textual bilingüe del movimiento en el control. El bucle está silenciado, se puede pausar y mantiene la portada. | Revisar con Cata si la secuencia necesita más detalle. Si un futuro clip incluye sonido, revisar también los subtítulos. |
| `/videos/jijiji-animatic.mp4` | Se escuchó el audio local completo y se inspeccionaron fotogramas. Dura aproximadamente 4,84 s. Se oye música instrumental rítmica, sin diálogo. Los dos WebVTT identifican la música. El texto desplegable describe el dibujo junto a la radio, el movimiento de la cabeza y el pelo y la banda sonora. | La acción visual no está narrada en la pista original. Hace falta una versión con audiodescripción o pista equivalente para cubrir 1.2.5. Validar redacción y ritmo con la artista. |
| Demo reel · Vimeo `1086935141` | Se inspeccionó la integración del iframe, su título, el enlace y la ausencia de inicio automático solicitado por el sitio. | Revisar cada fragmento, títulos, créditos, bandas de sonido y cambios de escena. |
| Con todo este pánico · Vimeo `1071545261` | Se revisó el HTML del reproductor y el enlace externo. | Revisar el cortometraje completo, incluidas eventuales voces, música, efectos y acciones visuales. |
| Jijiji · Vimeo `1236581506` | Se revisó la integración del reproductor. El animatic local y el clip son recursos distintos. | Identificar el contenido real de la banda sonora, incluida cualquier voz o letra, y los elementos narrativos visuales. |
| Niñas · Vimeo `628306267` | Se revisó la integración del reproductor y el enlace. | Comprobar la presencia de narración, rótulos, acciones y sonidos relevantes en la obra completa. |

El soporte anterior de `video.captions` seleccionaba la ruta del idioma de la página. Se añadió el nombre visible de la pista. En ambas fichas de Jijiji se reprodujo el MP4 local con controles nativos y se comprobó la pista activa de tipo `captions`, idioma, etiqueta, modo `showing` y texto sincronizado. El reproductor continúa con póster y `preload="none"` hasta iniciar la reproducción. El texto se abre con Espacio y se puede leer sin reproducir el video.

**Los cuatro intentos a `player.vimeo.com/video/{id}` recibieron HTTP 403 del entorno.** No se pudo reproducir el contenido de Vimeo ni inspeccionar sus controles internos. Para cada uno de los cuatro recursos queda pendiente lo siguiente.

1. Reproducirlo completo en un dominio autorizado, con y sin sonido. Inventariar voces, identificación de hablantes, letras, música, efectos, texto en pantalla, cambios de escena y acciones que el audio no comunica.
2. Verificar la existencia, integridad, idioma, legibilidad, sincronía y activación de subtítulos ES/EN. Cuando corresponda, preparar las pistas y una transcripción descriptiva con revisión de la artista. Para video sin audio ofrecer una alternativa equivalente. Para información visual esencial no verbalizada, proporcionar audiodescripción.
3. Comprobar entrada y salida del iframe con Tab y Mayús + Tab, nombres y estados con lector, foco, pausa, volumen, búsqueda, selección de pistas, pantalla completa y Escape. Revisar contraste, reflow, toque, disponibilidad del enlace externo y ausencia de sonido automático.
4. Repetir con red real y con movimiento reducido. Registrar las limitaciones del reproductor y ofrecer una vía accesible si falta alguna función esencial.

## 11. Limitaciones y validaciones pendientes

- Los gestos se simularon sobre Chromium Linux. La instalación de Firefox y WebKit desde los servidores de Playwright devolvió HTTP 403. Quedan pruebas en esos motores y en equipos físicos con Chrome para Android y Safari para iOS, incluida la interacción con zoom del sistema y barras móviles.
- No se utilizaron NVDA, VoiceOver, TalkBack ni control por voz. Validar con usuarios y tecnologías reales el idioma, los nombres ES/EN, los cambios de estado del formulario, el orden del menú, el retorno al disparador y los anuncios del visor, evitando repeticiones durante el zoom.
- Quedan las decisiones editoriales de §9, la audiodescripción local y las verificaciones de Vimeo de §10. Los resultados de Lighthouse y axe no resuelven esas cuestiones.
- Las respuestas de Contacto se simularon. La entrega de correo en producción quedó fuera de la prueba. No se actualizaron dependencias ni se modificaron Cloudflare, el montaje audiovisual o el despliegue.
