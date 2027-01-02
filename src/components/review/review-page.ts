// Foundation, edit with care
// Moves the review page (ReviewPage.astro) from step to step and keeps every answer as it is given.
//
// The address carries the step, so the phone's Back button works. The site's page transitions would
// answer a Back press between two steps by fetching the page again, so this page's history entries
// carry no router state (the router leaves those alone), and the links that leave it are ordinary
// page loads (data-astro-reload).
import { REVIEW } from '@/data/review';
import {
  UNSURE,
  composeEmail,
  mailLink,
  nextStop,
  pageDone,
  photoMessage,
  progress,
  reviewRows,
  type DesignAnswer,
} from '@/lib/review';
import { load, save, trip } from './review-store';

const ROWS = reviewRows(REVIEW);
const STOPS = ['start', 'pages', ...REVIEW.questions.map((q) => `q-${q.id}`), 'photos', 'send'];

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const many = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function mountReview(root: HTMLElement) {
  history.replaceState(null, '', location.href);
  if (root.dataset.ready) return;
  root.dataset.ready = '';

  const gone = new AbortController();
  const on = { signal: gone.signal };
  document.addEventListener('astro:before-swap', () => gone.abort(), { once: true });

  const one = <T extends HTMLElement>(sel: string, from: ParentNode = root) =>
    from.querySelector<T>(sel);
  const all = <T extends HTMLElement>(sel: string, from: ParentNode = root) => [
    ...from.querySelectorAll<T>(sel),
  ];
  const text = (sel: string, words: string) => {
    for (const el of all(sel)) el.textContent = words;
  };

  let state = load();
  let laid = -1;
  let copied = false;

  const keep = () => {
    const note = one('[data-rv-nokeep]');
    if (note) note.hidden = save(state);
  };

  // ---- What the page shows for the answers so far ----------------------------------------------
  const paint = () => {
    const p = progress(REVIEW, state);
    all('.rv-wall li').forEach((brick, i) => {
      brick.toggleAttribute('data-laid', i < p.done);
      brick.toggleAttribute('data-new', laid >= 0 && i >= laid && i < p.done);
    });
    laid = p.done;
    text('[data-rv-done]', String(p.done));
    text('[data-rv-tally="pages"]', `${p.pages} of ${p.pagesTotal}`);
    text('[data-rv-tally="questions"]', `${p.questions} of ${p.questionsTotal}`);
    text('[data-rv-tally="photos"]', p.photos ? `${p.photos} in the folder` : 'When you can');
    text('[data-rv-tally="send"]', 'One email');

    for (const row of all<HTMLDetailsElement>('[data-rv-page]')) {
      const path = row.dataset.rvPage ?? '';
      const answer = state.pages[path];
      const change = answer?.change;
      row.toggleAttribute('data-done', pageDone(state, path));
      one('[data-rv-good]', row)?.setAttribute('aria-pressed', String(Boolean(answer?.good)));
      one('[data-rv-change]', row)?.setAttribute('aria-pressed', String(change !== undefined));
      const box = one('[data-rv-box]', row);
      if (box) box.hidden = change === undefined;
      const area = one<HTMLTextAreaElement>('textarea', row);
      if (area && change !== undefined && area.value !== change) area.value = change;
      const said = one('[data-rv-said]', row);
      const approve = ROWS.find((r) => r.path === path)?.good;
      if (said) {
        said.textContent = answer?.good
          ? approve
            ? 'Approved'
            : 'Looks good'
          : change?.trim()
            ? 'Change noted'
            : '';
      }
    }

    for (const field of all('[data-rv-q]')) {
      const answer = state.answers[field.dataset.rvQ ?? ''];
      for (const input of all<HTMLInputElement>('.rv-opt input', field)) {
        input.checked = input.value === answer?.pick;
      }
      for (const box of all('[data-rv-for]', field))
        box.hidden = box.dataset.rvFor !== answer?.pick;
      for (const area of all<HTMLTextAreaElement>('[data-rv-words]', field)) {
        if (area.value !== (answer?.words ?? '')) area.value = answer?.words ?? '';
      }
    }
    for (const box of all<HTMLInputElement>('[data-rv-photo]')) {
      box.checked = Boolean(state.photos[box.dataset.rvPhoto ?? '']);
    }
    for (const radio of all<HTMLInputElement>('input[name="design"]')) {
      radio.checked = radio.value === state.design;
    }

    const left = one('[data-rv-left]');
    if (left) {
      const blank = [
        p.pages < p.pagesTotal && many(p.pagesTotal - p.pages, 'page'),
        p.questions < p.questionsTotal && many(p.questionsTotal - p.questions, 'question'),
      ].filter(Boolean);
      left.hidden = blank.length === 0;
      const back = document.createElement('a');
      back.href = nextStop(REVIEW, state);
      back.textContent = 'Go back to them';
      left.replaceChildren(
        `Still blank: ${blank.join(' and ')}. You can send what you have, and the email says which are left. `,
        back,
      );
    }
    const email = composeEmail(REVIEW, state);
    text('[data-rv-email]', `${email.subject}\n\n${email.body}`);
    copied = false;
    text('[data-rv-send]', 'Open my email');
  };

  // ---- One step at a time ----------------------------------------------------------------------
  const openRow = (path: string | undefined, focus: boolean) => {
    const row = all<HTMLDetailsElement>('[data-rv-page]').find((r) => r.dataset.rvPage === path);
    if (!row) return;
    for (const other of all<HTMLDetailsElement>('[data-rv-page]')) other.open = other === row;
    row.scrollIntoView({ block: 'center' });
    if (focus) one('summary', row)?.focus({ preventScroll: true });
  };
  const nextRow = (after: string) => {
    const from = ROWS.findIndex((r) => r.path === after) + 1;
    return [...ROWS.slice(from), ...ROWS.slice(0, from)].find((r) => !pageDone(state, r.path))
      ?.path;
  };

  const show = (moved: boolean) => {
    let stop = location.hash.slice(1);
    if (stop === 'questions') {
      const first = nextStop(REVIEW, { ...state, pages: allGood() }).slice(1);
      stop = first.startsWith('q-') ? first : (STOPS[2] ?? 'start');
      history.replaceState(null, '', `#${stop}`);
    }
    const at = Math.max(0, STOPS.indexOf(stop));
    stop = STOPS[at] ?? 'start';
    const step = stop.startsWith('q-') ? 'questions' : stop;
    root.dataset.at = step;
    for (const s of all('[data-rv-step]')) s.hidden = s.dataset.rvStep !== step;
    for (const q of all('[data-rv-q]')) q.hidden = `q-${q.dataset.rvQ}` !== stop;
    for (const link of all('[data-rv-step-link]')) {
      if (link.dataset.rvStepLink === step) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }

    const begun = laid > 0;
    const foot = one('[data-rv-foot]');
    const back = one<HTMLAnchorElement>('[data-rv-back]');
    const next = one<HTMLAnchorElement>('[data-rv-next]');
    if (foot) foot.hidden = false;
    if (back) {
      back.hidden = step === 'start';
      back.href = `#${STOPS[at - 1] ?? 'start'}`;
    }
    if (next) {
      const to = STOPS[at + 1];
      next.hidden = !to;
      next.href = step === 'start' ? (begun ? nextStop(REVIEW, state) : '#pages') : `#${to}`;
      next.textContent =
        step === 'start'
          ? begun
            ? 'Carry on'
            : 'Start'
          : step === 'pages'
            ? 'On to the questions'
            : to === 'photos'
              ? 'On to the photos'
              : step === 'photos'
                ? 'Last step'
                : 'Next';
    }

    const seen = trip.get('page');
    if (step === 'pages') {
      if (!moved && seen) return openRow(pageDone(state, seen) ? nextRow(seen) : seen, false);
      openRow(nextRow(''), false);
    }
    if (!moved) return;
    window.scrollTo(0, 0);
    const heading =
      step === 'questions'
        ? one('[data-rv-q]:not([hidden]) [data-rv-focus]')
        : one(`[data-rv-step="${step}"] [tabindex="-1"]`);
    heading?.focus({ preventScroll: true });
  };
  const allGood = () => Object.fromEntries(ROWS.map((r) => [r.path, { good: true as const }]));

  // ---- What a press does -----------------------------------------------------------------------
  const changed = () => {
    keep();
    paint();
  };

  root.addEventListener(
    'click',
    async (event) => {
      const el = event.target as HTMLElement;
      const link = el.closest<HTMLAnchorElement>('a');
      const row = el.closest<HTMLElement>('[data-rv-page]');
      const path = row?.dataset.rvPage ?? '';

      if (link?.matches('[data-rv-open]')) {
        trip.set('back', location.hash || '#pages');
        trip.set('page', link.dataset.rvOpen ?? '');
      } else if (link?.getAttribute('href')?.startsWith('#')) {
        // Ours, not the router's: a plain change of address, which Back undoes.
        event.preventDefault();
        if (link.hash !== location.hash) location.hash = link.hash;
      } else if (row && el.closest('[data-rv-good]')) {
        if (state.pages[path]?.good) delete state.pages[path];
        else state.pages[path] = { good: true };
        changed();
        const next = state.pages[path] && nextRow(path);
        if (next) openRow(next, true);
      } else if (row && el.closest('[data-rv-change]')) {
        const area = one<HTMLTextAreaElement>('textarea', row);
        if (state.pages[path]?.change !== undefined) delete state.pages[path];
        else state.pages[path] = { change: area?.value ?? '' };
        changed();
        if (state.pages[path]) area?.focus();
      } else if (el.closest('[data-rv-share]')) {
        const message = photoMessage(REVIEW);
        if (navigator.share) {
          await navigator.share({ text: message }).catch(() => undefined);
        } else {
          const ok = await copy(message);
          text('[data-rv-shared]', ok ? 'Copied. Paste it into a text or an email.' : '');
        }
      } else if (el.closest('[data-rv-copy]')) {
        const ok = await copy(composeEmail(REVIEW, state).body);
        text(
          '[data-rv-sent]',
          ok
            ? `Copied. Paste it into an email or a text to ${REVIEW.to.name}.`
            : 'Your phone did not allow that. Open “Read the email first” below, then press and hold the words to copy them.',
        );
      } else if (link?.matches('[data-rv-send]')) {
        const mail = mailLink(REVIEW.to.email, composeEmail(REVIEW, state));
        link.href = mail.href;
        if (!mail.fits && !copied) {
          // Too long for a link: copy first, say what comes next, then open the email.
          event.preventDefault();
          copied = await copy(composeEmail(REVIEW, state).body);
          text(
            '[data-rv-sent]',
            copied
              ? 'You had a lot to say, so your answers are copied. Now open the email, press and hold in it, and tap Paste.'
              : 'Your phone did not allow copying. Open “Read the email first” below and copy the words into the email.',
          );
          text('[data-rv-send]', 'Open the email and paste');
          copied = true;
          return;
        }
        text(
          '[data-rv-sent]',
          mail.fits
            ? 'Your email is open, with everything in it. Press Send there and you are finished. Thank you.'
            : 'Press and hold in the email, tap Paste, then press Send there. Thank you.',
        );
      }
    },
    on,
  );

  root.addEventListener(
    'input',
    (event) => {
      const el = event.target as HTMLInputElement;
      const row = el.closest<HTMLElement>('[data-rv-page]');
      const id = el.closest<HTMLElement>('[data-rv-q]')?.dataset.rvQ;
      if (row) {
        state.pages[row.dataset.rvPage ?? ''] = { change: el.value };
      } else if (id && el.matches('[data-rv-words]')) {
        const answer = { ...state.answers[id], words: el.value };
        if (answer.pick === UNSURE) delete answer.pick;
        state.answers[id] = answer;
      } else if (id) {
        const answer = { ...state.answers[id] };
        if (el.checked) answer.pick = el.value;
        else delete answer.pick;
        state.answers[id] = answer;
      } else if (el.dataset.rvPhoto) {
        if (el.checked) state.photos[el.dataset.rvPhoto] = true;
        else delete state.photos[el.dataset.rvPhoto];
      } else if (el.name === 'design') {
        state.design = el.value as DesignAnswer;
      }
      changed();
    },
    on,
  );

  // Opening a row closes the one above it, which can carry the row off the top of the screen.
  root.addEventListener(
    'toggle',
    (event) => {
      const row = event.target as HTMLDetailsElement;
      if (row.open && row.matches('[data-rv-page]')) row.scrollIntoView({ block: 'nearest' });
    },
    { ...on, capture: true },
  );

  window.addEventListener('hashchange', () => show(true), on);
  // Back from a page: the phone may show this page as it was, before the bar saved an answer.
  const again = () => {
    state = load();
    paint();
    show(false);
  };
  window.addEventListener('pageshow', (event) => event.persisted && again(), on);
  window.addEventListener('storage', () => ((state = load()), paint()), on);

  keep();
  paint();
  show(false);
}
