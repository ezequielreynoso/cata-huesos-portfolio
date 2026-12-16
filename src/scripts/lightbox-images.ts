function artwork(link: HTMLAnchorElement) {
  const image = link.querySelector('img')!;
  const width = Number(link.dataset.sourceWidth);
  const ratio = width / Number(link.dataset.sourceHeight);
  // Astro emits sorted width descriptors in both sets. Normalize relative URLs
  // so we can compare with currentSrc, which is always absolute.
  const sources = [image.srcset, link.dataset.detailSrcset].filter(Boolean).join(', ');
  const candidates = Array.from(sources.matchAll(/(\S+) (\d+)w/g), ([, path, pixels]) => ({
    url: new URL(path, document.baseURI).href,
    width: Number(pixels),
  }));
  if (!candidates.length) candidates.push({ url: image.src, width: image.width });
  return { image, width, ratio, candidates };
}

type Artwork = ReturnType<typeof artwork>;

function display(target: HTMLImageElement, item: Artwork) {
  const { image, candidates } = item;
  // Intrinsic dimensions may be known while the body is still downloading.
  const loaded = image.complete && image.naturalWidth && candidates.find(({ url }) => url === image.currentSrc);
  const initial = loaded || candidates[0];

  target.style.setProperty('--source-width', `${item.width}px`);
  target.style.setProperty('--image-ratio', String(item.ratio));
  if (target.src !== initial.url || (target.complete && !target.naturalWidth)) target.src = initial.url;
  return initial.width;
}

export function lightboxImages(
  links: HTMLAnchorElement[],
  preview: HTMLImageElement,
  previous: HTMLImageElement,
  next: HTMLImageElement,
  unavailable: () => void,
) {
  const items = links.map(artwork);
  const pending = new Map<string, Promise<HTMLImageElement>>();
  let active: {
    item: Artwork;
    width: number;
    failed: Set<string>;
    lastGood?: string;
    triedFallback: boolean;
  } | undefined;
  let timer: number | undefined;

  const upgrade = async () => {
    const view = active;
    if (!view || !preview.closest('dialog[open]')) return;
    // CSS keeps the rendered box independent of the downloaded resolution.
    const needed = preview.getBoundingClientRect().width * window.devicePixelRatio;
    if (needed <= view.width * 1.05) return;
    const { candidates } = view.item;
    const target = candidates.find(({ width }) => width >= needed * 0.95) ?? candidates.at(-1)!;
    if (target.width <= view.width || view.failed.has(target.url)) return;

    let ready = pending.get(target.url);
    if (!ready) {
      const buffer = new Image();
      buffer.src = target.url;
      ready = buffer.decode().then(() => buffer).finally(() => pending.delete(target.url));
      pending.set(target.url, ready);
    }

    try {
      const image = await ready;
      // A new view is created even when reopening the same position. Out-of-order
      // responses may only improve their own view, never downgrade or reset it.
      if (active !== view || target.width <= view.width || !preview.closest('dialog[open]')) return;
      preview.src = image.src;
      view.width = target.width;
    } catch {
      // Do not refetch the same broken variant on every zoom frame.
      view.failed.add(target.url);
    }
  };

  preview.addEventListener('load', () => {
    if (active && preview.naturalWidth) active.lastGood = preview.src;
  });

  preview.addEventListener('error', async () => {
    const view = active;
    if (!view || !preview.complete || preview.naturalWidth) return;
    const failed = preview.src;
    view.failed.add(failed);
    // The desired variant may already be decoding in parallel with the first pass.
    await upgrade();
    if (active !== view || preview.src !== failed || !preview.closest('dialog[open]')) return;

    const backup = view.item.candidates.find(({ url }) =>
      !view.failed.has(url) && (view.lastGood ? url === view.lastGood : !view.triedFallback));
    if (backup) {
      view.triedFallback = true;
      view.width = backup.width;
      preview.src = backup.url;
      return;
    }
    clear();
    unavailable();
  });

  const schedule = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(upgrade, 120);
  };

  const clear = () => {
    window.clearTimeout(timer);
    active = undefined;
  };

  const show = (index: number) => {
    clear();
    const item = items[index];
    preview.alt = item.image.alt;
    active = { item, width: display(preview, item), failed: new Set(), triedFallback: false };
    if (preview.complete && preview.naturalWidth) active.lastGood = preview.src;
    void upgrade();

    // Prefer the page's own images. Only fetch the smallest WebP for an
    // unloaded neighbor. Both directions share a single neighbor in a pair.
    if (items.length > 1) display(previous, items.at(index - 1)!);
    if (items.length > 2) display(next, items[(index + 1) % items.length]);
  };

  return { show, schedule, clear };
}
