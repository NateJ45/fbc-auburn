// Safe to edit by hand
// The faint brick path behind the inner pages (BoardPageHead, the steps rail and the walk ask for it
// with data-bgpath-page). Until 2027-01-02 it was the mark's three stepping stones, one every 104px,
// which read as petals blowing down the page. Now it is a garden path: courses of brick laid across
// the way it goes, in running bond, two and a half bricks wide, and it is led ROUND the words.
//
// How it finds its way: the page is read once into a grid of "taken" squares (words, pictures, cards,
// dark panels). The path then takes the cheapest way down that grid, a little at a time, preferring
// free squares, a gentle curve and the long S it has always had. Where there is no free way through
// it simply passes under, and comes out on the other side. A glimpse shorter than nine courses is
// left out (a patch of brick is not a path), and each stretch starts and ends ragged, like a path
// still being laid. A phone has no room beside its words, so it gets none.
//
// Nothing here follows the pointer or runs by itself. Each stretch fades in just ahead of the
// reader; reduced motion, ?still and print have it finished or not at all (motion.css, print.css).
// Loaded by motion.ts when the page is idle, and only on a page that asks for it.

const NS = 'http://www.w3.org/2000/svg';
/** The grid the page is read into, in CSS pixels. */
const CELL = 8;
/** One step of the way down, in CSS pixels. */
const STEP = 16;
/** Words and controls, and whatever else is an object on the page. */
const TAKEN =
  'h1, h2, h3, h4, p, li, a, button, label, input, textarea, select, blockquote, figcaption, ' +
  'img, video, iframe, canvas, table, form, details, hr, dl, [data-object], ' +
  '.surface-feature, .surface-brick, .itp__grid';
/** Courses in the shortest stretch worth drawing. */
const SHORTEST = 9;
/** The narrowest page with room for a path, in CSS pixels (48rem; motion.ts asks the same). */
const ROOM = 768;
/** A brick's length (across the path), a course's depth (along it), the joint, and the width. */
const brick = 36;
const course = 15;
const joint = 4;
const half = (2.5 * (brick + joint) - joint) / 2;

/** Lays the path and keeps it ahead of the reader. Returns a function that takes it all away. */
export function brickTrail(main: HTMLElement, still: boolean): () => void {
  let stretches: { el: SVGPathElement; y: number }[] = [];
  let next = 0;

  function reveal() {
    const edge = innerHeight * 0.92 - main.getBoundingClientRect().top;
    while (next < stretches.length && (still || stretches[next].y < edge))
      stretches[next++].el.classList.add('in');
  }

  function lay() {
    const W = main.offsetWidth;
    const H = main.offsetHeight;
    if (!W || !H) return;
    if (W < ROOM) {
      main.querySelector(':scope > svg.bgpath')?.remove();
      stretches = [];
      return;
    }

    // 1. Read the page. Every read comes before any write.
    const box = main.getBoundingClientRect();
    const cols = Math.ceil(W / CELL);
    const rows = Math.ceil(H / CELL);
    const taken = new Uint8Array(cols * rows); // is this spot spoken for?
    const tight = new Uint8Array(cols * rows); // would a path centred here touch something?
    const mark = (grid: Uint8Array, l: number, t: number, r: number, b: number) => {
      const x0 = Math.max(0, Math.floor(l / CELL));
      const x1 = Math.min(cols, Math.ceil(r / CELL));
      for (let y = Math.max(0, Math.floor(t / CELL)); y < Math.min(rows, Math.ceil(b / CELL)); y++)
        grid.fill(1, y * cols + x0, y * cols + Math.max(x0, x1));
    };
    for (const el of main.querySelectorAll(TAKEN)) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const [l, t] = [r.left - box.left, r.top - box.top];
      mark(taken, l - 12, t - 12, l + r.width + 12, t + r.height + 12);
      mark(tight, l - 20 - half, t - 20, l + r.width + 20 + half, t + r.height + 20);
    }
    // The page head, and a section with a path or a scene of its own, are left alone.
    for (const el of main.querySelectorAll('[data-no-bgpath], .arch-hero, section:first-child')) {
      const r = el.getBoundingClientRect();
      mark(taken, 0, r.top - box.top - 24, W, r.bottom - box.top + 24);
      mark(tight, 0, r.top - box.top - 24, W, r.bottom - box.top + 24);
    }

    // 2. The way down: at each step, from every column, the cheapest way to have got there.
    const across = Math.ceil(W / STEP);
    const down = Math.floor(H / STEP);
    const turns = Math.max(2, Math.round(H / 1100));
    const swing = Math.min(W * 0.42, 560);
    const cameFrom = new Int8Array(across * down);
    let cost = new Float32Array(across);
    for (let y = 0; y < down; y++) {
      const wish = W / 2 + Math.sin((y / down) * Math.PI * turns) * swing;
      const here = new Float32Array(across);
      for (let x = 0; x < across; x++) {
        const px = (x + 0.5) * STEP;
        const cell = Math.floor(((y + 0.5) * STEP) / CELL) * cols + Math.floor(px / CELL);
        let best = Infinity;
        for (let d = -3; d <= 3; d++) {
          const before = cost[x + d];
          if (before === undefined) continue;
          const c = before + d * d * 0.05;
          if (c < best) {
            best = c;
            cameFrom[y * across + x] = d;
          }
        }
        const edge = px < half + 6 || px > W - half - 6;
        here[x] = best + (tight[cell] || edge ? 1 : 0) + Math.abs(px - wish) * 0.0006;
      }
      cost = here;
    }
    let x = cost.indexOf(Math.min(...cost));
    const way = new Array<number>(down);
    for (let y = down - 1; y >= 0; y--) {
      way[y] = (x + 0.5) * STEP;
      x += cameFrom[y * across + x];
    }
    // Round the corners off.
    for (let pass = 0; pass < 2; pass++) {
      const from = way.slice();
      for (let y = 0; y < down; y++) {
        let sum = 0;
        let n = 0;
        for (let k = Math.max(0, y - 5); k <= Math.min(down - 1, y + 5); k++, n++) sum += from[k];
        way[y] = sum / n;
      }
    }

    // 3. Lay the courses along it, and keep the ones that touch nothing.
    const free = (px: number, py: number) => {
      const cx = Math.floor(px / CELL);
      const cy = Math.floor(py / CELL);
      return cx >= 0 && cx < cols && cy >= 0 && cy < rows && !taken[cy * cols + cx];
    };
    type Course = { x: number; y: number; ux: number; uy: number; k: number };
    const runs: Course[][] = [[]];
    let left = 0;
    let k = 0;
    for (let y = 1; y < down; y++) {
      const dx = way[y] - way[y - 1];
      const len = Math.hypot(dx, STEP);
      for (; left < len; left += course + joint, k++) {
        const c = {
          x: way[y - 1] + (dx * left) / len,
          y: (y - 1) * STEP + (STEP * left) / len,
          ux: dx / len,
          uy: STEP / len,
          k,
        };
        const clear = [-1, -0.5, 0, 0.5, 1].every((s) =>
          free(c.x - c.uy * half * s, c.y + c.ux * half * s),
        );
        if (clear) runs[runs.length - 1].push(c);
        else if (runs[runs.length - 1].length) runs.push([]);
      }
      left -= len;
    }
    let seed = 7;
    const wobble = (by: number) => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647 - 0.5) * by;
    };
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'bgpath');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    stretches = [];
    next = 0;
    for (const run of runs) {
      if (run.length < SHORTEST) continue;
      for (let i = 0; i < run.length; i += 4) {
        let d = '';
        for (let j = i; j < Math.min(i + 4, run.length); j++) {
          const c = run[j];
          const end = Math.min(j, run.length - 1 - j); // how near the stretch's own ends
          // Running bond: the half brick changes sides from one course to the next.
          const first = c.k % 2 ? -half - (brick + joint) / 2 : -half;
          for (let at = first; at < half - 1; at += brick + joint) {
            const a = Math.max(at, -half);
            const b = Math.min(at + brick, half);
            if (b - a < 6) continue;
            // The first and last two courses are still missing a brick or two.
            if (end < 2 && Math.abs((a + b) / 2) > half * (end ? 0.62 : 0.3)) continue;
            const turn = wobble(0.05);
            const corners = [
              [a, 0],
              [b, 0],
              [b, course],
              [a, course],
            ].map(([s, t], n) => {
              const sx = s + wobble(1.6);
              const ty = t + wobble(1.6) + (s - (a + b) / 2) * turn;
              const px = c.x - c.uy * sx + c.ux * ty;
              const py = c.y + c.ux * sx + c.uy * ty;
              return `${n ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`;
            });
            d += corners.join('') + 'z';
          }
        }
        if (!d) continue;
        const el = document.createElementNS(NS, 'path');
        el.setAttribute('d', d);
        el.setAttribute('class', 'bgstone');
        svg.appendChild(el);
        stretches.push({ el, y: run[i].y });
      }
    }
    main.querySelector(':scope > svg.bgpath')?.remove();
    main.prepend(svg);
    reveal();
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      reveal();
    });
  };
  // Late content (a lazy picture, the week's events, fonts) moves the words after the first lay, so
  // the path is laid again whenever the page's size has changed and settled.
  let timer = 0;
  let size = '';
  const ro = new ResizeObserver(() => {
    const now = `${main.offsetWidth}x${main.offsetHeight}`;
    if (now === size) return;
    clearTimeout(timer);
    timer = window.setTimeout(
      () => {
        size = now;
        lay();
      },
      size ? 150 : 0,
    );
  });
  ro.observe(main);
  addEventListener('scroll', onScroll, { passive: true });
  return () => {
    ro.disconnect();
    clearTimeout(timer);
    removeEventListener('scroll', onScroll);
  };
}
