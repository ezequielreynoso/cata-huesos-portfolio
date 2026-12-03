# Convenciones del portfolio

- Usa el checkout existente y Node.js 24 con npm. Ejecuta `npm ci`, `npm run check` y `npm run build` al validar cambios.
- Conserva la salida estática de Astro y TypeScript estricto. Usa componentes Astro, Tailwind CSS, CSS Grid y Flexbox. Las funcionalidades de cliente deben partir de HTML semántico y tener una mejora progresiva cuando corresponda.
- Mantén español como idioma predeterminado e inglés bajo `/en/`. Toda página nueva necesita su equivalente localizado, un título y descripción por idioma y una entrada en el mapa de rutas de `src/lib/i18n.ts`. Usa el selector compartido y comprueba el viaje de ida y vuelta.
- Las rutas en `src/pages/` delegan el renderizado en layouts y componentes compartidos. Gestiona proyectos en la colección `projects`. Mantén los slugs únicos y estables y los textos alternativos traducidos.
- Guarda las imágenes locales de los proyectos en `src/assets/projects/`, con sus proporciones naturales y usando `Image` de Astro. Conserva el orden del contenido en el DOM mientras cambia el número de columnas.
- Mantén los tokens visuales en `src/styles/global.css`. Comprueba foco visible, teclado, movimiento reducido y ausencia de desbordamiento horizontal en móvil.
- En fichas de proyecto, usa `layout: "single"`, `"gallery"` o `"video"` y documenta los campos opcionales en el README. Mantén la inferencia para entradas antiguas y conserva el índice y los enlaces vecinos en el orden de la colección.
- Las imágenes ampliables de fichas deben enlazar al recurso como alternativa sin JavaScript. Valida el diálogo nativo, Escape, flechas y retorno del foco. Reutiliza el reproductor Vimeo compartido para video de proyecto.
- Marca el contenido de ejemplo con `placeholder: true`. Usa material propio o autorizado y publica datos personales, enlaces o colaboraciones solo cuando Cata los facilite.
- Prioriza contenido local y componentes nativos. Añade una dependencia o integración solo cuando el alcance y la funcionalidad lo requieran.
