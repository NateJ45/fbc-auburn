// Safe to edit by hand
// FBC Auburn: two word reveals for the words that matter most (2026-12-13; docs/agent/animation.md,
// "Verse and gospel reveals"). Adapted from two Details Vault resources without their GSAP,
// SplitText and ScrollTrigger (no new dependencies; rule 5, native scrolling):
//
//   verse  (Vault text-reveal-02, "Fade In Text Reveal", scrub mode): a Bible verse's words ink
//          in one after another, from a faint 0.15, tied to the scroll as the verse comes up the
//          screen. A CSS view timeline per verse; one IntersectionObserver plays it on a timer in
//          browsers without scroll timelines.
//   gospel (Vault text-reveal-01, "Slide Up Text Reveal", threshold mode): a gospel line's words
//          rise out of their own masks (110% to 0, 1s expo-out, 30ms apart) once its top is 72%
//          down the screen, once.
//
// Where: elements marked data-text-reveal="verse" or "gospel" in markup (ScriptureBlock, the
// Prayer note's verse, QuoteBlock when its attribution is a Bible reference or its words are a
// long passage, the gospel reading column), plus, in a text section, a quoted paragraph ending in
// a reference (a verse) and the long paragraph right after it (its gospel). Found here, so an
// editor's typed verse moves without anyone tagging it.
//
// Safety, the flow layer's rules (src/scripts/flow.ts):
//   - nothing runs without html.motion (reduced motion, ?still, print), so the words are still
//     and complete; with no JavaScript the HTML is untouched, so it is all there;
//   - live preview never splits (click-to-edit reads the text nodes, and stega strings must never
//     be cut or measured);
//   - words become spans in place, the spaces stay as text, so the paragraph is one run of text
//     for a screen reader and wraps exactly as before; a gospel line whose height changes on the
//     split is put back and left still;
//   - every hidden starting state is the first frame of a paused or scroll-driven CSS animation
//     (src/styles/flow.css), so a test that turns animations off sees the finished words;
//   - anything holding a link or a button is left alone (a word's mask must never clip focus).

import { splitWords } from '../lib/flow-split';
import { GOSPEL_MIN_CHARS, inkRange, looksLikeVerse, riseStagger } from '../lib/text-reveal';

type Kind = 'verse' | 'gospel';
const RISE_MS = 1000;

/** Marks the verse and gospel paragraphs a text section holds (no markup can tag those). */
function findUntagged(main: HTMLElement) {
  for (const p of main.querySelectorAll<HTMLElement>('.text-columns__body p, .prose p')) {
    if (p.dataset.textReveal || !looksLikeVerse(p.textContent)) continue;
    p.dataset.textReveal = 'verse';
    const next = p.nextElementSibling as HTMLElement | null;
    if (
      next?.tagName === 'P' &&
      !next.dataset.textReveal &&
      (next.textContent ?? '').trim().length >= GOSPEL_MIN_CHARS
    )
      next.dataset.textReveal = 'gospel';
  }
}

/** Cuts every text node under el into word spans; elements (quote marks, an em) stay whole. */
function splitInPlace(el: HTMLElement): HTMLElement[] {
  const words: HTMLElement[] = [];
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        const pieces = splitWords(child.textContent ?? '');
        if (!pieces.some((p) => !p.space)) continue;
        const out: Node[] = pieces.map((p) => {
          if (p.space) return document.createTextNode(p.text);
          const w = document.createElement('span');
          w.className = 'tr-w';
          w.textContent = p.text;
          words.push(w);
          return w;
        });
        (child as ChildNode).replaceWith(...out);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if ((child as Element).getAttribute('aria-hidden') === 'true') continue;
        walk(child);
      }
    }
  };
  walk(el);
  return words;
}

/** Runs the reveals on the page; returns the teardown (flow.ts calls both). */
export function initTextReveal(main: HTMLElement, preview: boolean): () => void {
  if (preview) return () => {};
  findUntagged(main);
  const found = [...main.querySelectorAll<HTMLElement>('[data-text-reveal]')].filter(
    (el) =>
      !el.closest('[data-flow="off"]') &&
      !el.querySelector('a, button, input, select, textarea, [tabindex]') &&
      el.getClientRects().length > 0,
  );
  if (!found.length) return () => {};

  const restores: (() => void)[] = [];
  const timers: number[] = [];
  let io: IntersectionObserver | null = null;
  let ioVerse: IntersectionObserver | null = null;
  let cancelled = false;
  const teardown = () => {
    cancelled = true;
    io?.disconnect();
    ioVerse?.disconnect();
    timers.forEach((t) => window.clearTimeout(t));
    restores.forEach((r) => r());
  };
  // Split on the real fonts, so the height check below compares like with like; never wait more
  // than 600ms (a slow phone must not hold the page).
  Promise.race([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((r) => window.setTimeout(r, 600)),
  ]).then(() => {
    if (!cancelled) run();
  });
  return teardown;

  function run() {
    const scrollTimelines = CSS.supports?.('animation-timeline: view()') ?? false;
    // A line already on screen when the page arrives is left as it is (the flow layer's
    // first-screen rule: the page's main words never look missing on arrival).
    const onScreen = (el: HTMLElement) => el.getBoundingClientRect().top < innerHeight;

    // Reads first (the first-screen test), then every write, so the page lays out once.
    const plan = found
      .filter((el) => !el.dataset.trOn && !onScreen(el))
      .map((el) => ({ el, kind: el.dataset.textReveal as Kind, before: 0 }));
    for (const p of plan) p.before = p.el.getBoundingClientRect().height;

    const gospel: HTMLElement[] = [];
    const timedVerses: HTMLElement[] = [];
    const split: { el: HTMLElement; kind: Kind; before: number; original: Node[] }[] = [];
    for (const p of plan) {
      if (p.kind !== 'verse' && p.kind !== 'gospel') continue;
      const original = [...p.el.childNodes].map((n) => n.cloneNode(true));
      const words = splitInPlace(p.el);
      if (!words.length) continue;
      p.el.dataset.trOn = p.kind;
      split.push({ ...p, original });
      if (p.kind === 'verse') {
        p.el.classList.add('tr-verse');
        words.forEach((w, i) => {
          const { start, end } = inkRange(i, words.length);
          w.style.setProperty('--tr-a', `${start}%`);
          w.style.setProperty('--tr-b', `${end}%`);
          w.style.setProperty('--tr-d', `${i * 30}ms`);
        });
        if (!scrollTimelines) timedVerses.push(p.el);
      } else {
        // Each word gets its own mask, the Vault's word mode.
        const stagger = riseStagger(words.length);
        words.forEach((w, i) => {
          const inner = document.createElement('span');
          inner.className = 'tr-w__in';
          inner.style.setProperty('--tr-d', `${Math.round(i * stagger)}ms`);
          inner.append(...w.childNodes);
          w.append(inner);
        });
        p.el.classList.add('tr-gospel');
        gospel.push(p.el);
      }
    }
    // The split must not move anything: a line that came out a different height goes back.
    const moved = split.filter((s) => Math.abs(s.el.getBoundingClientRect().height - s.before) > 1);
    for (const s of split) {
      const restore = () => {
        s.el.replaceChildren(...s.original);
        s.el.classList.remove('tr-verse', 'tr-gospel', 'tr-go');
        delete s.el.dataset.trOn;
      };
      if (moved.includes(s)) restore();
      else restores.push(restore);
    }

    const play = (el: HTMLElement) => {
      if (!el.dataset.trOn) return;
      el.classList.add('tr-go');
      if (el.classList.contains('tr-gospel')) {
        const last = el.querySelectorAll('.tr-w__in').length;
        const t = window.setTimeout(
          () => el.classList.add('tr-done'),
          RISE_MS + riseStagger(last) * last + 100,
        );
        timers.push(t);
      }
    };
    // Gospel lines: "top 72%", once. Timed verses (no scroll timelines): "top 85%", once.
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io!.unobserve(e.target);
          play(e.target as HTMLElement);
        }
      },
      { rootMargin: '0px 0px -28% 0px' },
    );
    for (const el of gospel) if (el.dataset.trOn) io.observe(el);
    ioVerse = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          ioVerse!.unobserve(e.target);
          play(e.target as HTMLElement);
        }
      },
      { rootMargin: '0px 0px -15% 0px' },
    );
    for (const el of timedVerses) if (el.dataset.trOn) ioVerse.observe(el);
  }
}
