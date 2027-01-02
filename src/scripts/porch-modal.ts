// Safe to edit by hand
// =============================================================================
// The porch modals' runtime (2026-12-13). Loaded by src/components/porch/PorchModals.astro.
// =============================================================================
// PROGRESSIVE ENHANCEMENT. Every opener is a real link first: a sermon's page, an event's page, a
// photo file. With script on, a plain click on `a[data-porch-open="<template id>"]` opens a native
// <dialog> filled from that <template> instead (the template sits beside the link in the HTML, so
// it is inert until used, and a sermon's player only loads when the template is cloned). A
// modified click (new tab) is left to the browser.
//
// One shared dialog per page. While it is open:
//   - showModal() makes the page behind inert, and Tab is kept inside it (the trap below);
//   - Escape, the 44px close button or a click on the dimmed surround closes it;
//   - the page behind does not scroll, and does not jump sideways (scrollbar-gutter keeps the
//     scrollbar's room while the scrollbar is hidden);
//   - the address gains `?open=<kind>-<key>` through history.pushState, so the browser's Back button
//     closes it; closing any other way steps that entry back off the history;
//   - closing empties it (a playing sermon stops) and gives focus back to the link that opened it.
// Reduced motion: the CSS has no entrance or exit animation, and this script does not wait for one.
//
// THE SAME BACK BUTTON FOR A DIALOG THIS FILE DOES NOT OWN: the photo viewer
// (src/components/Lightbox.astro, a PORTABLE copy from the starter). It is watched, not changed: when
// it opens, the address gains ?open=photo; Back closes it with its own close button.
//
// THE PHOTO VIEWER'S STEP (Details: Tengile MalaMala's gallery): when the "3 of 8" counter changes,
// the new photo is revealed from the side it came from. On a desktop mouse, a click on the left or
// right half of the photo steps back or on, like Tengile's two invisible halves.
//
// THE CURSOR LABEL (Details: Studio Namma's cursor follower): over anything carrying
// `data-cursor-label`, a small round label ("Play", "View", "Open", "Read") trails beside the
// pointer, closing 30% of the distance each frame. Only for a fine pointer that can hover, and not
// under reduced motion. It never hides or replaces the system cursor, is aria-hidden (the link
// keeps its own name), takes no pointer events and never moves the layout. Keyboard focus is
// untouched.
// Logic: src/lib/porch-modal.ts. Styles: src/styles/porch-modal.css. Docs: docs/agent/modals.md.
// =============================================================================

import {
  CURSOR_OFFSET_PX,
  followStep,
  indexFromCounter,
  stepDirection,
  trapIndex,
} from '@/lib/porch-modal';

const CLOSE_MS = 260;
const FOCUSABLE =
  'a[href], button:not([disabled]):not([hidden]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, audio[controls], video[controls], [tabindex]:not([tabindex="-1"])';

const motionAllowed = () => matchMedia('(prefers-reduced-motion: no-preference)').matches;

interface PorchState {
  porchModal?: string;
  index?: number;
  [key: string]: unknown;
}
const stateNow = (): PorchState => (history.state ?? {}) as PorchState;

// ── Scroll lock without a sideways jump ─────────────────────────────────────

let locks = 0;
function lockScroll() {
  locks += 1;
  if (locks > 1) return;
  const root = document.documentElement;
  // A page that scrolls keeps its scrollbar's room while the scrollbar is hidden, so nothing behind
  // the modal shifts. Read from the height, not the scrollbar: the photo viewer has already hidden
  // the scrollbar by the time this runs.
  if (root.scrollHeight > root.clientHeight) root.classList.add('porch-gutter');
  root.classList.add('porch-locked');
}
function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks > 0) return;
  document.documentElement.classList.remove('porch-locked', 'porch-gutter');
}

// ── History: Back closes ────────────────────────────────────────────────────

/** True while this script itself is stepping back off a modal's history entry. */
let ownBack = false;
/**
 * Whether the current history entry is one a modal wrote. It lives on window because the guard in
 * src/layouts/BaseLayout.astro reads it (that inline script must run before the page router).
 */
declare global {
  interface Window {
    __porchOnEntry?: boolean;
  }
}

/**
 * The address while a modal is open: the page's own, with ?open=<kind>-<key>. A query, not a
 * #fragment: stepping back from a fragment to none makes the browser scroll to the top and drop
 * focus (Chromium, 2026-12-13), and a query step does neither.
 */
function openUrl(key: string): string {
  const q = new URLSearchParams(location.search);
  q.set('open', key);
  return `${location.pathname}?${q}${location.hash}`;
}

function pushModalEntry(hash: string) {
  const prev = stateNow();
  history.pushState({ ...prev, index: (prev.index ?? 0) + 1, porchModal: hash }, '', openUrl(hash));
  window.__porchOnEntry = true;
}

/** Closed by the page, not by Back: take the modal's entry off the history too. */
function popModalEntry(hash: string) {
  if (stateNow().porchModal !== hash) return;
  ownBack = true;
  history.back();
}

// ── The shared modal ────────────────────────────────────────────────────────

let dialog: HTMLDialogElement | null = null;
let body: HTMLElement | null = null;
let opener: HTMLElement | null = null;
let openHash = '';
let closing = false;

function closeIcon(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M6 6l12 12M18 6L6 18');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'round');
  svg.append(path);
  return svg;
}

function build(): HTMLDialogElement {
  const d = document.createElement('dialog');
  d.className = 'porch-modal';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'porch-modal__close';
  close.setAttribute('aria-label', 'Close');
  close.dataset.porchClose = '';
  close.append(closeIcon());
  const inner = document.createElement('div');
  inner.className = 'porch-modal__body';
  d.append(close, inner);
  document.body.append(d);
  body = inner;

  close.addEventListener('click', () => void shut());
  // The dimmed surround is the dialog itself; the panel is everything inside it.
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target === inner) void shut();
  });
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    void shut();
  });
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const items = [...d.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );
    const to = trapIndex(
      items.indexOf(document.activeElement as HTMLElement),
      items.length,
      e.shiftKey,
    );
    if (to >= 0) {
      e.preventDefault();
      items[to].focus();
    }
  });
  return d;
}

function open(link: HTMLElement) {
  const tpl = document.getElementById(link.dataset.porchOpen ?? '');
  if (!(tpl instanceof HTMLTemplateElement)) return false;
  if (!dialog || !dialog.isConnected) dialog = build();
  if (dialog.open || !body) return true;
  const d = dialog;
  const content = tpl.content.cloneNode(true) as DocumentFragment;
  const panel = content.firstElementChild as HTMLElement | null;
  d.dataset.kind = panel?.dataset.kind ?? '';
  body.replaceChildren(content);
  // A form in the panel (the contact panel, 2026-12-14) is wired by src/scripts/church-form.ts, which
  // runs on page load and so has not met this clone yet.
  document.dispatchEvent(new Event('porch:modal-ready'));
  // A recording's controls: fetched with the first one that is opened, not with the page.
  if (body.querySelector('sermon-listen')) void import('@/scripts/sermon-listen');
  const title = body.querySelector<HTMLElement>('[data-porch-title]');
  if (title?.id) d.setAttribute('aria-labelledby', title.id);
  else d.removeAttribute('aria-labelledby');
  opener = link;
  openHash = link.dataset.porchHash || d.dataset.kind || 'open';
  lockScroll();
  d.classList.remove('is-closing');
  hideLabel();
  d.showModal();
  d.querySelector<HTMLElement>('[data-porch-close]')?.focus();
  pushModalEntry(openHash);
  return true;
}

/** Close the shared modal. `fromBack`: the history entry is already gone (Back was pressed). */
async function shut(fromBack = false) {
  const d = dialog;
  if (!d?.open || closing) return;
  closing = true;
  if (motionAllowed()) {
    d.classList.add('is-closing');
    await new Promise((done) => setTimeout(done, CLOSE_MS));
  }
  // The browser hands focus back to the opener as the dialog closes and scrolls it into view;
  // the visitor should land exactly where they were.
  const at = { x: scrollX, y: scrollY };
  d.close();
  d.classList.remove('is-closing');
  body?.replaceChildren();
  unlockScroll();
  const back = opener;
  opener = null;
  closing = false;
  if (back?.isConnected) back.focus({ preventScroll: true });
  if (scrollX !== at.x || scrollY !== at.y)
    scrollTo({ left: at.x, top: at.y, behavior: 'instant' });
  if (!fromBack) popModalEntry(openHash);
}

/**
 * The opener the pointer went down on. A heading can reflow between the press and the release
 * (its copy-link icon appears on focus, src/components/HeadingLinks.astro), and the click then
 * lands on the row around the link, so the press decides.
 */
let pressed: HTMLElement | null = null;
document.addEventListener(
  'pointerdown',
  (e) => {
    pressed = (e.target as Element | null)?.closest?.<HTMLElement>('[data-porch-open]') ?? null;
  },
  true,
);

// In the capture phase, so the page router (Astro's <ClientRouter />, which also listens for link
// clicks) sees the click already taken and leaves it alone.
document.addEventListener(
  'click',
  (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = e.target as Element | null;
    let link = target?.closest?.('[data-porch-open]') ?? null;
    if (!link && pressed && target?.contains(pressed)) link = pressed;
    pressed = null;
    if (!(link instanceof HTMLAnchorElement || link instanceof HTMLButtonElement)) return;
    if (typeof HTMLDialogElement !== 'function') return;
    if (open(link)) e.preventDefault();
  },
  true,
);

// ── Dialogs this file watches but does not own ──────────────────────────────

/** The ?open= value a watched dialog writes while open. */
const watchedHash = (d: HTMLDialogElement) => (d.classList.contains('lightbox') ? 'photo' : '');
const isWatched = (d: HTMLDialogElement) => d !== dialog && watchedHash(d) !== '';
const watchedOpen = new Set<HTMLDialogElement>();

function closeWatched(d: HTMLDialogElement) {
  const btn = d.querySelector<HTMLButtonElement>('.lightbox__close');
  if (btn) btn.click();
  else d.close();
}

// ── The photo viewer: reveal from the side it came from, click halves ───────

let lastPhoto: number | null = null;

function onCounter(d: HTMLDialogElement) {
  if (!d.classList.contains('lightbox') || !d.open) return;
  const count = d.querySelector('.lightbox__count');
  const img = d.querySelector<HTMLImageElement>('.lightbox__img');
  const now = indexFromCounter(count?.textContent);
  const total = Number(/(?:of|\/)\s*(\d+)/.exec(count?.textContent ?? '')?.[1] ?? 0);
  if (now === null || !img) return;
  if (lastPhoto !== null && lastPhoto !== now && motionAllowed()) {
    const dir = stepDirection(lastPhoto, now, total);
    img.classList.remove('is-step-next', 'is-step-prev');
    void img.offsetWidth; // restart the reveal
    img.classList.add(dir === 1 ? 'is-step-next' : 'is-step-prev');
  }
  lastPhoto = now;
}

function photoHalf(d: Element, x: number): 'prev' | 'next' | null {
  const img = d.querySelector<HTMLImageElement>('.lightbox__img');
  const next = d.querySelector<HTMLButtonElement>('.lightbox__next');
  if (!img || !next || next.hidden) return null;
  const box = img.getBoundingClientRect();
  return x < box.left + box.width / 2 ? 'prev' : 'next';
}

document.addEventListener('click', (e) => {
  const img = (e.target as Element | null)?.closest?.('.lightbox__img');
  const d = img?.closest('dialog');
  if (!img || !d || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const half = photoHalf(d, e.clientX);
  if (!half) return;
  d.querySelector<HTMLButtonElement>(
    half === 'prev' ? '.lightbox__prev' : '.lightbox__next',
  )?.click();
});

const watcher = new MutationObserver((records) => {
  for (const r of records) {
    const t = r.target;
    if (r.type === 'attributes' && t instanceof HTMLDialogElement && isWatched(t)) {
      if (t.open && !watchedOpen.has(t)) {
        watchedOpen.add(t);
        hideLabel();
        lastPhoto = null;
        onCounter(t);
        lockScroll();
        pushModalEntry(watchedHash(t));
      } else if (!t.open && watchedOpen.has(t)) {
        watchedOpen.delete(t);
        lastPhoto = null;
        unlockScroll();
        popModalEntry(watchedHash(t));
      }
    } else if (r.type !== 'attributes') {
      const d = (t instanceof Element ? t : t.parentElement)?.closest('dialog.lightbox');
      if (
        d instanceof HTMLDialogElement &&
        (r.target as Node).parentElement?.closest('.lightbox__count')
      )
        onCounter(d);
    }
  }
});

function watch() {
  watcher.disconnect();
  watcher.observe(document.body, {
    attributes: true,
    attributeFilter: ['open'],
    subtree: true,
    childList: true,
    characterData: true,
  });
}

// ── Back closes whichever modal is open ─────────────────────────────────────

// THE PAGE ROUTER MUST NOT SEE THESE STEPS. Astro's router remembers the address it last moved to
// (without the modal's ?open=), so a Back off a modal entry looks to it like a step to a new
// page, and it would fetch and swap the whole page. So the guard in src/layouts/BaseLayout.astro,
// registered before the router, stops every popstate whose entry left or arrived at is a modal's
// and sends it here as porch:popstate.
addEventListener('porch:popstate', () => {
  const state = stateNow();
  if (ownBack) {
    ownBack = false;
    return;
  }
  if (dialog?.open && state.porchModal !== openHash) void shut(true);
  for (const d of watchedOpen) {
    if (state.porchModal !== watchedHash(d)) {
      // Its entry is already gone: close it without stepping back again.
      watchedOpen.delete(d);
      unlockScroll();
      lastPhoto = null;
      closeWatched(d);
    }
  }
});

// ── The cursor label ────────────────────────────────────────────────────────

let label: HTMLElement | null = null;
let labelText: HTMLElement | null = null;
let pos = { x: 0, y: 0 };
let target = { x: 0, y: 0 };
let frame = 0;
let shown = false;

const cursorAllowed = () =>
  matchMedia('(hover: hover) and (pointer: fine)').matches && motionAllowed();

function ensureLabel(): HTMLElement {
  if (label?.isConnected) return label;
  label = document.createElement('div');
  label.className = 'porch-cursor';
  label.setAttribute('aria-hidden', 'true');
  labelText = document.createElement('span');
  labelText.className = 'porch-cursor__text';
  label.append(labelText);
  document.body.append(label);
  return label;
}

function tick() {
  frame = 0;
  if (!label) return;
  pos = { x: followStep(pos.x, target.x), y: followStep(pos.y, target.y) };
  label.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
  if (pos.x !== target.x || pos.y !== target.y) frame = requestAnimationFrame(tick);
}

function hideLabel() {
  if (!shown || !label) return;
  shown = false;
  label.classList.remove('is-on');
}

function labelFor(el: Element, x: number): string {
  const d = el.closest('dialog.lightbox');
  if (d && el.closest('.lightbox__img')) {
    const half = photoHalf(d, x);
    return half === 'prev' ? 'Previous' : half === 'next' ? 'Next' : '';
  }
  // Inside an open dialog only the viewer's halves are labelled.
  if (el.closest('dialog[open]')) return '';
  // A photo that opens the viewer (the PORTABLE LightboxLink, which this file does not change).
  if (el.closest('a[data-lightbox]')) return 'View';
  return el.closest<HTMLElement>('[data-cursor-label]')?.dataset.cursorLabel ?? '';
}

document.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !cursorAllowed()) return hideLabel();
  const words = labelFor(e.target as Element, e.clientX);
  if (!words) return hideLabel();
  const el = ensureLabel();
  // A modal lives in the top layer, so the label moves into it to be seen above it.
  const host = document.querySelector('dialog[open]') ?? document.body;
  if (el.parentElement !== host) host.append(el);
  target = { x: e.clientX + CURSOR_OFFSET_PX, y: e.clientY + CURSOR_OFFSET_PX };
  if (!shown) {
    pos = { ...target };
    shown = true;
    el.classList.add('is-on');
  }
  if (labelText && labelText.textContent !== words) labelText.textContent = words;
  if (!frame) frame = requestAnimationFrame(tick);
});
document.addEventListener('pointerleave', hideLabel);
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') hideLabel();
});
addEventListener('blur', hideLabel);

// ── Page router ─────────────────────────────────────────────────────────────

/** A button opener (a person's card) does nothing without script, so it is hidden until now. */
function revealButtons() {
  if (typeof HTMLDialogElement !== 'function') return;
  for (const b of document.querySelectorAll<HTMLButtonElement>('button[data-porch-open][hidden]'))
    b.hidden = false;
}
document.addEventListener('astro:page-load', revealButtons);
revealButtons();

watch();
document.addEventListener('astro:after-swap', () => {
  dialog = null;
  body = null;
  label = null;
  shown = false;
  locks = 0;
  watchedOpen.clear();
  window.__porchOnEntry = false;
  document.documentElement.classList.remove('porch-locked', 'porch-gutter');
  watch();
});
document.addEventListener('astro:before-swap', () => {
  if (dialog?.open) dialog.close();
  hideLabel();
});
