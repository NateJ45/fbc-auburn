# Launch is one command, and another checks it

_January 2, 2027._ The first part, `npm run launch:check`, is in
[`../changelog.md`](../changelog.md).

**`npm run launch -- --write`** makes every change launch needs, on a branch, and opens the pull
request: the address wherever the code holds it, the notes and `/review/` off, the two rules that
hide the domain from Google out, the Report's first day, Church accounts. Without `--write` it only
says so. It refuses while `launch:check` still has something that stops the launch, unless Nathan
names it (`--accept "sample events"`), and then the pull request says so.

The stock photo at the top of Home is the one thing it never accepts. Nathan has three ways out: the
church's own photo or clip, the drawing of the church at dusk, or no picture. The command never
picks one for him, and `launch:check` says in one line which is in force (`homeTop()` in
`src/lib/launch-church.ts`).

**`npm run launch:verify -- <address>`** looks at the result from outside
(`src/lib/launch-verify.ts`):

- Every page in the sitemap opens, is open to Google, and holds no note, box or sample.
- The sitemap, each page's canonical link and `og:url`, the news feed, the calendars and the two
  files AI assistants read all name `firstauburn.org`.
- The share pictures load, `/review/` is gone, and an address typed the way it was said finds its
  page.
- Both forms answer an empty ask, which keeps nothing.
- `www` and plain `http` end at the right place, and the review copy is still hidden.

**The address comes from the code.** The hourly uptime check, the daily live watch and the change
note no longer read the `SITE_URL` repository variable, so they move with the site. That variable
has no reader left.

**What visitors see before launch.** `launch:check` said that a "photo needed" sign covers the stock
photo at the top of Home. It does not: the site opens with the notes off, so everybody sees the
example clip, with no label. At launch the example goes, and the stock picture saved in the Studio
takes its place, this time with "Stand-in photograph" on it. The line now says both, from the same
shot list the page uses, and a test keeps every other line from claiming a note hides something. On
a phone that label sat on the Menu button; it is under the header now, wherever a picture carries
it.

**Empty pages.** News and notes and Sermons told visitors that posts were "on their way" and that
messages would appear "once the church's video channel is connected", and Sermons promised one after
each Sunday. They now say that nothing is posted right now and where to look instead
(`scripts/content/empty-words.mjs`). `launch:check` quotes what each empty page says, so the next
such sentence is seen before visitors see it.

**Taking the samples down.** The command `launch:check` gives for it stopped with an error, because
the folder for its backup did not exist. It makes the folder now.
