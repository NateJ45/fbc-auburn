// Safe to edit by hand
// The site's shot list, in the shape of the starter's (PORTS.md card 195): it keeps Auburn's own
// shots, examples, hero and video helpers, and a stand-in rule widened to the church's Facebook photos.
// The shot list for Pastor Jacob (2026-10-24): the photo we want in each picture slot on the site.
// Until the church's own photograph is in a slot, ShotRequest.astro fills it (2027-01-02, the order
// is in src/lib/stand-in.ts): a stand-in saved in the Studio if there is one, else the shot's example
// below. A visitor sees the photograph with a small "Stand-in photograph" label. With the notes on
// (?notes=1) a yellow note on it names the photo Jacob is to take. Upload the church's own photo in
// the Studio and it shows straight away; at launch CLIENT_NOTES_ACTIVE goes false and every stand-in
// goes with it, so a slot with nothing of the church's own in it closes.
//
// Each shot carries its example (2026-10-24): a free Unsplash photo (and, for Last Sunday, a Pexels
// clip) of the same kind of picture, kept in public/shot-examples/. Sources and photographers:
// public/shot-examples/CREDITS.md.
//
// The same list feeds the "For Jacob" pill (src/data/client-notes.ts), one note per shot, so the
// pill and the placeholders never disagree.
//
// Keys: the page path with a trailing slash, then the block's heading exactly as it reads in the
// Studio ("/" for Home). A block with several photos (Home's Who we are) lists them in order: the
// big photo first, then the two small ones. Home's hero is keyed "hero", not by a heading. A
// renamed heading simply loses its request.

import { CLIENT_NOTES_ACTIVE } from './client-notes.ts';
import { publicPath } from '../lib/page-path.ts';
import { splitStega } from '../lib/preview-stega.ts';
import { isStandInPhoto } from '../lib/stand-in.ts';

export interface Shot {
  /** The shot, in a few words: what Jacob points the camera at. */
  title: string;
  /** One or two plain sentences: who or what is in it, when, and anything to avoid. */
  detail: string;
  /** The way to hold the phone. The placeholder takes the slot's own shape either way. */
  orientation: 'landscape' | 'portrait' | 'square';
  /**
   * A free stock photo of the same kind of shot (2026-10-24), so the slot looks finished and Jacob
   * sees what we mean. `file` is its name in public/shot-examples/ (.webp); `credit` names the
   * photographer; `note: 'end'` pins the note to the right corner when the left one would hide the
   * subject. Never shown after launch.
   */
  example?: { file: string; credit: string; note?: 'end' };
  /**
   * A short silent clip shown instead of the example photo (the Last Sunday card, the Home hero).
   * `phone`: a 640px copy sits beside it as `<file>-640.mp4` (2026-10-26, the Home hero's phone
   * video; ffmpeg, CRF 30, no sound, fast start, about 270 KB).
   */
  video?: { file: string; credit: string; phone?: boolean };
  /**
   * The slot holds a person's photo, head and shoulders (2026-11-09). It opens in brick courses as
   * it scrolls in (the flow layer's portrait unit, docs/agent/animation.md), before launch and
   * after: `isPortraitSlot()` reads it whatever CLIENT_NOTES_ON says. It never shows a stand-in
   * (standInFor), because a stranger beside a real name reads as that person.
   */
  person?: true;
}

/**
 * What stands in for the church's own photograph in a waiting slot: the stand-in `saved` in the
 * Studio, else the shot's `example`. Null when there is neither, and always for a person: then a
 * visitor sees no picture and the words take its place.
 */
export function standInFor(shot: Shot, img: unknown): 'saved' | 'example' | null {
  if (shot.person) return null;
  return isStandInPhoto(img) ? 'saved' : shot.example ? 'example' : null;
}

/** The public path of an example's photo, video (.mp4) or video poster. */
export const exampleSrc = (file: string, ext: 'webp' | 'mp4' = 'webp') =>
  `/shot-examples/${file}.${ext}`;

/** The public path of an example clip's phone copy (`video.phone`). */
export const examplePhoneVideoSrc = (file: string) => `/shot-examples/${file}-640.mp4`;

/**
 * The srcset for an example drawn full-width above the fold (the Home hero, its LCP element). The
 * 800 and 1280 copies sit beside the 2000px file as `<file>-800.webp` and `<file>-1280.webp`
 * (made with sharp, quality 60 and 62); a new full-width example needs both copies made too.
 */
export const heroSrcset = (file: string) =>
  [800, 1280].map((w) => `/shot-examples/${file}-${w}.webp ${w}w`).join(', ') +
  `, ${exampleSrc(file)} 2000w`;

/**
 * The srcset for an example drawn in a picture slot (ShotRequest). Every example except the hero
 * (above) and the video poster has 480, 640 and 800 copies beside it as `<file>-480.webp` and so
 * on (sharp, quality 62); a new example needs all three made too. The original is
 * declared at 900w, the narrowest original, so a wider one is only ever sharper than asked for.
 */
export const exampleSrcset = (file: string) =>
  [480, 640, 800].map((w) => `/shot-examples/${file}-${w}.webp ${w}w`).join(', ') +
  `, ${exampleSrc(file)} 900w`;

const SHOTS: Record<string, Shot[]> = {
  '/|hero': [
    {
      title: 'Clips of church life for a short video',
      detail:
        'Ideally a video: send clips of the church doing what it does (worship, outreach, youth, VBS, a meal, a workday, anything), a few seconds each, phone held sideways and still, no zoom. Clips already on a phone or on Facebook are welcome; send the originals. Nathan cuts them into one silent video that plays behind the welcome words. Any clip with children needs their parents’ permission first. If video is not possible, a still of Sunday worship from behind the last pews works.',
      orientation: 'landscape',
      example: { file: 'hero', credit: 'Christian Harb on Unsplash' },
      // 2026-10-25: a stock clip plays over the example photo until the church's own video is in.
      video: { file: 'hero-pews', credit: 'RDNE Stock project on Pexels', phone: true },
    },
  ],
  '/|A place to belong': [
    {
      title: 'Sunday worship, wide from the back',
      detail: 'The whole room singing, with the front of the sanctuary in view.',
      orientation: 'portrait',
      example: { file: 'worship-wide', credit: 'Natalya Ukolova on Unsplash' },
    },
    {
      title: 'People talking after the service',
      detail: 'Coffee, a handshake, a laugh in the aisle. Ask before you share a face.',
      orientation: 'portrait',
      example: { file: 'after-service', credit: 'Connor Olson on Unsplash' },
    },
    {
      title: 'A small group or Bible study',
      detail: 'Open Bibles around a table, on a Sunday morning or a Wednesday night.',
      orientation: 'landscape',
      example: { file: 'bible-study', credit: 'Mitchell Leach on Unsplash' },
    },
  ],
  '/|Last Sunday': [
    {
      title: 'You preaching, seen from the pews',
      detail:
        'Taken from halfway back, with a few heads in the foreground. It stands in for the video until each Sunday’s recording is linked.',
      orientation: 'landscape',
      example: { file: 'preaching', credit: 'adrianna geo on Unsplash' },
      video: { file: 'sermon', credit: 'cottonbro studio on Pexels' },
    },
  ],
  '/|Meet Pastor Jacob': [
    {
      title: 'You, head and shoulders',
      person: true,
      detail: 'Natural light by a window or outside the front door. A phone is fine.',
      orientation: 'portrait',
      example: { file: 'pastor-portrait', credit: 'Susmit Sam on Unsplash' },
    },
  ],
  // Home's Sunday walk (2026-11-20): one photo per step panel, in step order (HomeWalk.astro).
  '/|Your first Sunday': [
    {
      title: 'The front door on a Sunday morning',
      detail: 'From the parking lot, door open, ideally with a greeter standing by it.',
      orientation: 'landscape',
      example: { file: 'front-door', credit: 'Roger Starnes Sr on Unsplash' },
    },
    {
      title: 'A Sunday School class around the table',
      detail: 'Adults with open Bibles, taken from the side so faces read as friendly, not posed.',
      orientation: 'landscape',
      example: { file: 'bible-study', credit: 'Mitchell Leach on Unsplash' },
    },
    {
      title: 'The sanctuary during worship',
      detail: 'From the back, people standing to sing, the front of the room in view.',
      orientation: 'landscape',
      example: { file: 'worship-wide', credit: 'Natalya Ukolova on Unsplash' },
    },
    {
      title: 'People talking after the service',
      detail: 'Coffee cups and conversation in the fellowship hall or by the door.',
      orientation: 'landscape',
      example: { file: 'after-service', credit: 'Connor Olson on Unsplash' },
    },
  ],
  // Home's word to parents (2026-11-20).
  '/|Bring the kids': [
    {
      title: 'The children’s room, ready for Sunday',
      detail:
        'The room itself with toys and books out, no children’s faces unless parents have signed a release.',
      orientation: 'landscape',
      example: { file: 'nursery', credit: 'Atikah Akhtar on Unsplash' },
    },
  ],
  '/about/|Who we are': [
    {
      title: 'The church family together',
      detail:
        'A group photo on the front steps or by the sign after a Sunday service, everyone who would like to be in it.',
      orientation: 'landscape',
      example: { file: 'church-family', credit: 'Olek Buzunov on Unsplash' },
    },
  ],
  '/about/|A Sunday here': [
    {
      title: 'A Sunday morning, as a guest sees it',
      detail:
        'The sanctuary during the singing or the sermon, from the side or the back, so the room and the people in it fill the frame. No children’s faces.',
      orientation: 'landscape',
      example: { file: 'preaching', credit: 'adrianna geo on Unsplash' },
    },
  ],
  // The top of Ministries (2027-01-02): a photo or a short clip where a drawing of the church was.
  '/ministries/|hero': [
    {
      title: 'The table on a Wednesday night',
      detail:
        'A full table at the free dinner, people passing food and talking, taken from one end. Ask before you share a face, and no child’s face without a signed form. A clip of 5 to 10 seconds from the same spot works too.',
      orientation: 'landscape',
      example: { file: 'after-service', credit: 'Connor Olson on Unsplash' },
    },
  ],
  // Where your kids will be (2027-01-02): one photo or short clip for each time, in the order of the rows.
  '/plan-your-visit/|Where your kids will be': [
    {
      title: 'A Life Group around the table',
      detail:
        'Open Bibles on the lower level at 9:45, children among the grown-ups. Hands and backs are enough: no child’s face without a signed form.',
      orientation: 'landscape',
      example: { file: 'bible-study', credit: 'Mitchell Leach on Unsplash' },
    },
    {
      title: 'A family in the pew',
      detail:
        'Taken from the row behind during a song, or the crayons and coloring pages on the seat. No child’s face without a signed form.',
      orientation: 'landscape',
      example: { file: 'worship-wide', credit: 'Natalya Ukolova on Unsplash' },
    },
    {
      title: 'The children’s room, ready for Sunday',
      detail:
        'The room with crayons, paper and toys out, or small hands at work on the table. No child’s face without a signed form.',
      orientation: 'landscape',
      example: { file: 'nursery', credit: 'Atikah Akhtar on Unsplash' },
    },
    {
      title: 'The dinner table on a Wednesday night',
      detail:
        'Plates out and people sitting down together, from the end of the table. Ask before you share a face, and no child’s face without a signed form.',
      orientation: 'landscape',
      example: { file: 'after-service', credit: 'Connor Olson on Unsplash' },
    },
  ],
  '/plan-your-visit/|Getting in and getting around': [
    {
      title: 'The front door, as a guest arrives',
      detail:
        'Stand where a first-time guest parks and take the walk up to the door, so they know where to go.',
      orientation: 'landscape',
      example: { file: 'front-door', credit: 'Roger Starnes Sr on Unsplash' },
    },
  ],
  '/plan-your-visit/|Look for the sign': [
    {
      title: 'The road sign, from a car',
      detail:
        'Hamilton-Scipio Road as a driver sees it, with the building behind the sign. A clear day, from the passenger seat.',
      orientation: 'landscape',
      example: { file: 'road-sign', credit: 'goodrich kingrey on Unsplash', note: 'end' },
    },
  ],
  '/ministries/|Serving our neighbors': [
    {
      title: 'Volunteers at the food pantry',
      detail:
        'People packing or handing out food on a pantry day, not just the tables. Only faces that are happy to be shown.',
      orientation: 'landscape',
      example: { file: 'food-pantry', credit: 'Raj Tuladhar on Unsplash' },
    },
  ],
  // The Find your place cards (2026-10-24): keyed by the card's title, one photo each. A card in
  // two groups (Sunday School, Music) asks once and shows it in both. Cards left out here (Next
  // steps, Youth, Sunday School, Prayer, the serving teams) keep their stone icon on brick.
  '/ministries/|Plan your visit': [
    {
      title: 'The road sign, from a car',
      detail: 'The sign by the road as a first-time guest sees it, with the building behind.',
      orientation: 'landscape',
      example: { file: 'road-sign', credit: 'goodrich kingrey on Unsplash', note: 'end' },
    },
  ],
  '/ministries/|Coffee with the pastor': [
    {
      title: 'You with a coffee, ready to talk',
      person: true,
      detail: 'At a table in the fellowship hall or a local coffee shop. Relaxed, a phone is fine.',
      orientation: 'landscape',
      example: { file: 'pastor-portrait', credit: 'Susmit Sam on Unsplash' },
    },
  ],
  '/ministries/|Kids': [
    {
      title: 'The children’s room, ready for Sunday',
      detail:
        'The room set up with toys or a lesson out. No children’s faces without signed releases.',
      orientation: 'landscape',
      example: { file: 'nursery', credit: 'Atikah Akhtar on Unsplash' },
    },
  ],
  '/ministries/|Bible study and prayer': [
    {
      title: 'Open Bibles around a table',
      detail: 'The Wednesday group, from across the table. Hands and Bibles are enough.',
      orientation: 'landscape',
      example: { file: 'bible-study', credit: 'Mitchell Leach on Unsplash' },
    },
  ],
  '/ministries/|Music': [
    {
      title: 'The singers or players on a Sunday',
      detail: 'From the side or the back during worship, so the music leads and nobody poses.',
      orientation: 'landscape',
      example: { file: 'worship-wide', credit: 'Natalya Ukolova on Unsplash' },
    },
  ],
  '/ministries/|Fellowship': [
    {
      title: 'A meal after church',
      detail:
        'The fellowship hall with plates out and people talking. Ask before you share a face.',
      orientation: 'landscape',
      example: { file: 'after-service', credit: 'Connor Olson on Unsplash' },
    },
  ],
  '/ministries/|Greeters': [
    {
      title: 'A greeter at the front door',
      detail: 'Someone holding the door on a Sunday morning, taken from the path a guest walks up.',
      orientation: 'landscape',
      example: { file: 'front-door', credit: 'Roger Starnes Sr on Unsplash' },
    },
  ],
  '/what-we-believe/|Baptism': [
    {
      title: 'A baptism',
      detail:
        'In the baptistry or outdoors, taken from the side. Only with the family’s say-so; the baptistry empty works too.',
      orientation: 'landscape',
      example: { file: 'baptism', credit: 'Vince Fleming on Unsplash' },
    },
  ],
  '/leadership/|Jacob Wysong': [
    {
      title: 'You, head and shoulders',
      person: true,
      detail: 'The same photo as on Home works here. Natural light, a phone is fine.',
      orientation: 'portrait',
      example: { file: 'pastor-portrait', credit: 'Susmit Sam on Unsplash' },
    },
  ],
};

/** The cover of a News and notes post: one request, whatever the post. */
const JOURNAL_COVER: Shot = {
  title: 'A photo that goes with this post',
  detail: 'Something from the news you are sharing. Optional: a post reads fine without one.',
  orientation: 'landscape',
  example: { file: 'news-cover', credit: 'Ray Kim on Unsplash' },
};

// The photo break (photoBreakSection, 2026-11-21): a wide photo across the page. Its photo is
// required in the Studio, so an empty one only happens between adding the block and picking the
// photo. Before launch that slot shows the example; after launch an empty photo break draws nothing.
const PHOTO_BREAK: Shot = {
  title: 'A wide photo of Sunday morning',
  detail:
    'The sanctuary from the back during a hymn, or the building from across the road. Wide, with a calm patch in the lower left for the line of words.',
  orientation: 'landscape',
  example: { file: 'worship-wide', credit: 'Natalya Ukolova on Unsplash' },
};

// American spelling (audit 2026-10-25): a heading still spelled "neighbours" in the Studio finds the
// same shot as the renamed one.
// The path is the LIVE one and the heading is cleaned of stega, so the draft preview
// (`/preview/...`, every heading carrying click-to-edit markers) finds the same shots.
const keyOf = (path: string, heading: string) =>
  `${publicPath(path)}|${splitStega(heading)
    .cleaned.trim()
    .replace(/neighbour/gi, 'neighbor')}`;

/** Every shot asked for on one page, in slot order. */
export function shotsForPage(path: string): Shot[] {
  const prefix = keyOf(path, '');
  return Object.entries(SHOTS)
    .filter(([k]) => k.startsWith(prefix))
    .flatMap(([, v]) => v);
}

/** The request for a stand-in in a slot the list does not name: its own heading says what it is. */
const unlisted = (heading: string | undefined): Shot => ({
  title:
    heading === 'hero'
      ? 'The photograph at the top of this page'
      : heading?.trim() || 'A photograph for this place',
  detail: 'A photograph of your own goes here when you have one.',
  orientation: 'landscape',
});

/**
 * The request for one picture slot, or null when the slot has nothing to ask for: after launch, when
 * the church's own photo is in it, or when it is empty and no shot is listed for it. A stand-in is
 * always asked about, listed or not, so none is drawn without its label. `heading` must be the plain
 * heading (pass it through splitStega first on preview routes). `active` is for the tests, which ask
 * about both sides of launch day.
 */
export function shotFor(
  path: string,
  heading: string | undefined,
  index: number,
  img: unknown,
  active: boolean = CLIENT_NOTES_ACTIVE,
): Shot | null {
  if (!active) return null;
  const shot = heading ? SHOTS[keyOf(path, heading)]?.[index] : undefined;
  if (isStandInPhoto(img)) return shot ?? unlisted(heading);
  const hasPhoto = Boolean((img as { asset?: unknown } | null | undefined)?.asset);
  return hasPhoto ? null : (shot ?? null);
}

/**
 * What a picture slot has to show (PhotoSlot.astro): the request it still waits on, if any, and
 * whether there is a picture to draw at all. When there is not, the slot closes.
 */
export function slotFor(
  path: string,
  heading: string | undefined,
  index: number,
  img: unknown,
  active: boolean = CLIENT_NOTES_ACTIVE,
): { shot: Shot | null; drawn: boolean } {
  const shot = shotFor(path, heading, index, img, active);
  const hasPhoto = Boolean((img as { asset?: unknown } | null | undefined)?.asset);
  return { shot, drawn: shot ? standInFor(shot, img) !== null : hasPhoto };
}

/**
 * True when a picture slot holds a person's portrait (`person` on its first shot), so the slot's
 * photo or its Photo needed box opts into the flow layer's brick-course reveal. Unlike `shotFor` it
 * ignores launch and what fills the slot: the slot is a portrait either way. Keyed by page and
 * heading like the shots, so renaming the heading drops the reveal (the photo then fades in like
 * any other).
 */
export function isPortraitSlot(path: string, heading: string | undefined): boolean {
  if (!heading) return false;
  return SHOTS[keyOf(path, heading)]?.[0]?.person === true;
}

/** A post's cover slot: the request while the cover is empty or a stand-in, before launch. */
export function journalCoverShot(img: unknown, active: boolean = CLIENT_NOTES_ACTIVE): Shot | null {
  if (!active) return null;
  const hasPhoto = Boolean((img as { asset?: unknown } | null | undefined)?.asset);
  return hasPhoto && isStandInPhoto(img) ? JOURNAL_COVER : null;
}

// scaffold: porch-pages
/** The Contact porch's portrait (2026-12-13): the pastor, tall, before his own photo is in. */
const CONTACT_PORTRAIT: Shot = {
  title: 'You on the church steps',
  person: true,
  detail:
    'Standing by the front door, looking at the camera, in natural light. Hold the phone upright.',
  orientation: 'portrait',
  example: { file: 'pastor-portrait', credit: 'Susmit Sam on Unsplash' },
};

/** The Contact porch's portrait slot: the request while it is empty or a stand-in, before launch. */
export function contactPortraitShot(img: unknown): Shot | null {
  if (!CLIENT_NOTES_ACTIVE) return null;
  const hasPhoto = Boolean((img as { asset?: unknown } | null | undefined)?.asset);
  return !hasPhoto || isStandInPhoto(img) ? CONTACT_PORTRAIT : null;
}
// scaffold:end

/** A photo break's slot: the request while it is empty or a stand-in, before launch. */
export function photoBreakShot(img: unknown): Shot | null {
  if (!CLIENT_NOTES_ACTIVE) return null;
  const hasPhoto = Boolean((img as { asset?: unknown } | null | undefined)?.asset);
  return !hasPhoto || isStandInPhoto(img) ? PHOTO_BREAK : null;
}
