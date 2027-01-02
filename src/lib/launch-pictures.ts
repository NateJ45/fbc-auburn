// Safe to edit by hand
// =============================================================================
// Which pictures on the site are the church's own, and which are still stand-ins? (2027-01-02)
// =============================================================================
// Read from the pages themselves (scripts/launch.mjs opens every page in the sitemap), so there is no
// list of places to keep up to date. A picture is a stand-in when it comes from public/shot-examples/,
// or when its file in the content library is one (stand-in.ts). Every other photograph from the
// library is the church's own. Drawings and icons are not counted.
// =============================================================================
import type { Picture } from './launch-church.ts';
import { isStandInPhoto } from './stand-in.ts';

export interface Photo {
  standIn: boolean;
  /** Where it is: the heading it sits under, or '' at the top of the page. */
  place: string;
  /** For a stand-in, the picture the page is waiting for, as its label names it (StandInLabel.astro). */
  wanted: string;
}

/** The pictures on one page of the site. */
export interface PagePhotos {
  path: string;
  photos: Photo[];
}

/** What a reader sees of a piece of HTML: no tags, no codes, single spaces. */
const plain = (html: string): string =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:#39|#x27|apos);/gi, "'")
    .replace(/&(?:#34|quot);/gi, '"')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&(?:#38|amp);/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Is the picture or clip at this address a stand-in? Null for a drawing, an icon or anything else. */
export function standsIn(src: string, library: Picture[]): boolean | null {
  if (src.includes('/shot-examples/')) return true;
  const file = src.match(/cdn\.sanity\.io\/(image|file)s\/[^/]+\/[^/]+\/([\w-]+)\.(\w+)/);
  const id = file?.slice(1).join('-');
  return file && isStandInPhoto({ asset: library.find((p) => p._id === id) });
}

const attrOf = (tag: string, name: string): string =>
  plain(tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1] ?? '');

/** Every picture and clip in the main part of a page, in order. */
export function photosOn(html: string, library: Picture[]): Photo[] {
  const main = (html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '').replace(
    /<(template|noscript|script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi,
    ' ',
  );
  const all: Photo[] = [];
  let place = '';
  for (const section of main.split(/(?=<section\b)/i)) {
    const [, level, words] = section.match(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/i) ?? [];
    // The section with the page's own title is its top. One with no heading belongs to the last.
    if (level) place = level === '1' ? '' : plain(words);
    const here: Photo[] = [];
    for (const [tag] of section.matchAll(/<(?:img|video)\b[^>]*>/gi)) {
      const standIn = standsIn(attrOf(tag, 'src'), library);
      if (standIn !== null) here.push({ standIn, place, wanted: '' });
    }
    // The clip at the top of Home starts by itself over its still (HomeHero.astro): one place, and it
    // is the church's own when both are.
    const clip = standsIn(attrOf(section, 'data-hero-video'), library);
    if (clip !== null && !here.length) here.push({ standIn: clip, place, wanted: '' });
    if (clip && !here.some((p) => p.standIn)) here[0].standIn = true;
    // One label to a stand-in, in the same order; anything else is not guessed at.
    const standIns = here.filter((p) => p.standIn);
    const names = [...section.matchAll(/\sdata-stand-in="([^"]+)"/gi)].map((m) => plain(m[1]));
    if (names.length === standIns.length) standIns.forEach((p, i) => (p.wanted = names[i]));
    all.push(...here);
  }
  return all;
}

/** How many of the pictures on the site are still stand-ins. */
export function countPhotos(pages: PagePhotos[]): { all: number; standIns: number } {
  const photos = pages.flatMap((p) => p.photos);
  return { all: photos.length, standIns: photos.filter((p) => p.standIn).length };
}

/**
 * One line to a place: 'Home, "Bring the kids": the children's room.' With no names to give, it says
 * how many there are, when there is more than one.
 */
export function byPlace(all: { page: string; place: string; name: string }[]): string {
  const places = new Map<string, string[]>();
  for (const { page, place, name } of all) {
    const at = place ? `${page}, "${place}"` : `${page}, the top`;
    places.set(at, [...(places.get(at) ?? []), name]);
  }
  return [...places]
    .map(([at, names]) => {
      const known = names.filter(Boolean);
      if (known.length) return `${at}: ${known.join('; ')}.`;
      return names.length > 1 ? `${at} (${names.length} pictures).` : `${at}.`;
    })
    .join('\n');
}
