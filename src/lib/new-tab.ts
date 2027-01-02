// Safe to edit by hand
// Does this link open a new tab? One answer for every link an editor can type (2027-01-02): only an
// address on somebody else's website, or a link with "Open in new tab" ticked. Each block used to
// ask whether the address was typed in the "web address" field instead, and our own pages are typed
// there too, so on a phone "Tell us you're coming" took the back button away.

/** The church's own addresses: the public one, and the one in use before launch. */
const OWN_HOSTS = ['firstauburn.org', 'fbc-auburn.nathanjnixon86.workers.dev'];

/** True for an address on somebody else's website. */
export function isOtherSite(href: string | null | undefined): boolean {
  const host = /^(?:https?:)?\/\/([^/?#:]+)/i.exec((href ?? '').trim())?.[1];
  return Boolean(host) && !OWN_HOSTS.includes(host!.toLowerCase().replace(/^www\./, ''));
}

/** An email, a phone number and a jump on the same page never open a tab, ticked or not. */
export function opensNewTab(href: string | null | undefined, ticked?: boolean | null): boolean {
  if (!href || /^(mailto:|tel:|sms:|#)/i.test(href)) return false;
  return ticked === true || isOtherSite(href);
}

/** What that puts on the link: `<a href={href} {...newTab(href, link.openInNewTab)}>`. */
export function newTab(
  href: string | null | undefined,
  ticked?: boolean | null,
): { target?: '_blank'; rel?: 'noopener noreferrer' } {
  return opensNewTab(href, ticked) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}
