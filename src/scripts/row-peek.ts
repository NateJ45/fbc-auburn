// Foundation, edit with care.
// Row peek: on a desktop with a mouse, a ruled list row that carries a photo shows that photo in a
// small card that floats beside the pointer and eases after it while the row is hovered.
// Motion reference: Studio375's awards list (Details, https://www.details.so/inspo/375-6cde99),
// where a fixed preview card follows the pointer with an eased chase (GSAP quickTo there; a plain
// requestAnimationFrame lerp here, no dependency). Only the motion is borrowed.
//
// Rows opt in with data-peek="<image url>" (NotesLedgerBlock's earlier notes, SermonShelfBlock's
// list). data-peek-subtle makes the card smaller and quieter, for rows that open a modal, so it
// does not compete with the pointer label those get.
//
// The rules (docs/agent/animation.md, "Row peek"):
// - Fine pointer with hover only, and only under html.motion (so never with reduced motion, ?still,
//   print or no JS). Touch and coarse pointers never see it.
// - The system cursor is never hidden or replaced; the card sits beside it, not under it.
// - The card is decorative: aria-hidden, alt="", pointer-events none, position fixed outside
//   <main>, so it shifts no layout and adds nothing to the reading order. Its image loads only
//   when a row is first hovered.
// - It hides on scroll, on press and on page change, so it never rides into a page transition.
// - transform and opacity only.

const FINE = '(hover: hover) and (pointer: fine)';
// How far the card trails the pointer each frame (0..1): the eased chase.
const EASE = 0.16;
// Gap between the pointer and the card's near edge, in px.
const GAP = 28;

export function initRowPeek(main: HTMLElement, preview: boolean): () => void {
  if (preview || !window.matchMedia(FINE).matches) return () => {};
  const rows = [...main.querySelectorAll<HTMLElement>('[data-peek]')].filter((r) => r.dataset.peek);
  if (!rows.length) return () => {};

  const card = document.createElement('div');
  card.className = 'row-peek';
  card.setAttribute('aria-hidden', 'true');
  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  img.loading = 'lazy';
  card.appendChild(img);
  document.body.appendChild(card);

  let tx = 0;
  let ty = 0;
  let x = 0;
  let y = 0;
  let raf = 0;
  let active: HTMLElement | null = null;

  const place = () => {
    // Keep the whole card on screen: flip it to the pointer's left near the right edge.
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const left = tx + GAP + w > window.innerWidth - 8 ? tx - GAP - w : tx + GAP;
    const top = Math.min(Math.max(ty - h / 2, 8), window.innerHeight - h - 8);
    return { left, top };
  };
  const tick = () => {
    const { left, top } = place();
    x += (left - x) * EASE;
    y += (top - y) * EASE;
    card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = Math.abs(left - x) + Math.abs(top - y) > 0.3 && active ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const hide = () => {
    active = null;
    card.classList.remove('is-on');
  };

  const enter = (row: HTMLElement, e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    if (!card.classList.contains('is-on')) {
      // Appear where the pointer is, then chase from there.
      const { left, top } = place();
      x = left;
      y = top;
      card.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    active = row;
    const src = row.dataset.peek ?? '';
    if (img.getAttribute('src') !== src) img.src = src;
    card.classList.toggle('is-subtle', row.hasAttribute('data-peek-subtle'));
    card.classList.add('is-on');
    kick();
  };
  const move = (e: PointerEvent) => {
    if (!active || e.pointerType !== 'mouse') return;
    tx = e.clientX;
    ty = e.clientY;
    kick();
  };

  const offs: (() => void)[] = [];
  for (const row of rows) {
    const onEnter = (e: PointerEvent) => enter(row, e);
    const onLeave = () => {
      if (active === row) hide();
    };
    row.addEventListener('pointerenter', onEnter);
    row.addEventListener('pointermove', move);
    row.addEventListener('pointerleave', onLeave);
    row.addEventListener('pointerdown', hide);
    offs.push(() => {
      row.removeEventListener('pointerenter', onEnter);
      row.removeEventListener('pointermove', move);
      row.removeEventListener('pointerleave', onLeave);
      row.removeEventListener('pointerdown', hide);
    });
  }
  window.addEventListener('scroll', hide, { passive: true });
  document.addEventListener('astro:before-preparation', hide);

  return () => {
    offs.forEach((o) => o());
    window.removeEventListener('scroll', hide);
    document.removeEventListener('astro:before-preparation', hide);
    cancelAnimationFrame(raf);
    card.remove();
  };
}
