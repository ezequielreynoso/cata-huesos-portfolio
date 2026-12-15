function setupCarousel(grid: HTMLElement) {
  const cards = Array.from(grid.querySelectorAll<HTMLElement>(':scope > li'));
  if (cards.length < 2) return;

  const mobile = matchMedia(
  grid.hasAttribute('data-featured-carousel')
    ? '(width < 768px)'
    : '(width < 640px)'
  );
  let current = 0;

  function mount() {
    // One extra neighbor beyond each wrap point keeps both edges visible.
    const copy = (card: HTMLElement) => {
      const clone = card.cloneNode(true) as HTMLElement;
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      const link = clone.querySelector('a')!;
      link.tabIndex = -1;
      link.addEventListener('mousedown', (event) => event.preventDefault());
      const image = clone.querySelector('img')!;
      image.loading = 'lazy';
      image.fetchPriority = 'auto';
      return clone;
    };
    const before = cards.slice(-2).map(copy);
    const after = cards.slice(0, 2).map(copy);
    grid.prepend(...before);
    grid.append(...after);

    const center = () => {
      const card = cards[current].getBoundingClientRect();
      const frame = grid.getBoundingClientRect();
      grid.scrollTo({ left: grid.scrollLeft + card.left - frame.left + (card.width - frame.width) / 2, behavior: 'instant' });
    };

    // Let native touch scrolling and snap finish before swapping a copy for its twin.
    const settle = () => {
      const start = cards[0].getBoundingClientRect();
      const step = cards[1].getBoundingClientRect().left - start.left;
      if (!step) return;
      const midpoint = grid.getBoundingClientRect().left + grid.clientWidth / 2;
      const index = Math.round((midpoint - start.left - start.width / 2) / step);
      current = (index + cards.length) % cards.length;
      if (index !== current) center();
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    let timeout: number;
    if ('onscrollend' in HTMLElement.prototype) {
      grid.addEventListener('scrollend', settle, { signal });
    } else {
      grid.addEventListener('scroll', () => {
        window.clearTimeout(timeout);
        timeout = window.setTimeout(settle, 160);
      }, { signal });
    }

    grid.addEventListener('focusin', (event) => {
      if (!(event.target instanceof HTMLAnchorElement) || !event.target.matches(':focus-visible')) return;
      const index = cards.indexOf(event.target.closest('li')!);
      if (index < 0) return;
      current = index;
      center();
    }, { signal });

    grid.addEventListener('keydown', (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      current = (current + (event.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length;
      cards[current].querySelector('a')?.focus({ preventScroll: true });
      center();
    }, { signal });

    center();
    const resize = new ResizeObserver(center);
    resize.observe(grid);

    return () => {
      resize.disconnect();
      listeners.abort();
      window.clearTimeout(timeout);
      [...before, ...after].forEach((node) => node.remove());
    };
  }

  let unmount = mobile.matches ? mount() : undefined;
  mobile.addEventListener('change', () => {
    unmount?.();
    unmount = mobile.matches ? mount() : undefined;
  });
}

document.querySelectorAll<HTMLElement>(
  '[data-illustrations], [data-featured-carousel]'
).forEach(setupCarousel);