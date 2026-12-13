// Safe to edit by hand
// =============================================================================
// Church accounts: the services the website leans on (Studio tool "Church accounts")
// =============================================================================
// One row per service, read by src/sanity/accounts/AccountsTool.tsx and sorted by
// src/lib/studio-accounts.ts. This repo is public, so this file holds NO secrets,
// NO prices and NO personal contact details: only a service's name, what it does for
// the website, WHO holds the login as a role ("Pastor Jacob" or "Your web studio",
// never an email address or a phone number), an optional renewal date and the public
// address of the service's own sign-in page.
//
// `base` is the status when nothing live says otherwise. `signal` names a live check the
// tool can make quietly (a Site settings field, the last deploy); when the check answers
// it decides the status (true: Connected, false: `onFalse`), and when it cannot answer
// (offline, not signed in) the row keeps `base`. To add a service, add a row here;
// to change a status the tool cannot see, change `base`.
// =============================================================================

/** The line icon a row wears (drawn in AccountsTool.tsx from @sanity/icons). */
export type AccountIcon =
  | 'giving'
  | 'facebook'
  | 'video'
  | 'tiktok'
  | 'analytics'
  | 'hosting'
  | 'email'
  | 'chat'
  | 'domain';

/** Who holds the login: a role, never a person's contact details. */
export type AccountHolder = 'Pastor Jacob' | 'Your web studio';

export type AccountStatus = 'connected' | 'attention' | 'not-set-up';

/** Live checks the tool knows how to make (see useAccountSignals in AccountsTool.tsx). */
export type AccountSignal = 'giving' | 'facebook' | 'tiktok' | 'youtube' | 'deploy';

export interface AccountDef {
  id: string;
  name: string;
  /** One line on what it does for the website, in plain words. */
  does: string;
  icon: AccountIcon;
  holder: AccountHolder;
  /** The status when no live check answers. */
  base: AccountStatus;
  signal?: AccountSignal;
  /** The status when the live check says no (default: not set up). */
  onFalse?: AccountStatus;
  /** A short line shown while the account is not connected or needs a look. */
  note?: string;
  /** The next renewal, as YYYY-MM-DD. Leave out when nothing renews. */
  renews?: string;
  /** The service's own public sign-in or dashboard page (https). */
  openUrl: string;
  /** Words for the Open button, if "Open" alone is unclear. */
  openLabel?: string;
}

export const ACCOUNTS: AccountDef[] = [
  {
    id: 'tithely',
    name: 'Tithely',
    does: 'Takes online gifts. Every Give button on the website goes to its giving page.',
    icon: 'giving',
    holder: 'Pastor Jacob',
    base: 'connected',
    signal: 'giving',
    onFalse: 'not-set-up',
    note: 'The giving link is not in Site settings yet.',
    openUrl: 'https://tithe.ly',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    does: 'The church page, the live stream on Sundays and the posts the website draws from.',
    icon: 'facebook',
    holder: 'Pastor Jacob',
    base: 'connected',
    signal: 'facebook',
    onFalse: 'not-set-up',
    note: 'The page is not linked in Site settings yet.',
    openUrl: 'https://www.facebook.com',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    does: 'Short videos from Pastor Jacob, linked from the website and used for sermon clips.',
    icon: 'tiktok',
    holder: 'Pastor Jacob',
    base: 'connected',
    signal: 'tiktok',
    onFalse: 'not-set-up',
    note: 'The account is not linked in Site settings yet.',
    openUrl: 'https://www.tiktok.com',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    does: 'Will hold full sermon videos. The newest one then shows on Home and on Watch.',
    icon: 'video',
    holder: 'Pastor Jacob',
    base: 'not-set-up',
    signal: 'youtube',
    onFalse: 'not-set-up',
    note: 'Not set up yet. Once the church has a channel, its ID goes in Site settings.',
    openUrl: 'https://studio.youtube.com',
  },
  {
    id: 'analytics',
    name: 'Google Analytics and Search Console',
    does: 'Count visitors and show how people find the website. The numbers appear in the Report.',
    icon: 'analytics',
    holder: 'Your web studio',
    base: 'not-set-up',
    note: 'Switched on when the website launches.',
    openUrl: 'https://analytics.google.com',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    does: 'Hosts the website and the domain, and forwards the church addresses (jacob@, pastor@ and web@) to real inboxes.',
    icon: 'hosting',
    holder: 'Your web studio',
    base: 'connected',
    signal: 'deploy',
    onFalse: 'attention',
    note: 'The last update to the website did not go through. Your web studio has been told.',
    openUrl: 'https://dash.cloudflare.com',
  },
  {
    id: 'resend',
    name: 'Resend',
    does: "Sends the website's own emails (form messages, sign-up confirmations) from mail.firstauburn.org.",
    icon: 'email',
    holder: 'Your web studio',
    base: 'connected',
    openUrl: 'https://resend.com/login',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp prayer group',
    does: 'Where prayer requests are shared. A join link can sit on the Prayer page once it exists.',
    icon: 'chat',
    holder: 'Pastor Jacob',
    base: 'not-set-up',
    note: 'Waiting on Pastor Jacob.',
    openUrl: 'https://web.whatsapp.com',
  },
  {
    id: 'domain',
    name: 'firstauburn.org (the web address)',
    does: 'The address people type. If it lapses, the website and the church email stop working.',
    icon: 'domain',
    holder: 'Your web studio',
    base: 'connected',
    renews: '2027-12-12',
    openUrl: 'https://dash.cloudflare.com',
  },
];
