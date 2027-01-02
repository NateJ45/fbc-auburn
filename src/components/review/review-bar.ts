// Foundation, edit with care
// What the bar at the foot of a page does (its markup is ReviewBar.astro). This file brings the
// questions and the saved answers with it, so it is fetched only in a tab that opened the page from
// /review/. The check is in ClientNotes.astro; a visitor's page never asks for any of this.
import { REVIEW_PATH } from '@/lib/review';
import { load, save, trip } from './review-store';

export function mountBar() {
  const bar = document.querySelector<HTMLElement>('[data-review-bar]');
  const back = trip.get('back');
  document.documentElement.toggleAttribute('data-reviewing', Boolean(bar && back));
  if (!bar || !back || bar.dataset.ready !== undefined) return;
  bar.dataset.ready = '';
  bar.hidden = false;
  const path = bar.dataset.reviewBar ?? '';
  const find = <T extends HTMLElement>(sel: string) => bar.querySelector<T>(sel);
  for (const a of bar.querySelectorAll<HTMLAnchorElement>('[data-rvb-back]')) {
    a.href = REVIEW_PATH + back;
  }
  if (!path) return;
  // He may have wandered here from another page, so this is now the page the list returns to.
  trip.set('page', path);

  const box = find('[data-rvb-box]');
  const area = find<HTMLTextAreaElement>('textarea');
  const change = find('[data-rvb-change]');
  const words = find('[data-rvb-back-words]');
  const open = (yes: boolean) => {
    if (box) box.hidden = !yes;
    change?.setAttribute('aria-expanded', String(yes));
    bar.toggleAttribute('data-writing', yes);
    if (words && yes) words.textContent = 'Keep this and go back';
  };
  const answer = load().pages[path];
  const said = find('[data-rvb-said]');
  if (said && answer?.good) {
    said.textContent = ': you said it looks good';
    said.parentElement?.setAttribute('data-say', '');
  }
  if (area && answer?.change) {
    area.value = answer.change;
    open(true);
  }

  change?.addEventListener('click', () => {
    open(true);
    area?.focus();
  });
  area?.addEventListener('input', () => {
    const state = load();
    state.pages[path] = { change: area.value };
    save(state);
  });
  find('[data-rvb-good]')?.addEventListener('click', () => {
    const state = load();
    state.pages[path] = { good: true };
    save(state);
  });
}
