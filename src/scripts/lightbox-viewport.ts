// Capture the point in image coordinates once, before the animation changes the box.
export function anchoredZoom(
  stage: HTMLElement,
  preview: HTMLImageElement,
  x: number,
  y: number,
  setScale: (scale: number) => void,
) {
  const before = preview.getBoundingClientRect();
  if (!before.width || !before.height) return;

  const u = Math.max(0, Math.min(1, (x - before.left) / before.width));
  const v = Math.max(0, Math.min(1, (y - before.top) / before.height));

  return (value: number) => {
    setScale(value);
    if (value === 1) {
      stage.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      return;
    }
    const after = preview.getBoundingClientRect();
    stage.scrollBy({
      left: after.left + u * after.width - x,
      top: after.top + v * after.height - y,
      behavior: 'instant',
    });
  };
}

export function enableMousePan(stage: HTMLElement, preview: HTMLImageElement) {
  let startX = 0;
  let startY = 0;
  preview.addEventListener('pointerdown', (event) => {
    if (!stage.closest('[data-zoomed]') || event.pointerType !== 'mouse' || event.button !== 0) return;
    preview.setPointerCapture(event.pointerId);
    startX = stage.scrollLeft + event.clientX;
    startY = stage.scrollTop + event.clientY;
  });
  preview.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' && preview.hasPointerCapture(event.pointerId)) {
      stage.scrollTo(startX - event.clientX, startY - event.clientY);
    }
  });
}
