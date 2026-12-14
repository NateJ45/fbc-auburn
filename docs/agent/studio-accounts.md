# Studio "Church accounts" (this site only, 2026-12-13)

A Studio tool under **Keep it running** that lists the services the website leans on, so the pastor can see at a
glance which are connected, who holds each login and when anything renews. Auburn's own, not a starter copy.
Registered like the other tools: `auburnAccounts()` in `sanity.config.ts` (before the kit), the name in
`SHELL_GROUPS`, a line icon in `SHELL_ICONS` and a hover line in `SHELL_HINTS` (`src/sanity/shell/AuburnShell.tsx`),
and `'accounts'` in `toolOrder` (`src/sanity/kit.config.ts`). It is NOT in `staffTools`, so a Helper never sees it.

## Pieces

- **Data**: `src/config/accounts.ts` (`ACCOUNTS`), one typed row per service: name, one line on what it does for the
  website, a line icon key, who holds the login (a role: `Pastor Jacob` or `Your web studio`), a `base` status, an
  optional `signal` and `onFalse`, an optional note, an optional `renews` date and the service's public sign-in
  address. The nine rows: Tithely, Facebook, TikTok, YouTube (not set up), Google Analytics and Search Console (not
  set up, switched on at launch), Cloudflare (hosting, the domain, email forwarding), Resend (the website's own
  emails from mail.firstauburn.org), the WhatsApp prayer group (waiting on the pastor) and the firstauburn.org
  domain (renews 2027-12-12).
- **Rules**: `src/lib/studio-accounts.ts`, pure and unit tested (`studio-accounts.test.ts`): `resolveStatus`
  (a live yes is Connected, a live no is the row's `onFalse`, no answer keeps `base`), `daysUntil`,
  `renewalFlag` (due within 30 days, today included, or overdue), `accountRows`, `groupAccounts` (Connected above
  Not set up; inside a group: needs attention, then an overdue or due-soon renewal soonest first, then the order in
  the config) and `formatRenewal`.
- **Screen**: `src/sanity/accounts/AccountsTool.tsx` with `accounts.css.ts`, on the shared surface system
  (`src/sanity/ui/surface.ts`, `status.tsx` `TonePill`, `EmptyState`). A "Connected" card above a "Not set up yet"
  card; each row has a line icon (no logos), the name, what it does, a status pill (ok, warn or quiet), "Login held
  by", "Renews", and an Open button (new tab, `rel="noopener noreferrer"`). Under 760px of pane a row stacks and Open
  goes full width. Checked at 1440, 375 and 320 with no sideways overflow.

## Live health (optional, silent)

## Studio logins (2026-12-14)

A last group under the services, **Studio logins**, for administrators: one row per person who can sign in (avatar initials, name, role, "Last seen Dec 3") with a status pill, **Active**, **Never signed in** or **Invite sent** (with "Invited Dec 10"), pending invitations first. A pending row has **Resend**: it asks first ("Send bo@example.com a fresh invitation? The old link stops working."), then calls the People route's own `resend` action (`POST /api/studio/people/`, PORTABLE, revoke then invite again; **no new server route**), and says "A new invitation is on its way to ...". The tool rests that address for 10 minutes after a send (`auburn-invite-resent` in localStorage; `RESEND_COOLDOWN_MS`), since the route itself has no rate limit (for the starter: add one there). The group is silent when the route is not set up or the person is not an administrator (it answers 403). Rules in `src/lib/studio-logins.ts` (tested); the data is the People route's `members` (with `lastSeenAt`) and `invites`. Rows show names and the invited email only to administrators, who already see them in People.

`useAccountSignals` makes two quiet reads: Site settings (`givingUrl`, `youtubeChannelId`, `socialLinks[].platform`,
through the editor's own Studio session) and the deploy route through `useLiveData` (`/api/studio/deploy-status/`).
Tithely, Facebook, TikTok and YouTube turn Connected when their link is in Site settings; Cloudflare turns Needs
attention when the newest deploy failed. If a read fails or the route is unconfigured the row keeps its `base`
status and nothing says why. Nothing else is read, and no secret is ever read or stored.

## Public-safe rules

The repo is public: no passwords, tokens, prices, email addresses or phone numbers in `accounts.ts` (the three
church addresses `jacob@`, `pastor@` and `web@` appear only as local parts in one sentence). A test fails on an
email, a phone number or a price. Who holds a login is a role, never a name with contact details. Renewal dates are
fine. Costs live in the vault.

## Changing it

Add a service: add a row to `ACCOUNTS` (and an icon in `ICONS` in `AccountsTool.tsx` if none fits), keep the count in
the test. A status the tool cannot see (the WhatsApp group, Google Analytics after launch) is changed by editing
`base` and `note`; at launch flip Analytics to `connected` and drop its note. A new live check is a new `AccountSignal`
plus a line in `useAccountSignals`.
