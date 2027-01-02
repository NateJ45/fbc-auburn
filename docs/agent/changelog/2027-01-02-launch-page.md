# One page for launch day

_January 2, 2027._ [`RUNBOOK.md`](../../../RUNBOOK.md) is new: "Launch day" in eight steps, who does
each, how long it takes, the commands in PowerShell, and how to go back. It says only what a command
cannot do, since `npm run launch:check` reads what is left and `npm run launch -- --write` makes every
change in the code.

Launch used to be written down in six places that did not agree: `docs/PENDING.md` (by hand, file by
file), the checklists in `OPERATIONS.md` and `docs/bootstrap/setup-checklist.md` (the starter's, for a
new project), `docs/agent/analytics.md`, `docs/agent/studio-accounts.md` and the pre-launch list in
`docs/agent/seo.md`. Each points to the one page or the command now, and has lost its own copy.

What stays open after launch is still in `docs/PENDING.md`, under "firstauburn.org": church mail,
`includeSubDomains`, Crawler Hints, and codes or print made before launch.

## The check counts the pictures

Launch opens on the church's own photographs and clips (Nathan, January 2, 2027). So
`npm run launch:check` now opens every page in the sitemap and says how many pictures are still
stand-ins, naming each by page, place and the picture it waits for (`src/lib/launch-pictures.ts`).

- Every stand-in stops the launch, an example or one saved in the Studio, until Nathan accepts them by
  name. Launch takes them all out by itself (`withoutStandIns()` in `src/lib/stand-in.ts`), and its pull
  request lists the places that close.
- The top of Home has one answer, the church's own clip or photo. No picture, and the drawing of the
  church at dusk, no longer count as settled, here or in Pastor Jacob's list in the Studio.
- `npm run launch:verify` looks at the file behind every picture, so a stand-in is caught with or without
  its label, on a page and in the picture shown when a link is texted.

## What the rehearsal on GitHub found

The whole test suite ran on a launched copy (pull request 531, closed). 458 browser tests passed. Two
things had only been true before launch:

- Six tests in `tests/portrait-reveal.spec.ts` used the portraits on Home and Leadership. Those were
  "Photo needed" boxes, which go at launch. The tests stand on the styleguide's fixed people now.
- The footer kept room for the "For Jacob" pill after the pill was gone. It does so only while the pill is
  on the page now.

`RUNBOOK.md` says how to rehearse again a day or two before. A second try on the same day gets a branch
of its own.

Two smaller things: `npm run launch:verify` stopped at its last line on the real address, because of a
name left behind by a rename, so the linter now stops on a name that nothing defines, in every script. And
a change to `RUNBOOK.md` alone no longer starts a deploy.
