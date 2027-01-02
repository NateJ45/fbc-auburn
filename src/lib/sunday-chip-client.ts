// Safe to edit by hand
// The browser half of the "This Sunday" chip (2026-12-13). The words are decided in
// sunday-chip-words.ts (unit tests: sunday-chip.test.ts); this file reads the targets the page carries
// ([data-sunday-chip] with data-targets, built from Church facts), asks the church's clock, and
// writes the sentence back into the page. Once a minute, on load and after every View
// Transitions navigation. No aria-live: the text is plain, read when a visitor reaches it, and
// a minute's drift is not worth interrupting anyone for.
//
// Without JavaScript, in automated browsers (so screenshots and the first-screen checks do not
// move with the real clock; a spec that wants the live words says so with ?chip-clock in
// tests/sunday-chip.spec.ts) and wherever Intl cannot tell the church's time, the built line
// stays, which is always true.

import { chipText, type ChipTarget } from './sunday-chip-words';

function update(): void {
  for (const el of document.querySelectorAll<HTMLElement>('[data-sunday-chip]')) {
    const text = el.querySelector<HTMLElement>('[data-sunday-chip-text]');
    if (!text) continue;
    let targets: ChipTarget[] = [];
    try {
      targets = JSON.parse(el.dataset.targets ?? '[]');
    } catch {
      continue;
    }
    // The Live now banner (live-client.ts) knows when YouTube says the channel is on air; follow it
    // when this church streams, so the chip and the banner never disagree.
    const streams = el.querySelector('[data-sunday-chip-live]') !== null;
    const override = streams ? window.__churchLive?.live : undefined;
    let chip = null;
    try {
      chip = chipText(targets, new Date(), override);
    } catch {
      // No Intl time zone support: keep the built line.
    }
    if (!chip) {
      el.dataset.state = 'built';
      continue;
    }
    if (text.textContent !== chip.text) text.textContent = chip.text;
    el.dataset.state = chip.state;
    for (const a of el.querySelectorAll<HTMLElement>('[data-sunday-chip-live]')) {
      a.hidden = chip.state !== 'on-now';
    }
  }
}

let started = false;

export function startSundayChip(): void {
  if (started) return;
  started = true;
  if (navigator.webdriver && !location.search.includes('chip-clock')) return;
  update();
  document.addEventListener('astro:page-load', update);
  document.addEventListener('church:live', update);
  setInterval(update, 60_000);
}
