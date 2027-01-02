// Safe to edit by hand
// What `npm run launch:verify` asks of every page after launch (scripts/launch.mjs, 2027-01-02).
// Pure: a page's answer goes in, the problems come out in plain words (launch-verify.test.ts).
import type { Picture } from './launch-church.ts';
import { photosOn, standsIn } from './launch-pictures.ts';
import { NOTE_NAMES } from './unfinished.ts';

export interface Answer {
  path: string;
  status: number;
  /** The X-Robots-Tag header, or ''. */
  robots: string;
  html: string;
}

const NOTE = new RegExp(
  `(?:\\[|&#91;|&lbrack;)(?:${NOTE_NAMES.join('|')})\\b[^\\]\\n<]{0,60}`,
  'i',
);

/** One attribute of the first tag that matches, whatever order its attributes are in. */
function attr(html: string, tag: RegExp, name: string): string {
  const found = html.match(tag)?.[0] ?? '';
  return found.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1] ?? '';
}

/** The picture shown when a link to the page is texted, or ''. */
export const shareImage = (html: string): string =>
  attr(html, /<meta\b[^>]*property="og:image"[^>]*>/i, 'content').replaceAll('&amp;', '&');

/** A page's own photo (a post, an event) is served by the picture library, which is right too. */
const LIBRARY = 'https://cdn.sanity.io/';

/** What is wrong, page by page. A fault on more than three of them is said once, with a count. */
export function sayOnce(sick: { path: string; problem: string }[], them = 'pages'): string[] {
  const kinds = new Map<string, typeof sick>();
  for (const s of [...sick].sort((a, b) => a.path.localeCompare(b.path))) {
    const kind = s.problem.replace(/https?:\/\/\S+/g, '');
    kinds.set(kind, [...(kinds.get(kind) ?? []), s]);
  }
  return [...kinds.values()].flatMap((all) =>
    all.length > 3
      ? [`${all[0].path} ${all[0].problem}. So do ${all.length - 1} more ${them}.`]
      : all.map((s) => `${s.path} ${s.problem}.`),
  );
}

const OLD_ADDRESS = /[\w-]+\.workers\.dev/i;

/**
 * What is wrong with a page that should be open to everybody at `https://<domain>`. `library` is the
 * content library, whose files say which pictures are stand-ins.
 */
export function pageProblems(a: Answer, domain: string, library: Picture[] = []): string[] {
  if (a.status !== 200) return [`answers ${a.status || 'nothing'} instead of opening`];
  const bad: string[] = [];
  const own = `https://${domain}${a.path}`;
  if (/noindex/i.test(a.robots)) bad.push('tells Google to stay away (its header)');
  if (/noindex/i.test(attr(a.html, /<meta\b[^>]*name="robots"[^>]*>/i, 'content')))
    bad.push('tells Google to stay away (in the page)');
  const canonical = attr(a.html, /<link\b[^>]*rel="canonical"[^>]*>/i, 'href');
  if (canonical !== own) bad.push(`gives its address as ${canonical || 'nothing'}, not ${own}`);
  const shared = attr(a.html, /<meta\b[^>]*property="og:url"[^>]*>/i, 'content');
  if (shared !== own)
    bad.push(`gives a shared link the address ${shared || 'nothing'}, not ${own}`);
  const image = shareImage(a.html);
  if (!image) bad.push('has no picture to show when its link is texted');
  else if (!image.startsWith(`https://${domain}/`) && !image.startsWith(LIBRARY))
    bad.push(`shows a picture from ${image} when its link is texted`);
  else if (standsIn(image, library)) bad.push('shows a stand-in picture when its link is texted');
  // The words a visitor can read: no scripts, no styles, no comments.
  const words = a.html.replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, ' ');
  const note = words.match(NOTE)?.[0];
  if (note) bad.push(`holds a private note: ${note}`);
  for (const [found, say] of [
    // Visitors do not see these before launch (the site opens with the notes off), so "holds".
    [/Photo needed|yours goes here/i, 'still holds the notes for Jacob or a "photo needed" box'],
    [/\bdata-sample-tag\b/i, 'lists something made up (a "Sample" tag)'],
  ] as const)
    if (found.test(words)) bad.push(say);
  // By its label, by where it comes from, or by its file in the content library.
  if (
    /\bdata-stand-in=|\/shot-examples\//i.test(words) ||
    photosOn(a.html, library).some((p) => p.standIn)
  )
    bad.push('shows a stand-in picture');
  // What Google reads (the ld+json) counts here; the other scripts hold no address of ours.
  const read = a.html.replace(
    /<script(?![^>]*ld\+json)\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi,
    ' ',
  );
  if (OLD_ADDRESS.test(read)) bad.push('still names the review address');
  return bad;
}

/** What is wrong with the page list Google is given: every address in it has to be the church's. */
export function sitemapProblems(addresses: string[], domain: string): string[] {
  if (!addresses.length) return ['There is no page list (sitemap), so no page was checked.'];
  const other = addresses.filter((u) => !u.startsWith(`https://${domain}/`));
  return other.length
    ? [
        `The page list (sitemap) names ${other.length} of ${addresses.length} pages at another address, such as ${other[0]}.`,
      ]
    : [];
}

/** The feeds and calendars a page links to: what other apps read, and nobody looks at. */
export const feedsOf = (html: string): string[] =>
  [...html.matchAll(/\shref="(?:https?:\/\/[^/"]+)?(\/[^"?#]+\.(?:xml|ics))"/gi)].map((m) => m[1]);

/** What is wrong with a feed, a calendar or the page for AI assistants. */
export function feedProblems(
  a: Pick<Answer, 'path' | 'status' | 'html'>,
  domain: string,
): string[] {
  if (a.status !== 200) return [`answers ${a.status || 'nothing'} instead of opening`];
  if (OLD_ADDRESS.test(a.html)) return ['still names the review address'];
  return a.html.includes(`https://${domain}`) ? [] : [`does not name https://${domain}`];
}

/** What is wrong with robots.txt for a site that is open to everybody. */
export function robotsProblems(text: string, domain: string): string[] {
  const bad: string[] = [];
  if (/^Disallow:\s*\/\s*$/im.test(text)) bad.push('robots.txt closes the whole site');
  if (!text.includes(`Sitemap: https://${domain}/sitemap-index.xml`))
    bad.push(`robots.txt does not point to the page list at https://${domain}`);
  return bad;
}
