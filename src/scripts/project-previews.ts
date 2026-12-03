const media = document.querySelectorAll<HTMLElement>('[data-preview-src]');

if (media.length && 'IntersectionObserver' in window) {
  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active: { media: HTMLElement; video: HTMLVideoElement } | undefined;

  const visibility = new IntersectionObserver((entries) => {
    if (entries.some(({ target, isIntersecting }) => target === active?.media && !isIntersecting)) {
      stop();
    }
  });

  function stop() {
    if (!active) return;
    const { media, video } = active;
    active = undefined;
    delete media.dataset.previewPlaying;
    visibility.unobserve(media);
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  for (const element of media) {
    const card = element.closest('.project-card');
    const video = element.querySelector('video');
    const src = element.dataset.previewSrc;
    if (!card || !video || !src) continue;

    card.addEventListener('pointerenter', (event) => {
      if (
        !(event instanceof PointerEvent) || event.pointerType !== 'mouse' ||
        !hover.matches || reducedMotion.matches || document.hidden
      ) return;

      stop();
      const request = { media: element, video };
      active = request;
      visibility.observe(element);
      video.muted = true;
      video.src = src;

      void video.play().then(() => {
        if (active === request) element.dataset.previewPlaying = '';
      }, () => {
        if (active === request) stop();
      });
    });

    card.addEventListener('pointerleave', () => {
      if (active?.media === element) stop();
    });
    video.addEventListener('error', () => {
      if (active?.video === video && video.error) stop();
    });
  }

  hover.addEventListener('change', stop);
  reducedMotion.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', stop);
}
