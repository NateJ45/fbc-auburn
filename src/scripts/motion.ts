// Safe to edit by hand
// FBC Auburn: the stone path's motion (2026-10-17), ported from the studio mockups' motion.js
// and walk.js. Loaded once by BaseLayout and re-run on every astro:page-load (View Transitions).
//
// Rules: motion follows the scroll and never takes it over; transforms and opacity only; the
// cross never moves; reduced motion (or ?still) shows everything at rest. `html.motion` is set by
// the inline script in BaseLayout's <head> before first paint, and this file does nothing that
// matters without it except mark the reveals as landed.
//
// What runs where:
//   - Reveals and the mark's build: pure CSS on browsers with scroll-driven animations
//     (src/styles/motion.css); elsewhere an IntersectionObserver adds `.in` here.
//   - Wave drift and the baptism ring: CSS view timelines where supported; elsewhere a passive,
//     rAF-throttled scroll listener sets --drift / --turn here.
//   - The background path needs layout, so it is its own script (src/scripts/brick-trail.ts), fetched
//     here when the page is idle. The Walk in with us plan it used to light up was removed on
//     2026-10-24; the walk is a plain list now (WalkSection.astro).

import { initFlow } from './flow';

const SCROLL_DRIVEN =
  typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()') === true;

let cleanup: (() => void) | null = null;

function initMotion() {
  cleanup?.();
  const disposers: (() => void)[] = [];
  const html = document.documentElement;
  const still = !html.classList.contains('motion');

  // ---- 1. Reveals: stones, icons and the mark land once as they scroll in ------------------
  const revealEls = [
    ...document.querySelectorAll<HTMLElement | SVGElement>('.reveal, .mark-build'),
  ];
  if (still || SCROLL_DRIVEN || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    let firstLook = true;
    const io = new IntersectionObserver(
      (entries) => {
        // As in flow.ts: what is already on the first screen lands at once, its bottom strip included.
        for (const e of entries) {
          if (e.isIntersecting || (firstLook && e.boundingClientRect.top < innerHeight)) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }
        firstLook = false;
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    revealEls.forEach((el) => io.observe(el));
    disposers.push(() => io.disconnect());
  }

  // ---- 2. The faint brick path behind an inner page (src/scripts/brick-trail.ts). Decoration, so it
  // is fetched once the page is idle, only by a page that asks for it (data-bgpath-page), and not on
  // a phone, where there is no room beside the words.
  const main = document.getElementById('main');
  if (
    main &&
    matchMedia('(min-width: 48rem)').matches &&
    document.querySelector('[data-bgpath-page]')
  ) {
    main.setAttribute('data-bgpath', '');
    let gone = false;
    let away = () => {};
    const load = () =>
      void import('./brick-trail').then(({ brickTrail }) => {
        if (!gone) away = brickTrail(main, still);
      });
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2000 });
    else setTimeout(load, 300);
    disposers.push(() => {
      gone = true;
      away();
    });
  }

  // ---- 3. Scroll-linked drift (fallback only): waves drift, baptism ring turns ---------------
  const drifters = SCROLL_DRIVEN ? [] : [...document.querySelectorAll<SVGElement>('.mark-build')];
  const baptisms = SCROLL_DRIVEN
    ? []
    : [...document.querySelectorAll<SVGElement>('.baptism-motion')];
  // -1 when the drawing is a screen above centre, 1 when a screen below.
  const where = (el: Element) => {
    const r = el.getBoundingClientRect();
    return Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
  };
  function onScroll() {
    if (still) return;
    for (const svg of drifters) svg.style.setProperty('--drift', where(svg).toFixed(3));
    for (const svg of baptisms) svg.style.setProperty('--turn', where(svg).toFixed(3));
  }
  let ticking = false;
  const scrollHandler = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  };
  if (drifters.length || baptisms.length) {
    addEventListener('scroll', scrollHandler, { passive: true });
    addEventListener('resize', scrollHandler);
    disposers.push(() => {
      removeEventListener('scroll', scrollHandler);
      removeEventListener('resize', scrollHandler);
    });
  }
  onScroll();

  cleanup = () => {
    disposers.forEach((d) => d());
    cleanup = null;
  };
}

// Printing (audit 2026-10-25, DEV-H1): print never scrolls, so units below the first screen would
// stay on their hidden first frame. Drop html.motion for the print (every hidden state is scoped
// to it) and put it back afterwards, unless the visitor's settings changed meanwhile.
// src/styles/print.css is the CSS half, for previews that skip these events.
let printedWithMotion = false;
addEventListener('beforeprint', () => {
  const html = document.documentElement;
  printedWithMotion = html.classList.contains('motion');
  html.classList.remove('motion');
});
addEventListener('afterprint', () => {
  if (printedWithMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('motion');
  }
  printedWithMotion = false;
});

document.addEventListener('astro:page-load', initMotion);
// The flow layer (src/scripts/flow.ts): headings, fade-ups, photos, the footer verse.
document.addEventListener('astro:page-load', initFlow);
