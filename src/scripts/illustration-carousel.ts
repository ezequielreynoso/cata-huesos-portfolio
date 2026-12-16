function setupCarousel(grid: HTMLElement) {
  const cards = Array.from(grid.querySelectorAll<HTMLElement>(':scope > li'));
  if (cards.length < 2) return;

  const indicators = grid.nextElementSibling;
  if (!indicators?.matches('.carousel-indicators')) return;
  const dots = Array.from(indicators.querySelectorAll<HTMLButtonElement>('.carousel-dot'));
  const mobile = matchMedia(`(width < ${grid.dataset.carouselBreakpoint}px)`);
  let current = 0;

  function mount() {
    // One extra neighbor beyond each wrap point keeps both edges visible.
    // Keep images inert until their <picture> sources are in place. WebKit
    // can otherwise request the fallback srcset while cloning a detached img.
    const inert = document.createElement('template').content.ownerDocument;
    const copy = (card: HTMLElement) => {
      const clone = inert.importNode(card, true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      const link = clone.querySelector('a')!;
      link.tabIndex = -1;
      link.addEventListener('mousedown', (event) => event.preventDefault());
      const image = clone.querySelector('img')!;
      image.loading = 'eager';
      image.fetchPriority = 'auto';
      return clone;
    };
    const before = cards.slice(-2).map(copy);
    const after = cards.slice(0, 2).map(copy);
    grid.prepend(...before);
    grid.append(...after);

    // Each original and its copies share the same responsive URL. Reveal them
    // together once, so crossing either wrap point never downgrades the image.
    const wrap = (index: number) => (index + cards.length) % cards.length;
    const pending = cards.map<HTMLSourceElement[]>(() => []);
    [...before, ...cards, ...after].forEach((slide, position) => {
      const source = slide.querySelector<HTMLSourceElement>('picture source');
      if (source) pending[wrap(position - before.length)].push(source);
    });

    const reveal = (index: number) => {
      for (const source of pending[wrap(index)].splice(0)) source.remove();
    };

    const prepare = (index: number) => {
      reveal(index);
      reveal(index + 1);
      // At the start the previous card already has its 400px edge preview.
      if (wrap(index) !== 0) reveal(index - 1);
    };

    const updateIndicators = () => {
      prepare(current);
      dots.forEach((dot, index) => {
        if (index === current) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    };

    const center = () => {
      updateIndicators();

      const card = cards[current].getBoundingClientRect();
      const frame = grid.getBoundingClientRect();

      grid.scrollTo({
        left: grid.scrollLeft + card.left - frame.left
          + (card.width - frame.width) / 2,
        behavior: 'instant'
      });
    };

    const nearest = () => {
      const start = cards[0].getBoundingClientRect();
      const step = cards[1].getBoundingClientRect().left - start.left;
      if (!step) return;
      const midpoint = grid.getBoundingClientRect().left + grid.clientWidth / 2;
      return Math.round((midpoint - start.left - start.width / 2) / step);
    };

    // Wait for native snap to finish before swapping a copy for its twin.
    const settle = () => {
      const index = nearest();
      if (index === undefined) return;
      current = wrap(index);

      updateIndicators();

      if (index !== current) center();
    };

    const listeners = new AbortController();
    const { signal } = listeners;

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        current = index;
        center();
      }, { signal });
    });

    // Start the next download during the swipe, before scrollend updates the dots.
    let anticipated = current;
    grid.addEventListener('scroll', () => {
      const index = nearest();
      if (index === undefined || anticipated === index) return;
      anticipated = index;
      prepare(index);
    }, { signal });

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
  grid.dataset.carouselReady = '';
  mobile.addEventListener('change', () => {
    unmount?.();
    unmount = mobile.matches ? mount() : undefined;
  });
}

document.querySelectorAll<HTMLElement>(
  '[data-carousel-breakpoint]'
).forEach(setupCarousel);
