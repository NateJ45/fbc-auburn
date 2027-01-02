// A press while one page turns into the next.
//
// During the fade the browser draws both pages as pictures on top of everything, and the pictures
// took every press: for about three quarters of a second after each change of page, a tap on the
// menu or on a button did nothing (measured on the live site, 2027-01-02). Now a press ends the
// fade at once, and it counts for what is really under it. Two presses still do nothing:
//
//   - one on the same spot as the press that brought them here. That is the second half of a
//     double-click, quick or slow, and it must not open something on the new page.
//   - one on the page itself before the new page has begun to show. It was meant for the old page.
//     The header and the footer are the same on both pages, so a press there always counts.
//
// What is under the press gets a real click with the same keys held, so links, buttons and
// Ctrl+click behave as they always do. With reduced motion, or in a browser without view
// transitions, there is no fade and nothing here runs.

/** How long after the swap the old page is still what people see (`--vt-wait` in flow.css). */
export const NOT_YET_MS = 200;
/** Two presses this close together are on the same spot: a finger or a mouse is never quite still. */
export const SAME_SPOT_PX = 12;

export type Spot = { x: number; y: number };

export const sameSpot = (a: Spot | null, b: Spot): boolean =>
  !!a && Math.hypot(a.x - b.x, a.y - b.y) <= SAME_SPOT_PX;

/** Whether a press during the change is a press on the new page. */
export function counts(press: {
  /** The browser's own count: 2 is the second half of a double-click. */
  clicks: number;
  /** On the spot of the press that started this change. */
  again: boolean;
  /** On the header or the footer, which both pages share. */
  inFrame: boolean;
  /** Milliseconds since the new page was put in place. */
  since: number;
}): boolean {
  if (press.clicks > 1 || press.again) return false;
  return press.inFrame || press.since >= NOT_YET_MS;
}

const PRESSABLE = 'a[href], button, summary, label, input, select, textarea, [role="button"]';

export function initPressThrough(): void {
  let change: ViewTransition | undefined;
  /** When the new page was put in place. Infinity while it is not there yet. */
  let swappedAt = Infinity;
  /** Where the last press landed, on a page or on the pictures: the one that started this change. */
  let last: Spot | null = null;
  /** The press that ended a change, until it becomes a click. */
  let held: { again: boolean; since: number } | null = null;

  document.addEventListener('astro:before-swap', (event) => {
    const now = (event as Event & { viewTransition?: ViewTransition }).viewTransition;
    if (!now) return;
    change = now;
    swappedAt = Infinity;
    const done = () => {
      if (change === now) change = undefined;
    };
    now.finished.then(done, done);
    // Ending a change early is not a fault, so its "was skipped" stays out of the console.
    now.ready.catch(() => {});
  });
  document.addEventListener('astro:after-swap', () => {
    swappedAt = performance.now();
  });

  addEventListener(
    'pointerdown',
    (event) => {
      held = null;
      const spot = { x: event.clientX, y: event.clientY };
      // Every press is remembered: one made on the pictures can start the next change.
      const again = sameSpot(last, spot);
      last = spot;
      // The pictures belong to the root element, so a press that lands on them lands on <html>.
      if (change && event.target === document.documentElement) {
        held = { again, since: performance.now() - swappedAt };
        change.skipTransition();
      }
    },
    true,
  );

  addEventListener(
    'click',
    (event) => {
      // Only the click of that press: a key or a script also makes clicks, with a count of 0.
      if (!held || !event.isTrusted || event.detail === 0) return;
      const press = held;
      held = null;
      // A mouse click lands on <html>, where the press began. A tap already lands on what is under it.
      const lost = event.target === document.documentElement;
      const under = lost
        ? document.elementFromPoint(event.clientX, event.clientY)
        : (event.target as Element);
      const el = under?.closest<HTMLElement>(PRESSABLE);
      if (!el) return;
      if (!counts({ clicks: event.detail, inFrame: !el.closest('main'), ...press })) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (!lost) return;
      if (el.matches('input, select, textarea')) el.focus();
      const { clientX, clientY, button, ctrlKey, metaKey, shiftKey, altKey } = event;
      el.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          composed: true,
          view: window,
          detail: 1,
          clientX,
          clientY,
          button,
          ctrlKey,
          metaKey,
          shiftKey,
          altKey,
        }),
      );
    },
    true,
  );
}
