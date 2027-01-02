# Runbook

What to do on the days that matter, one page each. How things work is in `OPERATIONS.md`.

## Launch day

About ten minutes of Nathan's time, spread over half an hour. Any day but Saturday or Sunday, when
people are looking up the service times.

Nothing here is a list to check off by hand. `npm run launch:check` reads the website and says what is
left, on any day, and the launch command makes every change in the code. These steps are what a
command cannot do.

|     | What                                                                                                                                                                                                             | Who              | How long                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------- |
| 1   | **The yes.** Pastor Jacob says, in writing, that the site can open.                                                                                                                                              | Jacob            |                                    |
| 2   | **See what is left.** Run the check, and settle what it says stops the launch.                                                                                                                                   | Nathan           | 1 minute, plus what it finds       |
| 3   | **Take the samples down**, if the check still lists them.                                                                                                                                                        | Nathan           | 2 minutes                          |
| 4   | **Send two test messages** on https://firstauburn.org: a prayer request, and a "We are coming". Jacob watches them arrive.                                                                                       | Nathan and Jacob | 3 minutes                          |
| 5   | **Launch.** Run the command, wait for the checks on the pull request it opens, and merge it.                                                                                                                     | Nathan           | 1 minute, then about 10 of waiting |
| 6   | **Check it from outside.**                                                                                                                                                                                       | Nathan           | 1 minute                           |
| 7   | **Tell Google.** In Search Console, under Sitemaps, send `https://firstauburn.org/sitemap-index.xml`. In Google Analytics, open Realtime, visit the site in an ordinary browser window, and see yourself arrive. | Nathan           | 3 minutes                          |
| 8   | **The next morning**, once Google Analytics shows the first day: turn the Report on, and Jacob tells people.                                                                                                     | Nathan and Jacob | 5 minutes                          |

### The commands

In PowerShell, in the website's folder (`clients/first-baptist-auburn`).

Step 2:

```powershell
git pull
npm run launch:check
```

A stand-in picture saved in the Studio is the one thing launch never goes ahead with, because visitors
would still see it afterwards. Put the church's own photo or clip in its place, or take it out. At the
top of Home that is Studio > Home > Opening banner > Pictures.

A place with nothing saved in it shows an example until launch. Then it closes, and the words take its
place. To launch with some of them still empty, add `--accept "empty pictures"` in step 5, and the pull
request lists them.

Step 3. The first line saves a copy of the samples and shows what would go. The last one takes them
down. The site rebuilds itself about three minutes later.

```powershell
node scripts/content/sample-content.mjs --remove ../_backups/fbc-auburn-samples
$env:NCS_PRODUCTION_WRITE = 'yes'
node scripts/content/sample-content.mjs --remove ../_backups/fbc-auburn-samples --apply
```

Step 5. Without `--write` it only says what it would change. It refuses while something still stops the
launch. To launch with a made-up event or post still up, name it, and the pull request will say so:
`--accept "sample events"`.

```powershell
npm run launch -- --write
```

Step 6, when the Deploy run on GitHub has finished:

```powershell
npm run launch:verify -- https://firstauburn.org
```

Step 8. On GitHub, in this repository: Settings, Secrets and variables, Actions, Variables. Add
`PUBLIC_BOARD_REPORT` with the value `true`, then Actions, Deploy, Run workflow. In the `studio-status`
repository, put the launch date in Auburn's two dates, `firstMonth` and `since.all`, in
`src/site-report-email.ts`.

### A day or two before

Launching changes the site in ways no test sees until then, so try it on a copy first:

```powershell
git pull
npm run launch -- --rehearse --write
```

It opens a draft pull request, "Rehearsal, do not merge", with every launch change in it, and GitHub runs
all the tests on the launched site. Nothing reaches the website. Fix on `main` whatever turns red, then
close the draft. On the day, step 5 is then only a matter of waiting.

### If something is wrong

A small thing is quicker to fix than to undo. Publish the fix in the Studio, or merge it, and it is
live about three minutes later.

To go back: on GitHub, press **Revert** on the launch pull request and merge what that makes. Allow
about ten minutes, seven for the checks and three for the deploy. Until then visitors go on seeing the
launched site, and never an error. Afterwards it is the site from the day before: the same pages at
the same address, hidden from Google, with the review page back.
