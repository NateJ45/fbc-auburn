# One page for launch day

_January 2, 2027._ [`RUNBOOK.md`](../../../RUNBOOK.md) is new: "Launch day" in eight steps, who does
each, how long it takes, the commands in PowerShell, and how to go back. It says only what a command
cannot do, since `npm run launch:check` reads what is left and `npm run launch -- --write` makes every
change in the code.

Launch used to be written down in five places that did not agree: `docs/PENDING.md` (by hand, file by
file), the checklists in `OPERATIONS.md` and `docs/bootstrap/setup-checklist.md` (the starter's, for a
new project), `docs/agent/analytics.md` and the pre-launch list in `docs/agent/seo.md`. Each points to
the one page now and has lost its own copy.

What stays open after launch is still in `docs/PENDING.md`, under "firstauburn.org": church mail,
`includeSubDomains`, Crawler Hints, and codes or print made before launch.

## The check counts the pictures

Launch opens on the church's own photographs and clips (Nathan, January 2, 2027). So
`npm run launch:check` now opens every page in the sitemap and says how many pictures are still
stand-ins, naming each by page, place and the picture it waits for (`src/lib/launch-pictures.ts`).

- A stand-in saved in the Studio would still be there afterwards. It stops the launch on any page, and
  cannot be accepted.
- A place with nothing saved in it shows an example until launch and then closes. It stops the launch
  too, until Nathan accepts it by name, and the launch pull request lists every one.
- The top of Home has one answer, the church's own clip or photo. No picture, and the drawing of the
  church at dusk, no longer count as settled, here or in Pastor Jacob's list in the Studio.

`npm run launch:verify` also catches an example left on a page.
