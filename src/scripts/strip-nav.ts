// Safe to edit by hand
// scaffold-file: porch-pages
// =============================================================================
// The sideways strips' arrow buttons (2026-12-14): Notes from the pew and the photo strip.
// =============================================================================
// PROGRESSIVE ENHANCEMENT. Both strips are plain scroll-snap rows that already scroll with a swipe,
// a trackpad or the arrow keys (the track is focusable). This script only reveals the two arrow
// buttons, and only when the row really overflows, then scrolls it a page at a time. A button at
// either end is marked disabled so a screen reader and the eye both know. Nothing moves by itself.
// Reduced motion: it jumps instead of gliding. Runs on every page load, the first and each one the
// view-transition router swaps in; a strip already wired is skipped.
// =============================================================================

function wireStrips() {
  for (const root of document.querySelectorAll<HTMLElement>('[data-strip]')) {
    if (root.dataset.stripReady) continue;
    const track = root.querySelector<HTMLElement>('[data-strip-track]');
    const nav = root.querySelector<HTMLElement>('[data-strip-nav]');
    const prev = root.querySelector<HTMLButtonElement>('[data-strip-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-strip-next]');
    if (!track || !nav || !prev || !next) continue;
    root.dataset.stripReady = '1';

    const glide = () =>
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto';
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      nav.hidden = max <= 1;
      prev.disabled = track.scrollLeft <= 1;
      next.disabled = track.scrollLeft >= max - 1;
    };
    const page = (dir: 1 | -1) =>
      track.scrollBy({ left: dir * track.clientWidth * 0.85, behavior: glide() });
    prev.addEventListener('click', () => page(-1));
    next.addEventListener('click', () => page(1));
    track.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(track);
    update();
    document.addEventListener('astro:before-swap', () => ro.disconnect(), { once: true });
  }
}
document.addEventListener('astro:page-load', wireStrips);
