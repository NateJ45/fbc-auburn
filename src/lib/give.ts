// Safe to edit by hand
// The Give links. Every "Give" in the header, menu and footer opens the site's own Give page
// (2027-01-01). From 2026-10-18 they jumped straight to the online giving link once one was set; an
// older member who pressed Give landed on a page headed by a company she had never heard of, and never
// found where to mail a check. The Give page now leads with "Give online" and says who handles the
// card. The online link itself is Site settings > Church facts > Online giving link, or {giving}.
// Pure, so give.test.ts runs it under node --test.

/** The site's own Give page. */
export const GIVE_PATH = '/give/';

/** The giving service's name, for "Tithe.ly handles the card", or null for a service not known here. */
export function givingService(url?: string | null): string | null {
  try {
    const host = new URL(url ?? '').hostname.replace(/^www\./, '');
    return /(^|\.)(tithe\.ly|tithely\.com)$/.test(host) ? 'Tithe.ly' : null;
  } catch {
    return null;
  }
}

/** Who is paid and who handles the card, in one plain line for both Give blocks. */
export function givingLine(church: string, url?: string | null): string {
  const service = givingService(url);
  return service
    ? `Your gift goes to ${church}. ${service}, the giving service the church uses, handles the card.`
    : `Your gift goes to ${church}, through the church’s secure giving page.`;
}
