// Safe to edit by hand
// The controls of a sermon's recording (SermonListen.astro, 2027-01-02), as a custom element, so they
// start by themselves wherever the bar appears: on the sermon's page, and in the watch window, which
// src/scripts/porch-modal.ts fills from a <template> and then loads this file.
//
// The browser's own <audio> does the playing. Its place is remembered in this browser only
// (localStorage, by the sermon's id), from half a minute in until the last half minute.

const SPEEDS: [number, string][] = [
  [1, 'normal'],
  [1.25, 'a little faster'],
  [1.5, 'faster'],
  [0.8, 'slower'],
];
const clock = (s: number): string => {
  const t = Math.max(0, Math.floor(s));
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(t / 3600);
  return h
    ? `${h}:${two(Math.floor((t % 3600) / 60))}:${two(t % 60)}`
    : `${Math.floor(t / 60)}:${two(t % 60)}`;
};
/** "12 minutes 4 seconds", for the line's spoken value. */
const spoken = (s: number): string => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  return [m && count(m, 'minute'), (r || !m) && count(r, 'second')].filter(Boolean).join(' ');
};

class SermonListen extends HTMLElement {
  #audio: HTMLAudioElement | null = null;
  /** Where to start once the recording's length is known: a saved place, or one dragged to. */
  #start = 0;
  #speed = 0;
  #dragging = false;

  connectedCallback() {
    const audio = this.querySelector('audio');
    const bar = this.querySelector<HTMLElement>('[data-bar]');
    if (!audio || !bar || this.#audio) return;
    this.#audio = audio;
    audio.hidden = true;
    bar.hidden = false;

    this.#start = this.#saved();
    this.#show(this.#start);
    if (this.#start) this.#say(`You stopped at ${clock(this.#start)}. Play goes on from there.`);

    this.#on('[data-play]', () => (audio.paused ? this.play() : audio.pause()));
    for (const b of this.querySelectorAll<HTMLElement>('[data-skip]'))
      b.addEventListener('click', () => this.#go(this.#place() + Number(b.dataset.skip)));
    this.#on('[data-speed]', (b) => {
      this.#speed = (this.#speed + 1) % SPEEDS.length;
      const [rate, words] = SPEEDS[this.#speed];
      audio.playbackRate = rate;
      b.textContent = `${rate}×`;
      b.setAttribute('aria-label', `Speed: ${words}`);
    });
    const line = this.#line();
    line?.addEventListener('input', () => {
      this.#dragging = true;
      this.#show(Number(line.value));
    });
    line?.addEventListener('change', () => {
      this.#dragging = false;
      this.#go(Number(line.value));
    });

    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration) && line) {
        line.max = String(Math.floor(audio.duration));
        line.disabled = false;
        const long = this.querySelector('[data-long]');
        if (long) long.textContent = clock(audio.duration);
      }
      if (this.#start) audio.currentTime = this.#start;
      this.#start = 0;
    });
    audio.addEventListener('timeupdate', () => {
      if (!this.#dragging && !this.#start) this.#show(audio.currentTime);
      if (Math.floor(audio.currentTime) % 5 === 0) this.#save();
    });
    audio.addEventListener('play', () => this.#state('Pause', true));
    audio.addEventListener('pause', () => {
      this.#state('Play', false);
      this.#save();
    });
    audio.addEventListener('waiting', () => this.#say('Loading...'));
    audio.addEventListener('playing', () => this.#say(''));
    audio.addEventListener('ended', () => this.#save());
    // The <source> reports a file that will not load, and its event does not bubble.
    audio.querySelector('source')?.addEventListener('error', () => {
      this.#state('Play', false);
      this.#say('The recording did not load. Please try again in a minute.');
    });
  }

  /** The player goes silent when its window closes or the page changes. */
  disconnectedCallback() {
    this.#audio?.pause();
  }

  play() {
    const audio = this.#audio;
    if (!audio) return;
    if (audio.readyState === 0) this.#say('Loading...');
    audio.play().catch(() => this.#state('Play', false));
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: this.dataset.title ?? document.title,
        artist: document.querySelector<HTMLMetaElement>('meta[property="og:site_name"]')?.content,
      });
      navigator.mediaSession.setActionHandler('seekbackward', () => this.#go(this.#place() - 15));
      navigator.mediaSession.setActionHandler('seekforward', () => this.#go(this.#place() + 30));
    }
  }

  #on(sel: string, run: (b: HTMLElement) => void) {
    const b = this.querySelector<HTMLElement>(sel);
    b?.addEventListener('click', () => run(b));
  }
  #line = () => this.querySelector<HTMLInputElement>('[data-line]');
  #place = () => this.#start || this.#audio?.currentTime || 0;
  #long = () => Number(this.#line()?.max) || 0;

  #go(to: number) {
    const audio = this.#audio;
    if (!audio) return;
    const at = Math.max(0, this.#line()?.disabled ? to : Math.min(to, this.#long()));
    if (audio.readyState > 0) audio.currentTime = at;
    else this.#start = at;
    this.#show(at);
  }
  #show(at: number) {
    const now = this.querySelector('[data-now]');
    if (now) now.textContent = clock(at);
    const line = this.#line();
    if (!line) return;
    if (!this.#dragging) line.value = String(Math.floor(at));
    line.style.setProperty('--at', `${(at / (this.#long() || 1)) * 100}%`);
    line.setAttribute('aria-valuetext', `${spoken(at)} of ${spoken(this.#long())}`);
  }
  #state(label: string, playing: boolean) {
    this.classList.toggle('is-playing', playing);
    this.querySelector('[data-play]')?.setAttribute('aria-label', label);
  }
  #say(words: string) {
    const el = this.querySelector('[data-say]');
    if (el && el.textContent !== words) el.textContent = words;
  }

  #key = () => `sermon-place:${this.dataset.key ?? ''}`;
  #saved(): number {
    try {
      return Number(localStorage.getItem(this.#key())) || 0;
    } catch {
      return 0;
    }
  }
  #save() {
    const at = Math.floor(this.#audio?.currentTime ?? 0);
    const end = this.#audio?.duration || this.#long();
    try {
      if (at > 30 && at < end - 30) localStorage.setItem(this.#key(), String(at));
      else if (at >= end - 30) localStorage.removeItem(this.#key());
    } catch {
      // Storage is switched off: it just starts from the beginning next time.
    }
  }
}

if (!customElements.get('sermon-listen')) customElements.define('sermon-listen', SermonListen);

// Nothing to hand over; it makes this file a module, so the watch window can import() it.
export {};
