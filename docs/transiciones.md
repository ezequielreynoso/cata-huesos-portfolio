# Transiciones de navegación

## Navegación y accesibilidad

`BaseLayout.astro` incluye `PageTransitions.astro` en la cabecera HTML. La regla `@view-transition` activa las transiciones entre documentos del mismo origen solo bajo `prefers-reduced-motion: no-preference`. La regla se declara en línea para que esté disponible antes del primer renderizado.

Los enlaces siguen abriendo páginas estáticas. El navegador gestiona el foco, el historial y la restauración del desplazamiento. Si no admite esta API, si el usuario reduce el movimiento o si el navegador omite la transición, la navegación continúa normalmente. El fundido funciona con CSS incluso sin JavaScript.

## Selección de la imagen

Durante la compilación, `artworkTransition` en `src/lib/projects.ts` compara los archivos de origen antes de que Astro genere las variantes responsive. La imagen de la ficha es `heroImage` si existe o `cover` en su defecto.

| Origen | Imagen que debe coincidir con la ficha |
| --- | --- |
| Home | `homeCover` si existe, o `cover` |
| Ilustraciones | `cover` |

`ProjectCard.astro` y `ProjectPage.astro` solo marcan las coincidencias de ilustraciones con su slug y las rutas compatibles del mismo idioma. Las fichas con video principal, los cambios de idioma, la navegación entre proyectos y las imágenes distintas usan el fundido general.

En `pageswap` y `pagereveal`, el componente compara la otra ruta con `data-artwork-to` y asigna temporalmente `artwork-<slug>` a una sola imagen. El script se registra en línea porque `pagereveal` puede ocurrir antes de que se ejecuten los módulos diferidos. Los clones del carrusel con `aria-hidden="true"` quedan excluidos. Al volver, la animación inversa depende de que la portada esté visible en la posición restaurada. Si falta un extremo, el navegador funde la imagen sin desplazarla desde fuera de pantalla.

## Ajustes y comprobación

En `src/styles/transitions.css`, `--page-duration` controla el fundido (250 ms), `--artwork-duration` el movimiento de la obra (350 ms) y `--page-easing` la curva de aceleración. El desplazamiento de 8 px se define en `page-in`. La cabecera tiene su propio grupo sin animación. Las capturas conservan la proporción mediante `object-fit: cover`, incluso cuando el encuadre móvil difiere del de la ficha.

1. Ejecutar `npm run check`, `npm run build` y `npm run preview`. Probar con enlaces internos del mismo origen.
2. Abrir Ilustración infantil (slug `casimiro`) desde Home y desde Ilustraciones. Volver y avanzar con el historial. Verificar la posición, los indicadores y el menú fijo.
3. Comparar con Luciente (portada distinta) y una ficha de animación. Comprobar el fundido, los enlaces anterior y siguiente, el visor y el selector de idioma.
4. Repetir con movimiento reducido y teclado. En móvil, pasar por ambos extremos del carrusel y comprobar que no se repita ningún nombre de transición en la consola.
