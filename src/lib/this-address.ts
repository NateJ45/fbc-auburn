// Links a visitor keeps (a calendar to follow, an event saved to their own) have to hold a whole
// address, and the build only knows the one in data/site.ts, which is the old review address until
// the launch. So the browser moves them to the address the visitor is on (2027-01-01): a calendar
// followed today then keeps updating after the launch. Put `data-built-host` on anything that holds
// such links, and call useThisAddress() from its script.

/** One link, moved from the build's host to this one, wherever in it the host is. */
export function atThisHost(href: string, built: string, here: string): string {
  const at = href.indexOf('://') + 3;
  return href.startsWith(built, at)
    ? href.slice(0, at) + here + href.slice(at + built.length)
    : // Held inside another service's link (Google's cid= or details=), so it is encoded.
      href.split(built).join(encodeURIComponent(here));
}

/** Every link inside a [data-built-host]. Safe to call twice: a moved one has nothing to move. */
export function useThisAddress(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-built-host]')) {
    const built = root.dataset.builtHost;
    if (!built || built === location.host) continue;
    for (const a of root.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      if (a.href.includes(built)) a.href = atThisHost(a.href, built, location.host);
    }
  }
}
