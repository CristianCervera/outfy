const GLASS =
  '.card, .btn, .chip, .tabbar, .topbar, .sidebar, .garment, .item, .style, .cat, .alt, .toast';

/**
 * Moves the specular highlight of the Liquid Glass surfaces (see glass.scss)
 * towards the pointer, by setting --mx / --my on the element under it.
 * One passive listener for the whole app, throttled to animation frames.
 */
export function installGlassLight(doc: Document = document): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;
  let frame = 0;
  let last: HTMLElement | null = null;

  const onMove = (event: PointerEvent) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const target = (event.target as Element | null)?.closest<HTMLElement>(GLASS) ?? null;
      if (last && last !== target) {
        last.style.removeProperty('--mx');
        last.style.removeProperty('--my');
      }
      last = target;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100 - 60;
      target.style.setProperty('--mx', `${x.toFixed(1)}%`);
      target.style.setProperty('--my', `${y.toFixed(1)}%`);
    });
  };

  doc.addEventListener('pointermove', onMove, { passive: true });
  doc.addEventListener('pointerdown', onMove, { passive: true });
  return () => {
    doc.removeEventListener('pointermove', onMove);
    doc.removeEventListener('pointerdown', onMove);
    cancelAnimationFrame(frame);
  };
}
