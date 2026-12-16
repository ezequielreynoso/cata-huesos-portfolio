interface Preview {
  media: HTMLElement;
  video: HTMLVideoElement;
  button: HTMLButtonElement;
  src: string;
  failed: boolean;
}

const cards = document.querySelectorAll<HTMLElement>('.project-item[data-category="animation"]');

if (cards.length) {
  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const mobile = matchMedia('(hover: none) and (pointer: coarse)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedData = matchMedia('(prefers-reduced-data: reduce)');
  const connection = (navigator as Navigator & {
    connection?: EventTarget & { saveData: boolean };
  }).connection;
  const header = document.querySelector('.site-header');
  const previews: Preview[] = [];
  const pauseKey = 'project-previews-paused';
  let paused = false;
  let hovered: Preview | undefined;
  let manual: Preview | undefined;
  let active: { preview: Preview } | undefined;
  let queued: Preview | undefined;
  let timer: number | undefined;

  function setPaused(value: boolean) {
    paused = value;
    try {
      sessionStorage.setItem(pauseKey, String(value));
    } catch { /* Private browsing can restrict storage. */ }
  }

  function stop() {
    if (!active) return;
    const { media, video, button } = active.preview;
    active = undefined;
    delete media.dataset.previewPlaying;
    button.removeAttribute('data-active');
    button.ariaLabel = button.dataset.play!;
    video.pause();
    // Reuse buffered loops. Cancel unfinished loads when leaving a card.
    if (video.error || video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
      video.removeAttribute('src');
      video.load();
    }
  }

  function fail(preview: Preview) {
    if (active?.preview !== preview) return;
    preview.failed = true;
    manual = undefined;
    stop();
  }

  async function play(preview: Preview) {
    if (active?.preview === preview || document.hidden) return;
    stop();
    const request = { preview };
    active = request;
    const { media, video, button, src } = preview;
    button.dataset.active = '';
    button.ariaLabel = button.dataset.pause!;
    video.muted = true;
    if (!video.hasAttribute('src')) video.src = src;
    try {
      await video.play();
      // A → B → A can resolve out of order, even for the same video element.
      if (active === request) media.dataset.previewPlaying = '';
      else if (active?.preview !== preview) video.pause();
    } catch {
      if (active === request) fail(preview);
    }
  }

  function candidate() {
    if (document.hidden) return;
    const top = header?.getBoundingClientRect().bottom ?? 0;
    const center = (top + innerHeight) / 2;
    const automatic = !paused && !reducedMotion.matches && !reducedData.matches && !connection?.saveData;
    let best: Preview | undefined;
    let score = Infinity;

    for (const preview of previews) {
      const rect = preview.media.getBoundingClientRect();
      const visible = Math.min(innerHeight, rect.bottom) - Math.max(top, rect.top);
      if (!rect.height || visible <= 0 || rect.right <= 0 || rect.left >= innerWidth) continue;
      if (preview === manual) return preview;
      if (!automatic || preview.failed) continue;
      if (!mobile.matches) {
        if (hover.matches && preview === hovered) return preview;
        continue;
      }

      // Normalize against the usable viewport for tall cards in landscape.
      const current = active?.preview === preview;
      const fraction = visible / Math.min(rect.height, innerHeight - top);
      if (fraction < (current ? 0.35 : 0.55)) continue;
      const distance = Math.hypot(
        rect.top + rect.height / 2 - center,
        rect.left + rect.width / 2 - innerWidth / 2,
      );
      const rank = distance - (current ? rect.height * 0.1 : 0);
      if (rank < score) {
        score = rank;
        best = preview;
      }
    }
    manual = undefined;
    return best;
  }

  function cancelQueued() {
    window.clearTimeout(timer);
    queued = undefined;
  }

  function update() {
    const next = candidate();
    if (active?.preview !== next) stop();
    if (queued === next) return;
    cancelQueued();
    if (!next || active) return;
    // Ignore cards crossed in passing. Check the geometry again before loading.
    queued = next;
    timer = window.setTimeout(() => {
      queued = undefined;
      if (candidate() === next) void play(next);
      else update();
    }, 140);
  }

  for (const card of cards) {
    const media = card.querySelector<HTMLElement>('[data-preview-src]');
    const video = media?.querySelector('video');
    const control = card.querySelector<HTMLElement>('.preview-control');
    const button = control?.querySelector('button');
    const src = media?.dataset.previewSrc;
    if (!media || !video || !control || !button || !src) continue;

    const preview = { media, video, button, src, failed: false };
    previews.push(preview);
    control.hidden = false;
    button.addEventListener('click', () => {
      cancelQueued();
      if (active?.preview === preview) {
        setPaused(true);
        manual = undefined;
        stop();
      } else {
        setPaused(false);
        preview.failed = false;
        manual = preview;
        void play(preview);
      }
    });
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || mobile.matches) return;
      hovered = preview;
      update();
    });
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse' || hovered !== preview) return;
      hovered = undefined;
      if (manual === preview) manual = undefined;
      update();
    });
    video.addEventListener('error', () => {
      if (video.error) fail(preview);
    });
  }

  function suspend() {
    cancelQueued();
    manual = undefined;
    hovered = undefined;
    stop();
  }

  function restore() {
    try {
      paused = sessionStorage.getItem(pauseKey) === 'true';
    } catch { /* Keep the local preference. */ }
    hovered = previews.find(({ media }) => media.closest('.project-item')?.matches(':hover'));
    update();
  }

  function preferencesChanged() {
    manual = undefined;
    update();
  }

  for (const query of [hover, mobile, reducedMotion, reducedData]) {
    query.addEventListener('change', preferencesChanged);
  }
  connection?.addEventListener('change', preferencesChanged);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : restore());
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', restore);
  restore();
}
