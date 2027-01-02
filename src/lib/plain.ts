// Safe to edit by hand
// What an editor typed, as plain words. In the Studio's preview a string arrives with an invisible payload (stega);
// anything that compares, matches or measures typed text passes it through here first.
//
// A file of its own, with nothing behind it, because browser scripts need it (planner.ts, porch.ts, showcase.ts).
// While it lived in church-facts.ts, a page that used one of those was sent all of Church facts and the calendar's
// arithmetic too (2027-01-02, tests/page-weight.spec.ts). church-facts.ts still passes it on.

/** Strip stega's invisible payload and trim; '' for anything not a string. */
export function plain(value?: string | null): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[​-‏﻿\u{E0000}-\u{E007F}]/gu, '').trim();
}
