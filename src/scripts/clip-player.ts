// Safe to edit by hand
// The short silent clip over a still photograph (2027-01-02, moved here from HomeHero.astro so every
// picture that can hold a clip plays it the same way): Home's opening, a page opening with the photo
// behind the words (PageHeroPhoto.astro), and a picture slot (PhotoSlot.astro). Whether a visitor gets
// it, and which copy, is decided in src/lib/hero-video.ts.
//
// The page is sent with the still alone, so a visitor who should get the still (reduced motion, data
// saver, a slow connection, print) downloads nothing. This builds the <video> afterwards, from:
//
//   <section data-hero-video="clip.mp4" data-hero-video-type="video/mp4" data-hero-video-phone="...">
//     <img>                                            the still, which is also the clip's poster
//     <button data-hero-video-toggle hidden>           Pause (WCAG 2.2.2)
//
// The clip goes in straight after the still and fades in once it plays. One that is further down the
// page is not asked for until it is near the screen, and a clip stands still while it is off it.
// Pausing one pauses them all, and the choice is kept on this device.
import { HERO_PHONE_QUERY, heroVideoAllowed, heroVideoPick } from '@/lib/hero-video';

const PAUSED_KEY = 'fbc-hero-video-paused';
const readPaused = () => {
  try {
    return localStorage.getItem(PAUSED_KEY) === '1';
  } catch {
    return false;
  }
};
const writePaused = (value: boolean) => {
  try {
    if (value) localStorage.setItem(PAUSED_KEY, '1');
    else localStorage.removeItem(PAUSED_KEY);
  } catch {
    /* private window: the choice lasts for this page only */
  }
};

let paused = false;
/** Plays or stops each clip on the page, and words its button, after `paused` changes. */
const clips = new Set<() => void>();

function startClip(host: HTMLElement, reduce: MediaQueryList) {
  const frame = host.querySelector<HTMLElement>('.hb-photo') ?? host;
  const still = frame.querySelector<HTMLImageElement>('img');
  const toggle = host.querySelector<HTMLButtonElement>('[data-hero-video-toggle]');

  const clip = document.createElement('video');
  // hb-photo__img so the flow layer's scroll drift moves it with the photo (the parallax).
  clip.className = frame === host ? 'photo-slot__clip' : 'hb-photo__img hb-photo__video';
  clip.muted = true;
  clip.defaultMuted = true;
  clip.loop = true;
  clip.playsInline = true;
  clip.preload = 'none';
  clip.setAttribute('muted', '');
  clip.setAttribute('playsinline', '');
  clip.setAttribute('aria-hidden', 'true');
  clip.tabIndex = -1;
  clip.disablePictureInPicture = true;
  // The photo the browser already chose is the poster, so nothing new is fetched for it.
  if (still?.currentSrc) clip.poster = still.currentSrc;
  // One copy only: the phone video on a phone screen when there is one, else the main clip. Read
  // once here, so turning a tablet does not swap (and re-download) the clip mid-play.
  const { heroVideo, heroVideoType, heroVideoPhone, heroVideoPhoneType } = host.dataset;
  const pick = heroVideoPick(
    heroVideo ? { url: heroVideo, type: heroVideoType ?? 'video/mp4' } : null,
    heroVideoPhone ? { url: heroVideoPhone, type: heroVideoPhoneType ?? 'video/mp4' } : null,
    matchMedia(HERO_PHONE_QUERY).matches,
  );
  if (!pick) return;
  const source = document.createElement('source');
  source.src = pick.url;
  source.type = pick.type;
  clip.append(source);
  if (still) (still.closest('picture') ?? still).after(clip);
  else frame.prepend(clip);

  let onScreen = true;
  const label = toggle?.querySelector('.hb-video-toggle__label');
  const run = () => {
    if (paused || !onScreen) clip.pause();
    else clip.play().catch(() => {});
  };
  const sync = () => {
    if (toggle && label) {
      toggle.setAttribute('aria-pressed', String(paused));
      label.textContent = paused ? 'Play video' : 'Pause video';
    }
    run();
  };
  clip.addEventListener('playing', () => host.classList.add('is-video-playing'), { once: true });
  clip.addEventListener('error', () => clip.remove(), { once: true });
  source.addEventListener('error', () => clip.remove(), { once: true });
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      paused = !paused;
      writePaused(paused);
      for (const each of clips) each();
    });
  }
  clips.add(sync);

  // Pause while the picture is scrolled away; turn the clip off if reduced motion is switched on.
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  });
  io.observe(host);
  // Start now rather than on the observer's first report, which a browser may hold back (a
  // background tab runs no observer callbacks); the observer pauses the clip if it is off screen.
  sync();
  const onReduce = () => {
    if (!reduce.matches) return;
    clip.pause();
    clip.remove();
    host.classList.remove('is-video-playing');
    if (toggle) toggle.hidden = true;
  };
  reduce.addEventListener('change', onReduce);
  // Chrome pauses a muted video in a hidden tab and does not always start it again, so a Home
  // opened in a background tab showed the still photo after switching to it. Pick up again here.
  const onVisible = () => {
    if (!document.hidden && clip.isConnected) run();
  };
  document.addEventListener('visibilitychange', onVisible);
  document.addEventListener(
    'astro:before-swap',
    () => {
      io.disconnect();
      clips.delete(sync);
      reduce.removeEventListener('change', onReduce);
      document.removeEventListener('visibilitychange', onVisible);
      clip.pause();
    },
    { once: true },
  );
}

function initClips() {
  const hosts = [
    ...document.querySelectorAll<HTMLElement>('[data-hero-video]:not([data-video-on])'),
  ];
  if (!hosts.length) return;
  // After the load event, so a clip never competes with the photo (the LCP) for the network.
  if (document.readyState !== 'complete') {
    addEventListener('load', initClips, { once: true });
    return;
  }
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
    }
  ).connection;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const allowed = heroVideoAllowed({
    reducedMotion: reduce.matches,
    saveData: conn?.saveData,
    effectiveType: conn?.effectiveType,
    downlink: conn?.downlink,
    print: matchMedia('print').matches,
  });
  if (!allowed) return;

  paused = readPaused();
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        startClip(target as HTMLElement, reduce);
      }
    },
    { rootMargin: '200px 0px' },
  );
  for (const host of hosts) {
    // Taken on here, not when it starts: this runs twice on a first visit (now and on page-load), and a
    // clip built twice would answer one press of Pause twice.
    host.dataset.videoOn = '1';
    const { top, bottom } = host.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) startClip(host, reduce);
    else near.observe(host);
  }
  document.addEventListener('astro:before-swap', () => near.disconnect(), { once: true });
}

initClips();
document.addEventListener('astro:page-load', initClips);
