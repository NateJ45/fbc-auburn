// Safe to edit by hand
// =============================================================================
// Which pictures on the site are the church's own, and which are still stand-ins? (2027-01-02)
// =============================================================================
// Read from the pages themselves (scripts/launch.mjs opens every page in the sitemap), so there is no
// list of places to keep up to date. A picture is an example when it comes from public/shot-examples/,
// and a saved stand-in when its file in the content library is one (stand-in.ts). Every other
// photograph from the library is the church's own. Drawings and icons are not counted.
//
// The difference matters at launch: an example goes and its place closes, a saved stand-in stays.
// =============================================================================
import type { Picture } from './launch-church.ts';
import { isStandInPhoto } from './stand-in.ts';

export interface Photo {
  kind: 'own' | 'saved' | 'example';
  /** Where it is: the heading it sits under, or '' at the top of the page. */
  place: string;
  /** For a stand-in, the picture the page is waiting for, when the page says. */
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

/** Whose picture or clip this address is, or null for a drawing, an icon or anything else. */
function kindOf(src: string, library: Map<string, Picture>): Photo['kind'] | null {
  if (src.includes('/shot-examples/')) return 'example';
  const file = src.match(/cdn\.sanity\.io\/(image|file)s\/[^/]+\/[^/]+\/([\w-]+)\.(\w+)/);
  if (!file) return null;
  const picture = library.get(file.slice(1).join('-'));
  return picture && isStandInPhoto({ asset: picture }) ? 'saved' : 'own';
}

/** Every picture and clip in the main part of a page, in order. */
export function photosOn(html: string, pictures: Picture[]): Photo[] {
  const library = new Map(pictures.map((p) => [p._id, p]));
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
    const attrOf = (tag: string, name: string) =>
      plain(tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1] ?? '');
    for (const [tag] of section.matchAll(/<(?:img|video)\b[^>]*>/gi)) {
      const attr = (name: string) => attrOf(tag, name);
      const kind = kindOf(attr('src'), library);
      // ShotRequest.astro describes an example as "Example: the children's room".
      const asked = attr('alt').match(/^Example: (.+)/)?.[1] ?? '';
      if (kind) here.push({ kind, place, wanted: kind === 'own' ? '' : asked });
    }
    // The clip at the top of Home starts by itself over its still (HomeHero.astro): one place, and a
    // visitor sees the clip.
    const clip = kindOf(attrOf(section, 'data-hero-video'), library);
    if (clip && !here.some((p) => p.kind !== 'own')) {
      if (here[0]) here[0].kind = clip;
      else here.push({ kind: clip, place, wanted: '' });
    }
    // The label on a stand-in can name the picture too. One name to a stand-in, in the same order;
    // anything else is not guessed at.
    const standIns = here.filter((p) => p.kind !== 'own');
    const named = [...section.matchAll(/\sdata-stand-in="([^"]+)"/gi)].map((m) => plain(m[1]));
    if (named.length === standIns.length) standIns.forEach((p, i) => (p.wanted = named[i]));
    all.push(...here);
  }
  return all;
}

/** How many of the pictures on the site are still stand-ins. */
export function countPhotos(pages: PagePhotos[]): { all: number; standIns: number } {
  const photos = pages.flatMap((p) => p.photos);
  return { all: photos.length, standIns: photos.filter((p) => p.kind !== 'own').length };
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
