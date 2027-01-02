// Safe to edit by hand
// =============================================================================
// typed-address: an address typed the way it was said still finds its page
// =============================================================================
// Somebody hears "first auburn dot org slash visit" in church and types what they
// heard: /Visit, /planyourvisit, "/plan your visit", or /visit. with the full stop
// of the sentence it stood in. An address is strict about all of that, so each one
// ended on "We could not find that page".
//
// Only a "not found" is looked at again, so an address with a page of its own can
// never change. The pages come from the site's own sitemap, so there is no list
// here to keep up to date. Short links (/visit, /kids) are not in the sitemap; for
// those the address is put in small letters and asked for again.
//
// Used by src/auburn-worker.ts. Nothing here runs for an address that works.
// =============================================================================

/** Not pages: what lies inside the editor, private links, and files the site asks for by itself. */
const NOT_A_PAGE = /^\/(?:[_.]|(?:api|preview|private)(?:\/|$)|studio\/.)|\.[a-z0-9]{2,5}\/?$/i;
const LONGEST = 120;

function decoded(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

const partsOf = (path: string) =>
  decoded(path)
    .normalize('NFKD')
    .toLowerCase()
    .split('/')
    .map((part) =>
      part
        .replace(/['\u2019\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    )
    .filter(Boolean);

/** "/Plan Your Visit." as the site would write it: "/plan-your-visit/". */
export const tidied = (path: string): string => `/${partsOf(path).join('/')}/`.replace('//', '/');

/** As people say it, so "/planyourvisit" and "/plan-your-visit/" are the same. */
export const spoken = (path: string): string => partsOf(path).join('/').replaceAll('-', '');

/** The path of every page named in a sitemap file. */
export const pagesIn = (sitemap: string): string[] =>
  [...sitemap.matchAll(/<loc>\s*https?:\/\/[^/<]+(\/[^<\s]*)\s*<\/loc>/g)].map((found) => found[1]);

/** Where an address that was not found should lead, or null to leave it not found. */
export function typedAddress(path: string, pages: string[]): string | null {
  if (path.length > LONGEST || NOT_A_PAGE.test(path)) return null;
  const said = spoken(path);
  if (!said) return null;
  const page = pages.find((each) => spoken(each) === said) ?? tidied(path);
  return page === path ? null : page;
}

/** The site's own answer, unless it is "not found" for an address we can read after all. */
export async function withTypedAddress(
  request: Request,
  answer: Response,
  sitemap: () => Promise<string>,
): Promise<Response> {
  if (answer.status !== 404 || (request.method !== 'GET' && request.method !== 'HEAD')) {
    return answer;
  }
  const url = new URL(request.url);
  if (url.pathname.length > LONGEST || NOT_A_PAGE.test(url.pathname)) return answer;
  const pages = pagesIn(await sitemap().catch(() => ''));
  const to = typedAddress(url.pathname, pages);
  if (!to) return answer;
  await answer.body?.cancel().catch(() => undefined);
  return new Response(null, { status: 302, headers: { Location: to + url.search } });
}
