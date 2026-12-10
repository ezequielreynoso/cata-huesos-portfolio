
const media = document.querySelectorAll<HTMLElement>('[data-preview-src]');

if (media.length && 'IntersectionObserver' in window) {

  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const mobile = matchMedia('(hover: none) and (pointer: coarse)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  interface Preview {
    media: HTMLElement;
    video: HTMLVideoElement;
    src: string;
  }

  const previews: Preview[] = [];
  const visible = new Set<Preview>();
  const playing = new Map<Preview, symbol>();

  function play(preview: Preview) {

    if (
      playing.has(preview) ||
      reducedMotion.matches ||
      document.hidden
    ) return;

    const { media, video, src } = preview;
    const request = Symbol();

    playing.set(preview, request);

    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.src = src;

    void video.play().then(() => {

      if (playing.get(preview) === request) {
        media.dataset.previewPlaying = '';
      }

    }, () => {

      if (playing.get(preview) === request) {
        stop(preview);
      }

    });
  }

  function stop(preview: Preview) {

    if (!playing.has(preview)) return;

    playing.delete(preview);

    delete preview.media.dataset.previewPlaying;

    preview.video.pause();
    preview.video.removeAttribute('src');
    preview.video.load();
  }

  function stopAll() {
    for (const preview of playing.keys()) {
      stop(preview);
    }
  }

  function updateMobilePreviews() {

    if (!mobile.matches || reducedMotion.matches || document.hidden) {
      return;
    }

    for (const preview of visible) {
      play(preview);
    }
  }

  const visibility = new IntersectionObserver((entries) => {

    for (const entry of entries) {

      const preview = previews.find(
        item => item.media === entry.target
      );

      if (!preview) continue;

      if (entry.isIntersecting) {

        visible.add(preview);

        if (mobile.matches) {
          play(preview);
        }

      } else {

        visible.delete(preview);
        stop(preview);

      }
    }

  });

  for (const element of media) {

    const card = element.closest('.project-card');
    const video = element.querySelector('video');
    const src = element.dataset.previewSrc;

    if (!card || !video || !src) continue;

    const preview: Preview = {
      media: element,
      video,
      src
    };

    previews.push(preview);
    visibility.observe(element);

    // Reproducción en PC al pasar el mouse.

    card.addEventListener('pointerenter', (event) => {

      if (
        !(event instanceof PointerEvent) ||
        event.pointerType !== 'mouse' ||
        mobile.matches ||
        !hover.matches ||
        reducedMotion.matches ||
        document.hidden
      ) return;

      stopAll();
      play(preview);

    });

    card.addEventListener('pointerleave', () => {

      if (!mobile.matches) {
        stop(preview);
      }

    });

    video.addEventListener('error', () => {

      if (video.error) {
        stop(preview);
      }

    });
  }

  function refresh() {
    stopAll();
    updateMobilePreviews();
  }

  hover.addEventListener('change', refresh);
  mobile.addEventListener('change', refresh);
  reducedMotion.addEventListener('change', refresh);

  document.addEventListener('visibilitychange', refresh);

  window.addEventListener('pagehide', stopAll);
  window.addEventListener('pageshow', updateMobilePreviews);
}
