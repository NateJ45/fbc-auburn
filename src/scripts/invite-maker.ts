// Safe to edit by hand
// =============================================================================
// invite-maker.ts - the page where a member makes an invitation (/invite/, 2027-01-02)
// =============================================================================
// The markup is InviteMakerBlock.astro, the words and the link src/lib/invite.ts, the picture
// src/lib/invite-card.ts. This file joins them: every choice and every letter of the name makes the
// message, the link and the card again, and each button does one thing and then says what happened.
//
// It sends nothing. Presses are counted as `invite_share` with how and what for, never the name, the
// words or the link (docs/agent/analytics.md).
//
// What was typed stays in this tab only (sessionStorage), so coming back from "See what your friend
// will see", or from a messages app on a phone that let the page go, finds the card as it was.
import { CARD_H, CARD_W, cardAlt, paintCard, SANS, SERIF } from '@/lib/invite-card';
import type { CardWords } from '@/lib/invite-card';
import {
  curly,
  datedWords,
  emailHref,
  factLines,
  hasMessages,
  inviteLink,
  inviteMessage,
  nextDay,
  textHref,
  typedName,
  whenLine,
} from '@/lib/invite';
import type { InviteChoice, InviteDay } from '@/lib/invite';
import { track } from '@/lib/track';

interface PageData {
  choices: InviteChoice[];
  art: { morning: string; evening: string };
}

const KEEP = 'invite';
const pictures = new Map<string, Promise<HTMLImageElement>>();

/** The drawn church, loaded once. */
function picture(src: string): Promise<HTMLImageElement> {
  let p = pictures.get(src);
  if (!p) {
    p = (async () => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img;
    })();
    // A phone that lost its signal may try again.
    p.catch(() => pictures.delete(src));
    pictures.set(src, p);
  }
  return p;
}

function makeInvitations(root: HTMLElement): void {
  if (root.dataset.ready) return;
  const find = <T extends HTMLElement>(what: string) =>
    root.querySelector<T>(`[data-invite-${what}]`);
  const source = find('data')?.textContent;
  const name = find<HTMLInputElement>('name');
  const words = find<HTMLTextAreaElement>('words');
  const shown = find<HTMLImageElement>('card');
  const text = find<HTMLAnchorElement>('text');
  const said = find('said');
  if (!source || !name || !words || !shown || !text || !said) return;
  root.dataset.ready = 'true';

  const { choices, art } = JSON.parse(source) as PageData;
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[name="invite-for"]')];
  /** What each invitation is for next. One that has begun since the page was built is not offered. */
  const days = new Map<string, InviteDay>();
  for (const c of choices) {
    const day = nextDay(c.days, new Date());
    if (day) days.set(c.id, day);
    else find(`chip="${c.id}"`)?.remove();
  }
  const open = choices.filter((c) => days.has(c.id));
  if (!open.length) return;

  let choice = open[0];
  /** The words a person changed, by what they are for. */
  let changed: Record<string, string> = {};
  let file: File | null = null;

  // ── What was here before, or what the link asked for (/invite/?for=soup-supper) ──
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEEP) ?? '{}');
    if (typeof kept.name === 'string') name.value = kept.name;
    if (kept.changed && typeof kept.changed === 'object') changed = kept.changed;
    choice = open.find((c) => c.id === kept.id) ?? choice;
  } catch {
    // A browser that keeps nothing: start fresh.
  }
  const asked = new URLSearchParams(location.search).get('for');
  choice = open.find((c) => c.id === asked) ?? choice;

  const usual = () => datedWords(choice.words, days.get(choice.id)!);
  /** Everything an invitation is made of, as it stands now. */
  const now = () => {
    const day = days.get(choice.id)!;
    const from = typedName(name.value);
    const link = inviteLink(location.origin, choice.path, from);
    const card: CardWords = {
      look: choice.look,
      lead: choice.lead && curly(choice.lead),
      title: curly(datedWords(choice.title, day)),
      from: curly(from),
      when: whenLine(day),
      lines: [...day.plan, ...choice.place].map(curly),
    };
    return { link, card, message: inviteMessage(words.value, factLines(choice, day), link) };
  };

  // ── The card ──
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  let turn = 0;
  let look = '';
  let url = '';

  async function draw(): Promise<void> {
    if (!ctx) return;
    const mine = ++turn;
    const { card } = now();
    file = null;
    try {
      const [church] = await Promise.all([
        picture(card.look === 'evening' ? art.evening : art.morning),
        document.fonts.load(`400 96px ${SERIF}`, card.title),
        document.fonts.load(`600 48px ${SANS}`, card.when),
      ]);
      if (mine !== turn) return;
      paintCard(ctx, card, church);
      const blob = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, 'image/jpeg', 0.92),
      );
      if (!blob || mine !== turn) return;
      const next = URL.createObjectURL(blob);
      const ready = new Image();
      ready.src = next;
      await ready.decode();
      if (mine !== turn) return URL.revokeObjectURL(next);
      if (look && look !== card.look) fadeFrom(url);
      shown!.src = next;
      shown!.alt = cardAlt(card);
      shown!.dataset.drawn = 'true';
      find('panel')!.dataset.look = card.look;
      file = new File([blob], 'invitation.jpg', { type: 'image/jpeg' });
      const old = url;
      url = next;
      look = card.look;
      if (old) setTimeout(() => URL.revokeObjectURL(old), 2000);
      show('save', true);
      show('print', true);
    } catch {
      // No picture (no signal, or a very old browser): the words, the link and the text still work.
      show('save', !!file);
      show('print', !!file);
    }
  }

  /** The card before stays on top for a moment and fades: morning turns to evening. */
  function fadeFrom(src: string): void {
    const before = document.createElement('img');
    before.src = src;
    before.alt = '';
    before.className = 'im-before im-before--there';
    find('paper')?.append(before);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => before.classList.remove('im-before--there')),
    );
    setTimeout(() => before.remove(), 1000);
  }

  // ── The words, the link and the buttons ──
  const show = (what: string, on: boolean) => {
    const el = find(what);
    if (el) el.hidden = !on;
  };
  const quiet = () => {
    said.textContent = '';
    find('more')?.prepend(said);
  };
  /** What just happened, right under the button that was pressed, where the eyes are. */
  const say = (line: string, button?: string) => {
    quiet();
    if (button) find(button)?.after(said);
    // A moment later, so it is read out again when the same button is pressed twice.
    setTimeout(() => {
      said.textContent = line;
      said.scrollIntoView({ block: 'nearest' });
    }, 50);
  };

  let soon: ReturnType<typeof setTimeout> | undefined;
  function update(wait = 0): void {
    const { link, message } = now();
    text!.href = textHref(message);
    find<HTMLAnchorElement>('see')!.href = link;
    show('undo', words!.value !== usual());
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({ id: choice.id, name: name!.value, changed }));
    } catch {
      // Nothing is kept, and nothing else changes.
    }
    clearTimeout(soon);
    soon = setTimeout(draw, wait);
  }

  function choose(c: InviteChoice): void {
    choice = c;
    for (const r of radios) r.checked = r.value === c.id;
    show(`chip="${c.id}"`, true);
    words!.value = changed[c.id] ?? usual();
    quiet();
    update();
  }

  for (const r of radios)
    r.addEventListener('change', () => {
      const c = open.find((o) => o.id === r.value);
      if (c) choose(c);
    });
  name.addEventListener('input', () => update(120));
  // "Done" on a phone's keyboard puts it away, so the card can be seen.
  name.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') name.blur();
  });
  words.addEventListener('input', () => {
    if (words.value === usual()) delete changed[choice.id];
    else changed[choice.id] = words.value;
    update(400);
  });
  find('undo')?.addEventListener('click', () => {
    delete changed[choice.id];
    words.value = usual();
    update();
    words.focus();
  });

  const count = (method: string) =>
    track('invite_share', { method, occasion: choice.kind, location: 'page' });

  // A computer with no messages app writes an email instead.
  const canText = hasMessages(navigator.userAgent);
  text.hidden = !canText;
  show('email', !canText);
  text.addEventListener('click', () => {
    count('text');
    say('Your messages are opening. Choose who it is for, then press send.');
  });
  find('email')?.addEventListener('click', () => {
    count('email');
    say('Your email is opening. Add who it is for, then press send.');
    const { card, message } = now();
    const subject = card.lead ? `${card.lead} ${card.title}` : card.title;
    location.href = emailHref(subject.replace(/\.$/, ''), message);
  });

  show('share', typeof navigator.share === 'function');
  find('share')?.addEventListener('click', async () => {
    const { message } = now();
    const withPicture = file && navigator.canShare?.({ files: [file] });
    try {
      await navigator.share(withPicture ? { files: [file!], text: message } : { text: message });
      count('share');
      say('Shared.', 'share');
    } catch (e) {
      say(
        (e as Error).name === 'AbortError'
          ? 'Nothing was shared. Press it again to try once more.'
          : 'Sharing did not open. Try “Copy the words” instead.',
        'share',
      );
    }
  });

  show('copy', true);
  find('copy')?.addEventListener('click', async () => {
    const { message } = now();
    let done = true;
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // An older browser: select the words in a box of their own and copy that.
      const box = Object.assign(document.createElement('textarea'), { value: message });
      box.style.position = 'fixed';
      box.style.opacity = '0';
      root.append(box);
      box.select();
      done = document.execCommand('copy');
      box.remove();
    }
    if (done) count('copy');
    say(
      done
        ? 'Copied. Open a message to your friend, then press and hold to paste.'
        : 'This browser would not copy. Press and hold on your message to copy it yourself.',
      'copy',
    );
  });

  find('save')?.addEventListener('click', async () => {
    if (!file) return;
    // An iPhone saves a picture to Photos only from its own share sheet.
    const iPhone =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (iPhone && navigator.canShare?.({ files: [file] })) {
      say('Press “Save Image” and it goes to your photos.', 'save');
      try {
        await navigator.share({ files: [file] });
        count('save');
      } catch {
        // Closed without saving.
      }
      return;
    }
    Object.assign(document.createElement('a'), { href: url, download: file.name }).click();
    count('save');
    say('Saved. Look for “invitation” in your downloads.', 'save');
  });

  find('print')?.addEventListener('click', async () => {
    if (!url) return;
    document.querySelector('.im-sheet')?.remove();
    const sheet = document.createElement('div');
    sheet.className = 'im-sheet';
    const address = (location.host + choice.path).replace(/^www\.|\/$/g, '');
    const cards = [1, 2, 3, 4].map(() => {
      const figure = document.createElement('figure');
      const img = Object.assign(new Image(), { src: url, alt: '' });
      const caption = Object.assign(document.createElement('figcaption'), { textContent: address });
      figure.append(img, caption);
      sheet.append(figure);
      return img.decode();
    });
    document.body.append(sheet);
    await Promise.allSettled(cards);
    document.documentElement.classList.add('im-printing');
    window.addEventListener(
      'afterprint',
      () => {
        document.documentElement.classList.remove('im-printing');
        sheet.remove();
      },
      { once: true },
    );
    count('print');
    say('The printer window is opening. Cut along the dashed lines.', 'print');
    window.print();
  });

  choose(choice);
}

/** Runs on every page load; only a page with the maker on it does anything. */
export function startInviteMaker(): void {
  document.querySelectorAll<HTMLElement>('[data-invite]').forEach(makeInvitations);
}
