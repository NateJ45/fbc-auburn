// Safe to edit by hand
// What `npm run launch:verify` asks of every page after launch (scripts/launch.mjs, 2027-01-02).
// Pure: a page's answer goes in, the problems come out in plain words (launch-verify.test.ts).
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

/** What is wrong with a page that should be open to everybody at `https://<domain>`. */
export function pageProblems(a: Answer, domain: string): string[] {
  if (a.status !== 200) return [`answers ${a.status || 'nothing'} instead of opening`];
  const bad: string[] = [];
  const own = `https://${domain}${a.path}`;
  if (/noindex/i.test(a.robots)) bad.push('tells Google to stay away (its header)');
  if (/noindex/i.test(attr(a.html, /<meta\b[^>]*name="robots"[^>]*>/i, 'content')))
    bad.push('tells Google to stay away (in the page)');
  const canonical = attr(a.html, /<link\b[^>]*rel="canonical"[^>]*>/i, 'href');
  if (canonical !== own) bad.push(`gives its address as ${canonical || 'nothing'}, not ${own}`);
  const image = shareImage(a.html);
  if (!image) bad.push('has no picture to show when its link is texted');
  else if (!image.startsWith(`https://${domain}/`) && !image.startsWith(LIBRARY))
    bad.push(`shows a picture from ${image} when its link is texted`);
  // The words a visitor can read: no scripts, no styles, no comments.
  const words = a.html.replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, ' ');
  const note = words.match(NOTE)?.[0];
  if (note) bad.push(`shows a private note: ${note}`);
  for (const [found, say] of [
    [/Photo needed|yours goes here/i, 'shows a "photo needed" box'],
    [/Stand-in photograph/i, 'shows a stock photo, labelled "Stand-in photograph"'],
    [/\bdata-sample-tag\b/i, 'lists something made up (a "Sample" tag)'],
  ] as const)
    if (found.test(words)) bad.push(say);
  // What Google reads (the ld+json) counts here; the other scripts hold no address of ours.
  const read = a.html.replace(
    /<script(?![^>]*ld\+json)\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi,
    ' ',
  );
  if (/[\w-]+\.workers\.dev/i.test(read)) bad.push('still names the review address');
  return bad;
}

/** What is wrong with robots.txt for a site that is open to everybody. */
export function robotsProblems(text: string, domain: string): string[] {
  const bad: string[] = [];
  if (/^Disallow:\s*\/\s*$/im.test(text)) bad.push('robots.txt closes the whole site');
  if (!text.includes(`Sitemap: https://${domain}/sitemap-index.xml`))
    bad.push(`robots.txt does not point to the page list at https://${domain}`);
  return bad;
}
