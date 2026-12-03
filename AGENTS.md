# Convenciones del portfolio

- Usa el checkout existente y Node.js 24 con npm. Ejecuta `npm ci`, `npm run check` y `npm run build` al validar cambios.
- Conserva la salida estática de Astro y TypeScript estricto. Usa componentes Astro, Tailwind CSS, CSS Grid y Flexbox. Las funcionalidades de cliente deben partir de HTML semántico y tener una mejora progresiva cuando corresponda.
- Mantén español como idioma predeterminado e inglés bajo `/en/`. Toda página nueva necesita su equivalente localizado, un título y descripción por idioma y una entrada en el mapa de rutas de `src/lib/i18n.ts`. Usa el selector compartido y comprueba el viaje de ida y vuelta.
- Las rutas en `src/pages/` delegan el renderizado en layouts y componentes compartidos. Gestiona proyectos en la colección `projects`. Mantén los slugs únicos y estables y los textos alternativos traducidos.
- Guarda las imágenes locales de los proyectos en `src/assets/projects/`, con sus proporciones naturales y usando `Image` de Astro. Conserva el orden del contenido en el DOM mientras cambia el número de columnas.
- Mantén los tokens visuales en `src/styles/global.css`. Comprueba foco visible, teclado, movimiento reducido y ausencia de desbordamiento horizontal en móvil.
- En fichas de proyecto, usa `layout: "single"`, `"gallery"` o `"video"` y documenta los campos opcionales en el README. Mantén la inferencia para entradas antiguas y conserva el índice y los enlaces vecinos en el orden de la colección.
- Las imágenes ampliables de fichas deben enlazar al recurso como alternativa sin JavaScript. Valida el diálogo nativo, Escape, flechas y retorno del foco. Reutiliza el reproductor Vimeo compartido para video de proyecto.
- Mantén separadas las disciplinas en `/ilustraciones/` y `/animacion/` con sus rutas inglesas. Home muestra como máximo las cuatro primeras ilustraciones destacadas por orden. Construye los enlaces entre fichas dentro de cada categoría y conserva las redirecciones de Obras.
- Reutiliza `ProjectCard.astro` para las previsualizaciones de Animación. Usa clips MP4 o WebM breves en `public/previews/` y activa la carga solo ante un puntero compatible. Mantén la portada disponible con teclado, toque, movimiento reducido y cuando no se pueda reproducir el clip.
- Actualiza los datos de Sobre mí en `src/config/profile.ts` y el correo y redes en `src/config/social.ts`. Mantén ocultas las secciones sin datos y el CV mientras falte el PDF. Documenta el flujo de edición en `docs/gestion-de-contenido.md`.
- Mantén el formulario como POST HTML a Formspree con mejora progresiva. Conserva los mensajes localizados y prueba los estados con respuestas interceptadas. Envía un correo real de prueba solo con autorización.
- Marca el contenido de ejemplo con `placeholder: true`. Usa material propio o autorizado y publica datos personales, enlaces o colaboraciones solo cuando Cata los facilite.
- Prioriza contenido local y componentes nativos. Añade una dependencia o integración solo cuando el alcance y la funcionalidad lo requieran.
