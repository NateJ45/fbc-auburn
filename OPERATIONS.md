# NCS Astro + Sanity Starter — Operations Playbook

Tactical reference for common tasks. `CLAUDE.md` is the architecture and design reference; this file is the "how do I actually do X" guide.

If you are a future Claude session and you can only read one doc, read `CLAUDE.md`. This file is the second one to open when you need to do something specific (deploy, patch, audit, regenerate).

---

## Design directions (before a reskin)

For a new client, do not go straight to `/reskin`. Order: brief, references, design-directions, reskin.

1. Fill `docs/templates/design-brief.md` and split it into `PRODUCT.md` and `DESIGN.md` at the repo root.
2. `npm run references -- https://site-one.example https://site-two.example` screenshots each at 390 and 1280 into `docs/references/<slug>/` and writes `docs/references/README.md`; fill the "what we like / what we avoid" columns by hand (re-runs keep them). Or list URLs in `docs/references/references.json` and run it with no arguments. First run needs `npx playwright install chromium`.
3. Run `/design-directions`. It writes 3 or 4 mockups and an `index.html` into `docs/design-directions/<date>-<slug>/`, runs `npm run directions:shoot -- <that folder>` (390/768/1280 into `shots/`), and asks you to pick. The pick is recorded as a dated entry in that folder's README.
4. Run `/reskin`; it reads the pick.

Rules and what each directions run must contain: `.claude/rules/design-flow.md`.

---

## Reskin (apply a new brand identity)

The primary path for adapting this starter to a new client is the `/reskin` skill. It interviews you for brand inputs, writes `brand/brand.config.json`, runs `npm run apply-brand`, checks contrast, and screenshots the result.

**Quick start with the skill:**

1. Open a Claude session in this repo and type `/reskin` (after the design-directions step above, for a new client).
2. The skill interviews you for business name, domain, tagline, palette, and fonts.
3. It fills `brand/brand.config.json` and runs `npm run apply-brand`.

**Font packages first.** `apply-brand` cannot install font packages. If you are changing fonts, install the `@fontsource` packages before running `apply-brand` or the build will fail:

```bash
npm install @fontsource/your-display-font @fontsource-variable/your-body-font
```

**Manual path (no skill session):**

1. Edit `brand/brand.config.json` with your brand values.
2. Install any new font packages (see above).
3. Run `npm run apply-brand` — deterministically rewrites `globals.css` tokens, `src/data/site.ts`, Studio theme props, and OG generator inputs, then regenerates `public/og-default.png`.
4. Run `npm run build` to verify nothing broke.

The shipped `brand/brand.config.json` encodes the neutral starter defaults, so `npm run apply-brand` on a fresh clone is a no-op. Auburn's share images are deterministic and are only rewritten when their bytes change (see "Share images" below).

**Layout (structure) is a second config axis.** The `layout` block in `brand/brand.config.json` picks `header` (inline, centered, minimal), `hero` (bleed, split, editorial), `density` (standard, airy, tight) and `cards` (standard, outline, soft). The first value of each is the original layout and the default; `apply-brand` writes `src/data/layout.ts` and the rest is CSS and one component prop. To try a variant: set it in the config, `npm run apply-brand`, `npm run build`, look at `/` at 390 and 1280. `/styleguide/layouts/` (noindex) shows every variant side by side with fixed data. Detail: `docs/brand/brand-system.md`, rule 18 in `.claude/rules/brand-reskin.md`.

Full reference for the brand config shape, what `apply-brand` rewrites, and the `/reskin` skill's 8-step flow: `docs/brand/brand-system.md`.

---

## Enabling a module

Modules live under `modules/<name>/` and are off by default. Enabling one is a copy-and-register operation:

1. **Copy the module folder into the core dirs:**
   - `modules/<name>/studio/*` into `src/sanity/schemaTypes/` (schema files)
   - `modules/<name>/src/pages/*` into `src/pages/` (route files)
   - `modules/<name>/src/components/*` into `src/components/` (components)
   - The co-located query file `modules/<name>/src/lib/<name>Queries.ts` into `src/lib/` (GROQ queries). Nine of the ten modules ship a query file here. The `newsletter` module is the exception: it has no dedicated route or query file and is enabled by reading its `README.md` and embedding the component directly.

2. **Register the schema** in `src/sanity/schemaTypes/index.ts` and add the type to `src/sanity/structure.ts`.

3. **Wire navigation** — add the route to `Header.astro`'s `NAV_ITEMS` and to the footer links.

4. **Flip the visibility toggle** in Sanity Studio → Site Settings → Section visibility to enable the module's sections on the live site.

The co-located query file pattern means no hand-pasting of query functions into core `queries.ts`. Per-module guides are in `docs/modules/`.

After enabling, run `npm run typegen`, then rebuild. The Studio is embedded at `/studio` and ships with the site build, so there is no separate Studio deploy.

---

## Editing page content (section-driven pages)

The four core pages (home, about, services, process) and any custom `page` document render from a `pageBuilder` array in Sanity Studio. Editors add, reorder, and remove blocks without touching code.

**On a fresh clone with no Sanity project configured:** the site renders from code-defined defaults in `src/data/defaultSections.ts`. These defaults look like a real site, not blank pages.

**Once a Sanity project is connected:** seed the pages with `npm run seed`, then edit sections in Studio → the relevant page singleton → the "Sections" tab.

**Available block types:** the eleven general blocks (heroSection, richTextSection, imageTextSection, gallerySection, quoteSection, statSection, ctaBandSection, videoSection, spacerSection, logoStripSection, embedSection ("Custom code or embed", card 121)) plus the page-specific rich blocks (founderSection, servicesGridSection, testimonialsSection, processSection, faqSection, teamSection on Home; storySection, valuesSection, faqSection, teamSection on About; servicesGridSection, serviceAreaSection, guaranteeSection, faqSection on Services; processSection, faqSection on Process).

Blocks carry no background color field. `SectionRenderer` owns the alternating surface cadence automatically.

---

## Schema-change procedure

Any change to `src/sanity/schemaTypes/` must follow this sequence before committing:

1. Edit the schema file in `src/sanity/schemaTypes/`.
2. Run the gate. `npm run check` is the fast half (`astro check` + eslint) and
   `npm run check:full` is typegen, the build (which includes the embedded Studio) and
   the 432 unit tests. Add `npm run format:check`, `npm run check:links` and `npm test`
   (the Playwright suites: smoke, axe light, axe dark, reflow, on chromium and WebKit)
   for the whole thing, which is exactly what CI runs. Fix any failures before
   continuing. If the change could alter rendered markup, also run
   `npm run parity compare`.
   2b. If you added a dropdown/radio field whose exact value drives rendering, add its name to `NON_STEGA_FIELDS` in `src/lib/cms-preview.ts` in the same commit. Miss it and the block renders the wrong branch in the live preview only.
3. Commit the schema file AND the regenerated `src/lib/sanity.types.ts` together.
4. Deploy the site (`npm run deploy`). The Studio is embedded, so deploying the site publishes the schema with it; there is no separate Studio deploy step. Until the deploy lands, the live Studio shows "unknown fields" next to a "Remove field" prompt. **Never click "Remove field"** -- it deletes that field's data across every document, and it cannot be undone without a dataset restore.

---

## Deploy

The site is `output: 'static'` + `@astrojs/cloudflare` adapter. Two paths:

### Auto-deploy via GitHub → Cloudflare

This is the normal path. `main` is the only long-lived branch and it is production: work on a short-lived branch, open a PR into `main`, wait for the required `build` and `test` checks to go green, then merge. The merge is the production deploy. (2026-10-03: staging abandoned; main is the only branch.)

```bash
git switch -c fix/short-description
git add -A
git commit -m "..."
git push -u origin fix/short-description
gh pr create --base main
```

Once the PR merges, `deploy.yml` runs on the push to `main` (a push that only touches docs is ignored), builds the site and runs `wrangler deploy -c dist/server/wrangler.json`. Takes a few minutes. Watch it with `gh run list --workflow deploy.yml` or the Actions tab on GitHub.

**Verify a deploy landed:**

```bash
# Wait until a specific marker is in the live HTML, then continue
until curl -s "https://your-worker.workers.dev/?cb=$(date +%s)" | grep -q 'SOMETHING_FROM_THIS_BUILD'; do sleep 5; done
echo "deploy live"
```

Use `until ! grep -q '...'` (with the bang) when waiting for something to be **removed** from the HTML — `until grep -qv` doesn't do what it looks like.

### Manual deploy

```bash
npm run deploy
# = npm run build && wrangler deploy
```

Only needed if you're testing a config change locally before committing, or if the Deploy workflow is broken.

### Sanity publish → GitHub → live (the publish webhook)

The site is fully prerendered, so a Sanity publish changes nothing live until a rebuild. Cloudflare
Workers have no deploy hook; the rebuild is GitHub Actions' `deploy.yml`, which already listens
for a `repository_dispatch` of type `sanity-publish`. A Sanity webhook sends it:

1. An editor publishes in the Studio.
2. Sanity POSTs to GitHub's dispatch endpoint.
3. `deploy.yml` builds and deploys (under two minutes; a publish run skips the code checks, and a
   newer publish cancels an older build that has not reached the upload yet).
4. The change is live.

Without the webhook a publish waits for the next scheduled build (daily 10:00 UTC, and Sunday
18:00 UTC) or a push. It is **set up** (2026-10-18): a publish in the Studio starts a `repository_dispatch` Deploy run within seconds and
the change is live in about three and a half minutes. The GitHub token (Contents: Read and write, fbc-auburn only)
is in 1Password; it expires after a year.

**Setting it up (Nathan, about five minutes; it needs a token, so nobody else does it):**

1. GitHub: Settings → Developer settings → Fine-grained tokens → Generate. Repository access: only
   `NateJ45/fbc-auburn`. Permissions: **Contents: Read and write** (what the dispatch endpoint
   needs) and nothing else. Expiry: a year, with a calendar reminder. Save the token in 1Password,
   not anywhere else.
2. Sanity: manage.sanity.io → project `wdpzvn6m` → API → Webhooks → Create.
   - URL: `https://api.github.com/repos/NateJ45/fbc-auburn/dispatches`
   - Dataset: `production`. Trigger on: Create, Update, Delete. Drafts: off.
   - Filter: the deny-list below.
   - Projection: `{"event_type": "sanity-publish"}`
   - HTTP method: POST. HTTP headers: `Authorization: Bearer <the token>`,
     `Accept: application/vnd.github+json`.
   - API version: `v2021-03-25`.
3. Publish any small change and watch GitHub → Actions: a "Deploy" run with the
   `repository_dispatch` event should start within a few seconds. The webhook's attempt log in
   Sanity shows the response (a 204 is success; 401 or 404 means the token or its permission).

If a content change isn't appearing a few minutes after publishing: check the webhook's attempt
log in Sanity, then GitHub → Actions for a failed Deploy run. Run the Deploy workflow by hand
(Actions → Deploy → Run workflow) to push the latest content out.

### Rebuild webhook filter (recommended)

The webhook lives at manage.sanity.io → API → Webhooks. The GROQ filter is a deny-list:

```
!(_id in path("drafts.**")) && !(_type in ["media.tag", "sanity.imageAsset", "sanity.fileAsset", "sanity.assetSourceData", "studioWeek", "studioStaff", "previewShare", "privatePage", "linkReport"])
```

This filter skips rebuilds triggered by draft saves and internal Sanity asset-management events (tagging an uploaded photo, rotating an image, etc.), which don't affect live HTML. New content types are covered automatically because the filter excludes only the named system types and lets everything else through. The old hand-maintained allow-list approach (explicitly listing every `_type` that should trigger a rebuild) silently dropped new types until a developer remembered to add them. The deny-list is safer: add a new schema type and it triggers rebuilds out of the box.

`studioWeek` (added 2026-10-18, card 111) is the Studio Home checklist's weekly tick document: ticking a box writes it, and without it in the filter every tick would rebuild the website.
`studioStaff` (added 2026-10-26, starter card 175) is the kit's "Simple view" marks document, written by the People tool; skipped for the same reason.

`previewShare` (added 2026-10-18, card 117) is the record behind each private preview link: making or stopping a link writes it, and without it in the filter every link would rebuild the website.

If the webhook currently has no filter or uses an allow-list, replace the filter with the deny-list above and save. No other webhook config changes are needed.

### Phased launch: turning sections on and off

The site has a section visibility system that lets you launch now and finish sections later, without leaving half-built pages on the live site.

**How to turn a section off:**

1. Open the Studio and click "Site Settings" in the left sidebar.
2. Click the "Section visibility" tab at the top of the document.
3. Find the toggle for the section you want to hide.
4. Flip it off.
5. Click the blue Publish button.
6. The site rebuilds in about 1 to 3 minutes. Once live, the section disappears from the menu, footer, homepage, and its own page redirects visitors to the home page instead.

**Important notes:**

- An unset toggle is the same as ON. You only see a change when you explicitly flip something to off and publish.
- Turning a section off does not delete or unpublish any content. All drafts and published documents are untouched. Turn the toggle back on and everything reappears after the next rebuild.
- Core pages (Home, About, Services, FAQ, Contact, Journal, Privacy, 404) are not toggleable and are always live.
- Detail pages for a toggled-off section (like `/portfolio/[slug]`) also disappear. The build skips generating those pages entirely, so they 404 cleanly.

**Why this is useful:** lets you launch the site while a section is still being built, without pressure to finish everything at once.

### Publishing later (no scheduled publishing since 2026-12-19)

The site's own "Publish automatically at" field and its half-hourly job (`publish-due.yml`) were removed
(PORTS.md card 247): GitHub ran the job about every 8 hours, so the time an editor picked meant little. To go up on a
certain day, an editor leaves the draft alone and presses Publish that day; a notice or popup can wait with a date in
`Show from`, which the website reads. Nothing in the repo or the Studio publishes by itself, and Sanity's paid
Schedule Publish button stays off (`scheduledDrafts: { enabled: false }` in `sanity.config.ts`).

The repo secret `SANITY_API_WRITE_TOKEN` stays: the weekly link report and "put it back the way it was"
(`restore-doc.yml`) both write with it. `scripts/lib/restore-doc.mjs` still drops an old `publishAt` from a backup, in
case an old backup holds one. `src/lib/no-scheduled-publishing.test.ts` fails if the field, its guide or the job comes back.

### When an update does not go through

The Studio's status line used to say "taking longer than usual" for ever when a deploy FAILED. Now
`/api/studio/deploy-status/` reads `deploy.yml`'s newest runs from GitHub, and on a failure the Studio says "The last
update didn't go through. Nathan has been told." with **Try again** (which re-runs `deploy.yml`, at most once every five
minutes, only for a signed-in Studio member). The telling is real: `deploy.yml` opens one GitHub issue labelled
`deploy-failed` when a run fails (or comments on the open one) and closes it on the next green run, so GitHub emails
Nathan. Detail: `docs/agent/studio-kit.md`.

**The one step only Nathan can do (until then the Studio keeps the old behaviour and offers no Try again):**

1. GitHub → Settings (your account) → Developer settings → Fine-grained tokens → Generate. Repository access: only
   `NateJ45/fbc-auburn`. Permissions: **Actions: Read and write**, nothing else. Expiry: a year, with a reminder.
2. From the repo folder: `npx wrangler secret put GITHUB_DEPLOY_TOKEN` and paste it at the prompt. Keep a copy in
   1Password. (`GITHUB_REPO` is already a plain var in `wrangler.jsonc`.)
3. Check: `https://fbc-auburn.nathanjnixon86.workers.dev/api/studio/deploy-status/` should answer
   `{"configured":true,"state":"ok",...}`.

When the red line appears: read the failed Deploy run (the issue links it), fix the cause, and the next green deploy
clears both the line and the issue.

### Undo a change from earlier in the week (restore one document)

The free plan keeps three days of history, administrators only, so the pastor's guide ("Undo a change from earlier in
the week") tells him to ask Nathan with the page's name and the day it was right. The nightly backup
(`sanity-backup.yml`) is the source, and `scripts/restore-doc.mjs` puts ONE document back as a draft:

1. Find the id. In the Studio, open the document; the id is the last part of the address bar (`...;<id>`). Or:
   `npx sanity documents query '*[title match "Easter*"]{_id, _type, title}'`.
2. Dry run, newest backup: `npm run restore:doc -- <id>`. With a day: `npm run restore:doc -- <id> --from 2026-10-15`.
   It downloads that night's `sanity-backup` artifact with `gh` (signed in), decrypts it in memory with
   `BACKUP_PASSPHRASE` (1Password; set it in the shell or `.env`), and prints which copy it found and every field that
   would change. Needs `SANITY_API_WRITE_TOKEN` and the project id in `.env`, like the other data scripts.
3. Apply (rule 16's gate): `$env:NCS_PRODUCTION_WRITE = 'yes'; npm run restore:doc -- <id> --apply` in PowerShell
   (`NCS_PRODUCTION_WRITE=yes npm run restore:doc -- <id> --apply` in bash). It writes the backup copy as a DRAFT of
   the same document and reads it back. Nothing on the website changes.
4. Tell the pastor to open it, check it and press Publish (or Discard changes if it is not what he meant).

Artifacts last 14 days. The weekly off-site copy in R2 is NOT set up for this site yet (no `BACKUP_R2_BUCKET` repo
variable; `sanity-backup.yml` has the steps), so two weeks is the limit until it is. Any backup file on disk can be
passed directly: `--from sanity-backup-<date>-full.tar.gz.enc`. Images come back as references to the same assets, which
Sanity keeps unless an asset itself was deleted.

### Field comments

Sanity Studio includes a built-in Comments feature (the speech-bubble icon that appears next to field labels when you hover). Available by default in Sanity v5, no plugin or config needed.

**How to use it:**

1. Hover over any field label in a document.
2. Click the speech-bubble icon.
3. Type a question or note and click Submit.

Comments stay attached to the specific field until resolved. Comments do not affect published content in any way.

### Visitor numbers (Home's Visitors card, PORTS.md card 115)

Home's Visitors card reads Cloudflare Web Analytics through `/api/studio/visitors/` (signed-in Studio members only).
Until the Worker has three settings, the card says "Not set up yet". FBC Auburn (2026-10-18): Web Analytics is not on
for this site yet (no beacon in the pages), so step 1 comes first; after it, set the beacon token as the repo variable
`PUBLIC_CF_ANALYTICS_TOKEN` (GitHub, Settings, Secrets and variables, Actions, Variables; `deploy.yml` reads it) so
visits are counted at all. Steps 2 and 5 are done for Auburn: `CF_ACCOUNT_ID` and `CF_WEB_ANALYTICS_SITE_TAG` are in
`wrangler.jsonc` (2026-10-18); what is left is the beacon token variable and the API token secret. Once per site:

1. **Turn on Web Analytics** for the site if it is not already (Cloudflare dashboard, Analytics & Logs, Web Analytics,
   Add a site). The beacon token it shows goes in `PUBLIC_CF_ANALYTICS_TOKEN` as before; that is NOT the site tag.
2. **Find the site tag.** Open the site in Web Analytics: the address bar ends in `siteTag~in=<32 characters>`. That
   value is the site tag. (Or, with the token from step 3:
   `curl -H "Authorization: Bearer <token>" https://api.cloudflare.com/client/v4/accounts/<account id>/rum/site_info/list`
   and read `site_tag`.)
3. **Create the read-only token.** Cloudflare dashboard, top-right profile menu, My Profile, API Tokens, Create Token,
   then "Create Custom Token" (Get started):
   - Token name: `<site> Studio visitors (read only)`.
   - Permissions: one row, **Account**, **Account Analytics**, **Read**. Nothing else.
   - Account Resources: Include, the account the site is on.
   - Leave IP filtering and TTL empty. Continue to summary, Create Token, and copy the token (it is shown once).
4. **Give it to the Worker as a secret** (it never goes in the repo or in chat). From the site repo:
   `npx wrangler secret put CF_ANALYTICS_TOKEN` and paste it at the prompt. Keep a copy in 1Password.
5. **Add the two plain values** to `wrangler.jsonc` `vars` (they are not secret): `"CF_ACCOUNT_ID"` (the account id,
   on the dashboard's account home or from `npx wrangler whoami`) and `"CF_WEB_ANALYTICS_SITE_TAG"` (step 2). Both are
   32 hex characters; anything else is ignored.
6. Deploy (`npm run deploy`, or merge to `main`), open `/studio`, and check the Visitors card shows numbers. It caches
   for ten minutes per Worker instance. "Could not load just now" means Cloudflare refused: check the token's permission
   and the account id first (`npx wrangler tail` shows `visitors: Cloudflare answered <status>`).

Numbers are Cloudflare's sampled estimates, by UTC day; visits to `/studio`, `/preview` and `/api` are left out of the
most-read list. To rotate the token, create a new one, `secret put` it, then delete the old one in the dashboard.

Since card 136 the card can read **Google Analytics 4** instead, and a Search Console card can sit under it, both
through the studio-status Worker. Auburn stays on Cloudflare. Setup: `docs/agent/studio-kit.md`, "Google Analytics and Search Console".

Since card 123 the sources include **AI assistants** (ChatGPT, Perplexity, Copilot, Gemini, Claude and similar) with a
this-week and week-before count. Nothing to set up: it comes with the same token.

### Writing help (the Studio's "Suggest" buttons, PORTS.md card 123)

The "Suggest" buttons under the Google description, photo description and summary fields, and "Improve this
paragraph" in rich text, call `/api/studio/ai/`, which asks the Claude API. Until the Worker has the key the buttons do
not appear at all. Once per site:

1. **Make an API key** at console.anthropic.com (Settings, API Keys, Create Key), named for the site
   (`<site> Studio writing help`), in a workspace used for nothing else so its spend is easy to read.
2. **Set a spend limit** on that workspace (Settings, Limits): a monthly cap of a few dollars is plenty. Rough cost:
   a Google description or summary is about a tenth of a cent (Claude Haiku 5.5), a photo description under a cent
   (Claude Sonnet 5.5, the picture sent at 800px). Every request has a hard token cap, and each person gets at most 30
   suggestions an hour (per Worker instance), so even a busy week of editing stays well under a dollar.
3. **Give it to the Worker as a secret** (never in the repo or in chat). From the site repo:
   `npx wrangler secret put ANTHROPIC_API_KEY` and paste it at the prompt. Keep a copy in 1Password.
4. Optional: a different hourly limit per person as a plain var in `wrangler.jsonc` `vars`: `"AI_HOURLY_LIMIT": "20"`.
5. Deploy, open `/studio`, open a page, and check "Suggest a Google description" appears under its description. Press
   it once to see a suggestion arrive. `npx wrangler tail` shows `studio-ai: seo: suggested` (only the task and the
   outcome are ever logged, never the words). "Writing help did not answer" with `Claude API answered 401` in the tail
   means the key is wrong; `429` means the spend limit or the account's rate limit.

To switch it off, `npx wrangler secret delete ANTHROPIC_API_KEY`; the buttons disappear on the next Studio load. To
rotate the key, make a new one, `secret put` it, then delete the old one in the console.

### People: inviting from the Studio (2026-10-26)

The `People` tool (administrators only) invites a Helper or an Administrator through `/api/studio/people/`. Until the
Worker has its key the tool shows the sanity.io/manage steps instead. Once per site:

1. At sanity.io/manage, open the project, then `API`, `Tokens`, `Add API token`. Name it `<site> Studio people` and
   pick the **Access Manager (Token only)** permission: it can invite and manage members and nothing else, no content.
2. From the site repo: `npx wrangler secret put SANITY_MEMBERS_TOKEN` and paste it at the prompt. Keep a copy in
   1Password. Never in the repo, `.env` or the dataset.
3. Deploy, sign in to `/studio` as an administrator, open `People` and check the members list loads. Then invite a test
   address as a Helper, check the email arrives, and `Cancel` it.

Helper is Sanity's Editor role, which only exists on the Growth plan (and the Growth trial a new project starts on).
On the free plan (`kitConfig.people.plan = 'free'`, this site) the tool greys Helper out and says why; invite helpers as
Administrators and turn on their `Simple view` (starter cards 175 and 176). Detail: `docs/agent/studio-people.md`.

### Studio deploy

There isn't one. The Studio is **embedded at `/studio`** and built by `astro build`, so
deploying the site deploys the Studio. That is deliberate: a separately-deployed Studio
only updates when someone remembers to push it, and silently falls behind while pointing
at the same production data.

**Do not run `npx sanity deploy`.** It would publish a standalone Studio at
`<studioHost>.sanity.studio` and recreate exactly that split. `sanity.cli.ts` omits
`studioHost`/`deployment` to make it hard to do by accident.

Always run `npm run typegen` after schema changes so `src/lib/sanity.types.ts` is fresh,
then commit both files together. CI fails the build if the committed types are stale.

For the complete schema-change sequence, see the "Schema-change procedure" section above.

---

## Custom code and site-wide code (PORTS.md card 121)

The "Custom code or embed" block runs pasted code in its own box: an `srcdoc` iframe sandboxed WITHOUT
`allow-same-origin`, so it cannot read the site's cookies or localStorage (where the embedded Studio keeps an editor's
session) or touch the page. Two opt-outs run code directly on the page: the block's "Runs directly on the page" switch,
and Site settings' "Code on every page" (head and end of body, public pages only, never `/studio` or `/preview`).
Both are listed by the Checkup while in use. Trust model: `docs/agent/custom-code.md`.

- **An editor's widget does not work in the box.** Read the Studio's yellow warning first: `document.cookie`,
  `localStorage`, `top.location` or `parent.` are blocked in the box. Ask for a version without them before
  reaching for the switch. Turn the switch on only for a provider you trust, and only after reading the code.
- **Fonts in the box look wrong.** Check `/_astro/*` answers `Access-Control-Allow-Origin: *` under
  `npm run preview` (public/_headers). `npm run dev` never sends it, so system fonts there are expected.
- **Auditing what runs on the page.** Studio, Checkup: "Code that runs directly on the page" names every page; "Code on
  every page" opens Site settings at the field. Or GROQ:
  `*[count(pageBuilder[_type == "embedSection" && runsOnPage == true]) > 0]{_id, title}` (use the field name your
  page types use for sections).
- **Proof the box holds.** `tests/custom-code.spec.ts` stores a secret in the page's localStorage and checks the
  boxed probe on /styleguide/sections/ reports `parent-dom:blocked storage:blocked cookie:blocked`, while the on-page
  probe can read it.

## Private pages and the link report (PORTS.md card 122)

- **Password pages.** `npx wrangler secret put PRIVATE_PAGE_SECRET` (32+ random characters:
  `node -e "console.log(crypto.randomBytes(32).toString('base64url'))"`) plus the preview stack's `SANITY_TOKEN`.
  Without either, `/private/<slug>/` says "not ready yet" and never shows a page. Optional: a Cloudflare rate
  limiting rule on `POST /private/*` for a hard global limit. Locally: `.dev.vars` with `PRIVATE_PAGE_SECRET` and
  `PRIVATE_PAGE_TEST_FIXTURE=1`, copied to `dist/server/`, then `npm run preview` and
  `PRIVATE_PAGES_BASE_URL=http://localhost:8787 npx playwright test private-pages`. Never set the fixture flag on a
  deployed Worker. Design and security note: `docs/agent/private-pages.md`.
- **Link report in the Checkup.** Repo secret `SANITY_API_WRITE_TOKEN` (also used by "put it back the way it was"); link-health.yml
  then saves `linkReport.latest` every Monday. Try it by hand: `node scripts/check-live-links.mjs --write-report`
  with the token in the environment.
- Both types are in the webhook deny-list above; add them to the live webhook's filter.

## Email: the newsletter, RSVPs and form mail (PORTS.md card 127)

One sender for everything the site emails (`src/lib/mail-send.ts`), one database for everything people send it
(`CONTACT_DB`). Until it is set up, the sign-up box hides itself (or shows its fallback link), the RSVP form says
"RSVPs open here soon", and the Studio's Newsletter card and buttons say "not set up yet". Nothing breaks.

**How the emails look (2026-12-12).** See every one, with made-up people, at `/styleguide/emails/` (noindex, nothing is
sent). The design is `src/lib/auburn-mail.ts`; `src/lib/mail-skin.ts` hands it to the shared mail files (PORTS.md card
234), so change the look there, never in a `PORTABLE:` file. The footer of newsletter and RSVP email shows the address and
Sunday's times from Church facts. The pictures are loaded from the live site under `/email/`, so when the domain
changes, change `domain` in `brand/brand.config.json` with it.

**Polish pass (2026-12-13).** Same file, `src/lib/auburn-mail.ts` (never a `PORTABLE:` file):

- **Header.** The reversed lockup (mark and the church's name) as a 2x PNG on the brown band, alt text the church's
  name. `node scripts/build-email-assets.mjs` makes `public/email/email-lockup.png` from `brand/logo/`; run it again
  if the logo or the band colour changes.
- **Hero picture** (600px shown, 1200px file, alt text): the church's own sanctuary photo on the newsletter and the
  "please confirm" email, the pencil drawing of the building on an RSVP confirmation. Notices to the church have none.
  Only the church's own building and rooms: never stock, never children.
- **Button.** A rounded table button, with a VML shape for Outlook on Windows.
- **Dark mode.** One map (`DARK` in `auburn-mail.ts`) feeds `prefers-color-scheme` (Apple Mail, iOS Mail, Outlook for
  Mac) and Outlook.com's `[data-ogsc]` / `[data-ogsb]`. Gmail inverts by itself, so the light colors are warm
  off-whites and near-blacks, never pure white or black, and the white button words carry Gmail's blend fix.
- **Calendar.** A signed-up RSVP email has "Add it to my calendar": a link to `/api/rsvp-calendar/?event=<name>`,
  which answers with a .ics from the published RSVP block. Its UID comes from the block's own key, so opening it again
  after a time change updates the same entry. The mail sender cannot attach files, so it is a link, not an attachment.
- **Reply-To.** Form notices reply to the visitor; RSVP confirmations reply to `MAIL_REPLY_TO`, else `CONTACT_TO`.
  The newsletter and "please confirm" email set none, so replies go to the sending address. Since 2026-12-13 that
  address is read: Cloudflare Email Routing covers the subdomain `mail.firstauburn.org` (its MX records are
  Cloudflare's; Resend's own records sit on `send.mail` and `rsend.mail`, so the two do not clash) and forwards
  `hello@mail.firstauburn.org` to the pastor's inbox. A proper Reply-To on those two emails is still a starter change
  (`mail-newsletter.ts` and `mail-subscribe.ts` are `PORTABLE:` files).

**Sending (live 2026-12-13).** Resend, from `hello@mail.firstauburn.org` (verified domain `mail.firstauburn.org`).
`RESEND_API_KEY`, `MAIL_SECRET`, `MAIL_FROM` and `MAIL_PROVIDER=resend` are Worker secrets; the key is in 1Password
("Resend API key: First Baptist Auburn website").

| Email                                      | Who gets it                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| Contact form                               | the church; a reply goes to the visitor                                         |
| Each form (prayer request and the rest)    | the form's recipient; a prayer's words are never in the subject or preview line |
| Newsletter "please confirm" and each issue | the reader                                                                      |
| Event reply: signed up, or waiting list    | the person replying                                                             |
| Somebody is coming (card 253)              | the section's "Who hears about replies", else the Contact page's address        |
| "Confirm this address"                     | an address an administrator typed for form messages                             |

Every event reply, Plan your visit's included, is emailed to the church with Reply-To set to the visitor, subject like
"Coming Sunday, January 10: Smith, 4 people" (`src/lib/mail-rsvp-host.ts`). It goes to the person picked in the RSVP
section's **Who hears about replies**, and left empty to the confirmed Contact address in the Studio, else
`CONTACT_TO`. If it does not send, the reply is still in the RSVPs tool and the reason is in the row's
`notify_error`. The site sends no automatic reply to contact or form senders.

**1. The database** (skip if the forms already have one):

```powershell
npx wrangler d1 create fbc-auburn-contact
npx wrangler d1 migrations apply fbc-auburn-contact --remote
```

Paste the returned `database_id` into the `d1_databases` block in `wrangler.jsonc` and uncomment it. Locally:
`npx wrangler d1 migrations apply fbc-auburn-contact --local -c dist/server/wrangler.json` after a build.

**2. Pick a provider.**

- **Resend** (works before the client's domain is on Cloudflare). Make a free Resend account (100 emails a day,
  3,000 a month), verify a domain you control (a subdomain such as `mail.<your-domain>` is fine: Resend shows an SPF
  TXT, a DKIM TXT and an MX for bounces to add at that domain's DNS), make an API key with "Sending access" only, then
  `npx wrangler secret put RESEND_API_KEY`. `MAIL_FROM` must be an address on the verified domain. When the client's
  own domain arrives, verify it in Resend too and change `MAIL_FROM`.
- **Cloudflare Email Sending** (domain on Cloudflare DNS; free on any plan to verified destination addresses, Workers Paid to
  email anyone else, such as RSVP confirmations and the newsletter; Cloudflare pricing page, checked 2026-12-12): `npx wrangler email sending enable <domain>`
  (writes SPF and DKIM under a `cf-bounce` subdomain, so it sits beside Microsoft 365 or Google Workspace), then
  uncomment `"send_email": [{ "name": "EMAIL" }]` in `wrangler.jsonc`. Sends to any address count against the plan's
  quota; check it before a large list.
- Both set up? `MAIL_PROVIDER` (a var: `cloudflare` or `resend`) says which; unset, Cloudflare wins.

**3. The settings.**

```powershell
npx wrangler secret put MAIL_SECRET    # 32+ random characters; signs confirm and unsubscribe links
npx wrangler secret put MAIL_FROM      # e.g. news@<verified domain> (or a var; falls back to CONTACT_FROM)
```

Optional vars: `MAIL_FROM_NAME` (defaults to the site's name), `MAIL_REPLY_TO` (where replies to RSVP confirmations go;
defaults to `CONTACT_TO`). Make a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
Changing `MAIL_SECRET` later breaks every unsubscribe link already sent: do not rotate it casually.

**4. DNS notes.** Keep DMARC at `p=none` until every service that sends as the domain has DKIM; a stricter policy first
makes ordinary mail fail. Gmail and Yahoo want SPF or DKIM aligned with the From domain, a working one-click unsubscribe
(the List-Unsubscribe headers are sent) and a complaint rate under 0.3%; double opt-in keeps that low.

**5. Check it.** Deploy, sign up on the live site with your own address, press the link, then
`npx wrangler d1 execute fbc-auburn-contact --remote --command "SELECT email, status FROM subscribers"`. In the Studio, open a
published Newsletter and press "Send a test to me". For RSVPs, reply to a test event and look in the RSVPs tool.

**Locally:** `npm run build`, add the `d1_databases` and `send_email` blocks to `dist/server/wrangler.json`, put
`MAIL_FROM`, `MAIL_SECRET`, `CONTACT_TO` and `MAIL_TEST_FIXTURES=1` in `dist/server/.dev.vars`, apply the migrations
with `--local -c dist/server/wrangler.json`, `npm run preview`. The local binding writes each email to a file under
`dist/server/.wrangler/tmp/email/` instead of sending it, and `MAIL_TEST_FIXTURES=1` lets the made-up issue
(`fixture-issue`) and event (`fixture-page:fixture-rsvp`) through. Never set `MAIL_TEST_FIXTURES` on the real Worker.

**Privacy.** Subscribers are an address, a status and dates. RSVPs hold what the form asks, in D1 only; clear an old
event's replies with `npx wrangler d1 execute fbc-auburn-contact --remote --command "DELETE FROM rsvps WHERE event_key = '<key>'"`
once the organiser has downloaded them (the key is in the RSVPs tool's download name and the `rsvps` table).

## Studio workflow tools (PORTS.md card 117)

- **Morning change note** (`.github/workflows/change-note.yml`, ON). Daily at 10:00 UTC (6 AM Eastern in summer,
  5 AM in winter); uses the `SANITY_AUTH_TOKEN` secret and the `SANITY_PROJECT_ID` variable, both
  already set, and links to the address in `astro.config.mjs`. The issue "What changed on <date>" emails whoever watches the repo. Try it by hand with Actions >
  Morning change note > Run workflow, or locally: `node --experimental-strip-types scripts/change-note.mjs --dry --hours 72`
  (needs `SANITY_AUTH_TOKEN` in `.env`). Deletions are reported only when they went through the Trash.
- **Share a preview.** Needs one Worker secret, 32+ random characters:
  `npx wrangler secret put SHARE_PREVIEW_SECRET` (for example the output of
  `node -e "console.log(crypto.randomBytes(32).toString('base64url'))"`). Locally, add it to `.dev.vars`. Rotating
  it stops every link at once. The webhook filter above must include `"previewShare"`.
- **Messages** (now inside the Inbox, see below). Shows "Forms are not set up yet" until the forms are switched on (see "Forms" below). When they are,
  apply `migrations/0003_message_status.sql` with the others: `npx wrangler d1 migrations apply fbc-auburn-contact --remote`.
  Test locally: `npm run build`, uncomment `d1_databases` with any id, then
  `npx wrangler d1 migrations apply fbc-auburn-contact --local -c dist/server/wrangler.json` and `npm run preview`
  (do not commit the uncommented binding).
- **Requests.** To-dos left on a page and "Ask to publish" from Helpers (`docs/agent/studio-requests.md`). They live in D1
  (`studio_requests`), so they need `migrations/0006_requests.sql` applied to the same database as the forms. Migrations are
  applied by hand, never by the deploy: `npx wrangler d1 migrations apply fbc-auburn-contact --remote` (it applies only the
  ones not yet applied, so 0006 alone). Until then the tool says "Requests are not set up yet" and nothing breaks. The
  "assign to" list needs the same `SANITY_MEMBERS_TOKEN` as People; without it, to-dos go to "anyone".
- **Inbox and Contacts** (2026-12-13; `docs/agent/studio-inbox.md`, `docs/agent/studio-contacts.md`). Both need
  `migrations/0007_contacts.sql` on the same database as the forms. Applied by hand after the PR merges, never by the deploy:
  `npx wrangler d1 migrations apply fbc-auburn-contact --remote` (applies only 0007). Then link the rows already there, dry first:
  `node scripts/contacts-backfill.mjs --remote` (prints counts only, writes nothing), then
  PowerShell: `$env:NCS_PRODUCTION_WRITE='yes'; node scripts/contacts-backfill.mjs --remote --apply; Remove-Item Env:NCS_PRODUCTION_WRITE`.
  It only adds and links (nothing is deleted) and is safe to run twice. A copy first costs nothing:
  `npx wrangler d1 export fbc-auburn-contact --remote --output $HOME\fbc-d1-before-0007.sql` (PowerShell; outside the repo).
  Skipping the backfill is harmless too: the Inbox and Contacts routes link up to 100 unlinked rows per table on every read.
  Locally: `npm run build`, then `npx wrangler d1 migrations apply fbc-auburn-contact --local -c dist/server/wrangler.json` and
  `node scripts/contacts-backfill.mjs --apply`. Until 0007 is applied both screens say "This is not switched on for the website yet".
- **Serving rota** (2026-12-13; `docs/agent/studio-rota.md`). Needs `migrations/0008_rota.sql` and `0009_rota_services.sql` on
  the same database, applied by hand after the PR merges, never by the deploy:
  `npx wrangler d1 migrations apply fbc-auburn-contact --remote` (applies whichever of 0008 and 0009 is missing; 0007 must
  already be there). 0009 adds services (seeded "Sunday worship", Sunday 11:00), people needed per job, jobs per service,
  volunteers' skills, away dates and pauses, and rebuilds `rota_slots` keeping every row and id (each becomes Sunday worship,
  position 1); nothing is deleted. A copy first costs nothing:
  `npx wrangler d1 export fbc-auburn-contact --remote --output $HOME\fbc-d1-before-0009.sql` (PowerShell; outside the repo).
  Until 0009 is applied the Rota says "This is not switched on for the website yet" and nothing else breaks, so deploying the
  code first is safe. **Reminders** run from a Worker cron **every day at 14:00 UTC** (`"0 14 * * *"` in `triggers` in
  `wrangler.jsonc`, carried into `dist/server/wrangler.json` by the adapter; the entry is `src/auburn-worker.ts`, which wraps
  the shared `src/worker.ts`). Each run reminds everyone serving exactly 3 days ahead (the number is a setting under Services),
  at any service, so Sunday, midweek and one-off services all get theirs. It was Thursday only until this change; no weekday
  field means Cloudflare's Sunday-is-1 numbering cannot bite. They need a sender (`MAIL_PROVIDER` and `MAIL_FROM`, as for the
  newsletter) and a `MAIL_SECRET` of 32 characters or more; without them the tool says "Reminders are off" and the cron sends
  nothing. Replies go to `MAIL_REPLY_TO`, else `CONTACT_TO`. Each spot is emailed once (`reminded_at`), so a rerun is safe;
  paused, away and no-email volunteers are skipped and counted in the `[rota]` log line (counts only).
  **Testing reminders safely, on your own machine only:** `npm run build`, then
  `npx wrangler d1 migrations apply fbc-auburn-contact --local -c dist/server/wrangler.json`, add a few made-up contacts on
  example.com and slots with `wrangler d1 execute ... --local` (a slot's `token_nonce` must be hex, as the tool writes it), and start
  `npx wrangler dev -c dist/server/wrangler.json --test-scheduled --var MAIL_SECRET:<any 32+ characters> --var MAIL_FROM:test@example.com --var MAIL_PROVIDER:cloudflare`.
  Locally the `EMAIL` binding only writes each message to `dist/server/.wrangler/tmp/email/` (nothing leaves the machine). Fire the
  cron with GET `/cdn-cgi/handler/scheduled?cron=0+14+*+*+*&time=<epoch milliseconds three days before a service>`, read the
  `[rota]` count line in the log, then open the link from a saved email to try the answer page (change the host to the local
  one). Never point these steps at `--remote`.
- **Table views.** Sermons, Downloads and People each have "... as a table" under the normal list. Columns live in
  `src/sanity/tables.config.ts`.

## Sign-in method (PORTS.md card 129)

The Studio signs in by token (`auth.loginMethod: 'token'` in `sanity.config.ts`), because the Studio's own routes verify a
Bearer token and a cookie session sends none (401). After a deploy that carries this line each editor signs out from the
user menu and signs in once; nothing else changes. If a kit card says "needs a fresh sign-in", that is the one step.

## The Studio app and Earlier versions (PORTS.md card 125)

- **The Studio on a phone.** Nothing to switch on: `/studio/manifest.webmanifest` and `/studio/sw.js` ship with
  every build. Check after a deploy: open `/studio/` in Chrome, DevTools, Application, Manifest (no errors, the
  maskable icon looks right in the "Show only the minimum safe area" preview) and Service workers (scope `/studio/`).
  To make it drop everything it keeps, bump `VERSION` in `public/studio/sw.js`. A new brand mark: `npm run favicon`.
- **Post a photo.** `kitConfig.postPhoto` in `src/sanity/kit.config.ts`: every page-builder page's galleries, or a new
  News and notes post, with a reminder about children's photos. Drafts only.
- **Home-screen name.** `studioEdges.app`: "FBC Auburn" under the icon, opening on Quick update. The maskable icon
  is the hand-drawn `public/icon-maskable-512.png` from the reskin (kept by `npm run favicon`).
- **Earlier versions.** Needs three things already used elsewhere: the nightly backup running
  (`sanity-backup.yml`, with `BACKUP_PASSPHRASE`), the repo secret `SANITY_API_WRITE_TOKEN` and variable
  `SANITY_PROJECT_ID` (read by `restore-doc.yml`), and the Worker's `GITHUB_DEPLOY_TOKEN` secret plus
  `GITHUB_REPO` var (the "Try again" settings). The token must be fine-grained, this repository only, with
  **Actions: Read and write**; that one permission covers starting the workflow, listing the backups and reading the
  run log. Without any of it the panel offers "Ask for help" instead. Try it by hand first: Actions, "Restore one
  document from a backup", Run workflow, mode `scan`, a document id. A restore from the Studio shows in the Actions
  list as `restore-doc restore <request id>`, with an audit line naming the Sanity user who asked.

## Seed placeholder content

Seed scripts bootstrap document types with placeholder content for a fresh dataset. The reusable scripts in `scripts/` cover the core content types. Modules may include their own seed scripts documented in `docs/modules/`.

All seed scripts should be idempotent. Prefer `setIfMissing` (only fills empty fields) so existing editor customizations are not overwritten. Use `createOrReplace` only for canonical guide/reference content that should always match the seed file.

See the "Patch Sanity content programmatically" section below for the client setup pattern to copy.

**Important: seeded content is placeholder.** Before launch, replace all fabricated content (example press items, placeholder pricing, dummy affiliate URLs, sample guide PDFs) with real content.

---

## Routes inventory

Core routes that ship with the starter:

| Path                         | Notes                                                                                                     |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `/`                          | Home — section-driven via `pageBuilder` + `SectionRenderer`                                               |
| `/about`                     | About — section-driven                                                                                    |
| `/services`                  | Services — section-driven                                                                                 |
| `/process`                   | Process — section-driven                                                                                  |
| `/[slug]`                    | Custom pages created in the Studio; reserved slugs filtered in `getStaticPaths`                           |
| `/faq`                       | FAQ grouped by category                                                                                   |
| `/contact`                   | Contact form + Calendly + post-inquiry roadmap                                                            |
| `/journal`                   | Journal/blog index                                                                                        |
| `/journal/[slug]`            | Post detail                                                                                               |
| `/journal/rss.xml`           | Journal RSS feed                                                                                          |
| `/robots.txt`                | Generated by `src/pages/robots.txt.ts`; reads production URL from `site.ts`                               |
| `/privacy`                   | Privacy policy                                                                                            |
| `/give`                      | Give: in person, by mail, online (Church facts); menus swap to `givingUrl`                                |
| `/sermons`                   | Sermon archive; also `/sermons/[slug]`, `/sermons/series/[slug]`, `/sermons/podcast.xml`                  |
| `/bulletin`                  | The newest current Bulletin (Downloads)                                                                   |
| `/404`                       | Custom 404                                                                                                |
| `/sitemap-index.xml`         | Auto-generated by @astrojs/sitemap                                                                        |
| Path                         | Notes                                                                                                     |
| --------------------         | --------------------------------------------------------------------------------------                    |
| `/`                          | Home — section-driven via `pageBuilder` + `SectionRenderer`                                               |
| `/about`                     | About — section-driven                                                                                    |
| `/services`                  | Services — section-driven                                                                                 |
| `/process`                   | Process — section-driven                                                                                  |
| `/[slug]`                    | Custom pages created in the Studio; reserved slugs filtered in `getStaticPaths`                           |
| `/faq`                       | FAQ grouped by category                                                                                   |
| `/contact`                   | Contact form + Calendly + post-inquiry roadmap                                                            |
| `/journal`                   | Journal/blog index                                                                                        |
| `/journal/[slug]`            | Post detail                                                                                               |
| `/journal/rss.xml`           | Journal RSS feed                                                                                          |
| `/robots.txt`                | Generated by `src/pages/robots.txt.ts`; reads production URL from `site.ts`                               |
| `/privacy`                   | Privacy policy                                                                                            |
| `/give`                      | Give: in person, by mail, online (Church facts); menus swap to `givingUrl`                                |
| `/api/form/`                 | Form builder endpoint (SSR): readiness check and submissions (`src/pages/api/form.ts`)                    |
| `/api/studio/deploy-status/` | Studio kit (SSR): did the last deploy go through, and Try again (`src/pages/api/studio/deploy-status.ts`) |
| `/404`                       | Custom 404                                                                                                |
| `/sitemap-index.xml`         | Auto-generated by @astrojs/sitemap                                                                        |

Additional routes are added by opt-in modules under `modules/`. There are 13 opt-in modules:

| Path                                 | Module              | Notes                                                   |
| ------------------------------------ | ------------------- | ------------------------------------------------------- |
| `/portfolio` and `/portfolio/[slug]` | `portfolio`         | Work/case study index + detail                          |
| `/shop`                              | `shop`              | Product listings                                        |
| `/virtual-services`                  | `virtual-services`  | Remote/e-design service page (renamed from `/e-design`) |
| `/gift-certificates`                 | `gift-certificates` | Gift certificate page                                   |
| `/press`                             | `press`             | Press/media page                                        |
| `/resources`                         | `resources`         | Downloadable resources                                  |
| `/guides` and `/guides/[slug]`       | `lead-magnets`      | Lead magnet index + detail                              |
| `/quiz`                              | `style-quiz`        | Style quiz                                              |
| `/calculator`                        | `budget-calculator` | Budget calculator                                       |
| `/events`                            | `events`            | Events/workshops page                                   |
| `/donate`                            | `donations`         | Donations page                                          |
| `/team`                              | `team`              | Team roster page                                        |
| (embed component)                    | `newsletter`        | No dedicated route; README-only embed component         |

See `docs/modules/` for per-module enable guides.

---

## Before launch checklist

The items below apply to any project built on this starter. Replace the angle-bracketed placeholders with project-specific values.

**Wire identity (preferred: run /reskin or apply-brand):**

- [ ] Fill in `brand/brand.config.json` with the client's name, domain, tagline, palette, and font choices
- [ ] Install font packages first (`npm install @fontsource/...`) if changing from the defaults
- [ ] Run `npm run apply-brand` to cascade the brand config to `globals.css`, `site.ts`, Studio theme, and the OG image
- [ ] Place real logo files at the paths set in `brand/brand.config.json` → `logoPaths` (the script does not copy files)
- [ ] Replace `public/favicon.svg` with the project's favicon
- [ ] See `docs/brand/brand-system.md` for full detail on the reskin system

**Wire Sanity:**

- [ ] Create Sanity project; set `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` in `.env` and Cloudflare → Workers → Variables
- [ ] Set `SANITY_API_READ_TOKEN` (scoped read token from Sanity Manage → API → Tokens)
- [ ] Set `SANITY_API_WRITE_TOKEN` in `.env` locally for running seed/patch scripts
- [ ] Deploy the site (`npm run deploy`) -- this publishes the embedded Studio at `/studio` too
- [ ] Allow the origins on the Sanity project's CORS list: `npx sanity cors add https://<your-worker>.workers.dev --credentials` (and `http://localhost:4321` for local work). Without this the embedded Studio cannot sign in.
- [ ] Set the `SANITY_TOKEN` Worker secret for the live preview: `npx wrangler secret put SANITY_TOKEN` (a Viewer token with draft read access). Locally it goes in `.dev.vars`; see `.dev.vars.example`.
- [ ] Configure the Sanity → Cloudflare rebuild webhook with the deny-list filter (see above)

**Wire external services:**

- [ ] Web3Forms: create a form, set the access key in the contact form component
- [ ] Calendly: set `PUBLIC_CALENDLY_URL` env var to the real booking URL
- [ ] Cloudflare Web Analytics: create a site, add the token to `wrangler.jsonc`

**Seed + populate content:**

- [ ] Run applicable seed scripts for a fresh dataset
- [ ] Replace all placeholder/sample content with real content before launch
- [ ] Toggle off any modules that are not yet ready (via Site Settings → Section visibility in Studio)

**Pre-flight validation:**

- [ ] Lighthouse: Performance 95+, Accessibility 100, Best Practices 100, SEO 100 on the deployed Cloudflare URL
- [ ] Contact form test submission reaches the correct inbox
- [ ] Links to other websites open in a new tab with correct `rel` attributes, and none of our own pages do (`src/lib/new-tab.ts` decides, for every block)
- [ ] Sitemap submitted to Google Search Console

---

## Patch Sanity content programmatically

For one-off content updates (backfilling new fields, fixing typos across many docs), write a script in `scripts/`. Pattern:

```js
import { createClient } from '@sanity/client';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const env = Object.fromEntries(
  readFileSync(resolve(root, '.env'), 'utf-8')
    .split('\n')
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const [k, ...v] = l.split('=');
      return [k.trim(), v.join('=').trim()];
    }),
);

const client = createClient({
  projectId: env.PUBLIC_SANITY_PROJECT_ID,
  dataset: env.PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: env.PUBLIC_SANITY_API_VERSION ?? '2026-05-01',
  useCdn: false,
  token: env.SANITY_API_WRITE_TOKEN,
});

// ... your patch logic ...
```

Then `node scripts/your-script.mjs`.

**Idempotency.** Always make patch scripts re-runnable. Use `setIfMissing` (only fills empty fields) or check the current value before writing.

**Portable Text blocks** need `_key` (use `randomUUID()`), `_type: 'block'`, `style` (e.g. `'normal'`, `'h2'`), `markDefs: []`, and `children` with their own `_key`. **Every object in an array needs a `_type` too** (and a `_key`): the site renders fine without it, but where an array allows more than one kind of item the Studio shows "Item of type object not valid for this list" and the editor cannot open it. `npm run audit:data` finds these, and orphan fields left by a removed schema field; `scripts/backfill-array-types.mjs` adds the missing `_type` (dry by default). PORTS.md card 95.

**Writes to production need two things** (PORTS.md card 86). Scripts built on `scripts/lib/sanity-lib.mjs` (and `npm run seed`) are dry by default; `--apply` writes, and on the `production` dataset the same command must also carry `NCS_PRODUCTION_WRITE=yes` in the process environment (never in `.env`): `NCS_PRODUCTION_WRITE=yes node scripts/x.mjs --apply`. Nathan or a delegated agent sets it, only under the write protocol (backup, dry run, apply, verify). Never quote a command inside a shell string (`node -e`, `echo`, an unquoted heredoc): backticks in the text run as commands. Write such text with a file-writing tool.

**Key gotcha when editing page copy:** most page singleton fields already have Sanity content, so changing a code fallback in an Astro page does NOT change the live site — the Sanity value wins. To change displayed copy on a populated field you must patch Sanity. Only genuinely-empty fields render their code fallback.

**Annotation cleanup:** Sanity Canvas (AI-assisted drafting) sometimes lets prefix annotations like `[NEW per audit, softer framing] …` or `[TODO: fill in …]` slip into published content. `scripts/strip-editor-annotations.mjs` scans every doc for these patterns:

```bash
node scripts/strip-editor-annotations.mjs           # dry-run (default)
node scripts/strip-editor-annotations.mjs --apply   # actually patch
```

Re-run after large Canvas batches.

---

## Run Lighthouse / performance audits

If a regression is suspected:

```bash
# Build locally to check bundle sizes
npm run build
# Astro logs every chunk + image emit in the build output.

# Quick diff between branches
git diff main HEAD -- src/components src/pages
```

For end-to-end Lighthouse runs against the deployed site, use Chrome DevTools' bundled Lighthouse or the chrome-devtools MCP. The MCP path:

```
mcp__plugin_chrome-devtools-mcp_chrome-devtools__navigate_page → URL
mcp__plugin_chrome-devtools-mcp_chrome-devtools__emulate → viewport "360x640x1.875,mobile,touch" + colorScheme light
mcp__plugin_chrome-devtools-mcp_chrome-devtools__lighthouse_audit → device "mobile"
```

Note: the MCP lighthouse_audit only returns Accessibility / BP / SEO / Agentic. For Performance metrics use `performance_start_trace` which gives LCP / CLS / breakdown.

**Always test on the workers.dev URL,** not the live production domain until DNS is cut over.

### Common diagnostic findings (most are unscored)

| Lighthouse flag                              | What it's actually saying                                     | Fix                                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| "Reduce unused JavaScript"                   | React + Astro runtime has unreachable error-handling branches | Unavoidable without Preact swap. Accept.                                                                       |
| "Improve image delivery — Est savings X KiB" | Loaded files are slightly bigger than display needs           | Tighten srcset breakpoints if X > 100 KiB. Otherwise theoretical.                                              |
| "Avoid long main-thread tasks (78 ms found)" | Radix Sheet hydration on `MobileNav`                          | Fires after LCP/FCP. Real-user INP is fine. Accept.                                                            |
| "Render-blocking SanityImage.css (18 KiB)"   | The whole Tailwind output is chunked under that name          | Extracting critical CSS is high effort for marginal LCP benefit at current scores. Skip.                       |
| "Uses third-party cookies (sanitySession)"   | Sanity CDN sets a session cookie                              | `crossorigin="anonymous"` BREAKS Sanity images. Skip.                                                          |
| "No CSP"                                     | Astro 6's `security.csp` would satisfy this                   | DON'T enable — ClientRouter's runtime inline scripts get blocked. See CLAUDE.md → Stack → Astro config don'ts. |

---

## Share images (Open Graph)

Every page shares a 1200x630 card in the church's brand (2027-01-02, one family with the invitation
at `/invite/`): the church itself, brick by brick, on the cream ground, standing on a brown road. The
mark and name are top left, then a small brick-red line (the section or a date) and the title in
Young Serif. Home sets the church's full name with the Site settings tagline under it. It is made to
be read at 300px wide, which is how a text message shows it. Drawn by `scripts/lib/og-card.mjs`
(site-specific; the starter's PORTABLE `scripts/lib/render-og.mjs` is not called here).

The road says when and where (`src/lib/share-card.ts`, from Church facts and Events, never typed):

| Page                         | The road says                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------- |
| Home, Plan your visit        | every Sunday time with its name, and the address                                          |
| `/come/`, `/come/wednesday/` | the day of the week, the time and the address; never a date, as a phone keeps the picture |
| An event                     | its own date, time and place, also when the event has a photo                             |
| Every other page             | Hamilton, Ohio                                                                            |

A time of six in the evening or later draws the church at night with its lights on.

**The cards make themselves (2026-10-26).** `npm run build` draws them: nothing is committed and
there is nothing to remember after a title changes or a page is added.

1. `BaseLayout.astro` decides each page's share image (`src/lib/og-card-marker.ts`): a picture the
   page passes (a post's cover, a sermon's picture), then the page's own Share image from the
   Studio, then the generated card at `/og/<route>.jpg`, then Site settings' default share image
   (only reachable on the password pages, which render on request), then `og-default.png`. For the
   card it writes an `x-og-card` marker in the head with the title and kicker. Pages say their
   kicker through the `ogCard` prop (`{ kicker }`, `{ title }`, `{ home: true }`). Lines two and
   three of the kicker are when and where.
2. `scripts/build-og-cards.mjs` (after `astro build`) reads every marker in `dist/client`, draws
   the card as a JPEG (about 150 KB) into `dist/client/og/`, adds `?v=<hash>` to the og:image URL
   so Facebook and text apps fetch a changed card, and removes the marker.
3. Each card is cached by a hash of its HTML in `node_modules/.cache/og-cards` (restored between
   CI and deploy runs by `actions/cache`). Measured 2026-10-26 on 29 pages: 3.2 s cold, 0.1 s warm.
4. It uses Playwright's Chromium when installed, else the machine's Chrome or Edge (a GitHub
   runner's Chrome). With no browser it never fails the build: those pages share
   `og-default.png` and the log says why.

The machinery is the starter's (PORTS.md card 169): `scripts/build-og-cards.mjs`,
`scripts/lib/og-build.mjs`, `src/lib/og-card-marker.ts` and their tests are PORTABLE, so change
them in the starter. The design is Auburn's own: `scripts/lib/og-card.mjs` keeps the three exports
the build calls (`cardHtml`, `renderHtml`, `closeCards`).

`npm run og` still draws `public/og-default.png` (committed) from the Site settings tagline, with no
times on it, since a committed picture would not change with them. A
square icon uploaded in Site settings replaces the brand kit's mark on every card at the next
build. Titles up to about 70 characters fit (104px down to 50px, four lines at most); em and en
dashes become colons.

To try a card by hand:

```js
import { renderCard, closeCards } from './lib/og-card.mjs';
await renderCard({ title, kicker: 'Sermon series', outPath: 'card.jpg' }); // kicker is optional
await closeCards(); // once, at the end, or the process never exits
```

## Regenerate logos

Source files live in `src/assets/`. To regenerate from a source image:

```bash
# 1. Build new variants from a source JPG
node scripts/generate-logo-variants.mjs
# OR with a specific source file:
node scripts/generate-logo-variants.mjs your-logo.jpg

# 2. Optimize before Astro picks them up
node scripts/optimize-logo-files.mjs
```

The PNGs land in `src/assets/` (NOT `public/`) so Astro's `<Image>` / `getImage()` pipeline can emit content-hashed WebPs. `Header.astro` and `Footer.astro` read these via `getImage()`.

**Don't move them back to `public/`** — Astro can't touch `public/` files and you'd lose the WebP conversion + content-hashing.

---

## The sermon podcast

`/sermons/podcast.xml` is built with the site (src/pages/sermons/podcast.xml.ts; the XML comes from
`podcastXml()` in src/lib/sermons.ts, unit-tested against Apple's required tags). Every sermon
with an uploaded audio file is an episode; publishing one adds it on the next rebuild. The channel
name, description, category and picture come from Studio > Sermons > Sermons page and podcast >
Podcast; the picture falls back to the Site settings sharing picture or logo, cropped square at
3000px. The owner name and email are Site settings' title and email.

Submitting it is a one-time job (the Site Guide's "Put the podcast on Apple and Spotify" is the
pastor's version):

1. Studio: fill the Podcast tab (a square picture, 1400 to 3000px), make sure Site settings has the
   church email, and publish at least one sermon with audio. Open the feed address and check it.
2. Apple: podcastsconnect.apple.com with the church's Apple Account, add a show by RSS feed, paste
   the address. Review takes a day to a few days.
3. Spotify: creators.spotify.com, add an existing podcast by RSS feed; Spotify emails a code to the
   feed's owner email. Usually live within hours.
4. Paste each show's public link into the Apple Podcasts and Spotify fields; /sermons/ then shows
   the buttons.

Never change the feed address after submitting: both directories follow it.

## Common Sanity tasks

### Church contact, giving and live links (Site settings > Church facts)

All empty-safe; each lights up after a publish. Phone and email are typed under Identity & contact
(`phone`, `email`) and confirmed with `phoneConfirmed` / `emailConfirmed`: they show in the menu,
the footer and Contact with a "To confirm" tag, and join the JSON-LD only once confirmed. `givingUrl`
(the Tithely giving page, https, on the Church facts tab) makes every menu link to `/give/` go there instead (`src/lib/give.ts`). `liveStreamUrl`
is the Watch band's and footer's live link, and the Home "Live now" card's target during worship;
empty falls back to the Facebook row in Social links. `churchAddress.lat` / `lng` add the map pin
to the JSON-LD with a confirmed address. All are resolved once in `src/lib/church-facts.ts`.

### Forms (the form builder: Content > Forms, the Form section, `/api/form/`)

A `form` document holds the questions, a recipient KEY (`office`, `pastor`, from Site settings >
Forms) and its thank-you line; the Form section shows it; `src/pages/api/form.ts` checks the answers
against the form's own questions, stores them in D1 (`form_submissions`, `migrations/0002`), then
emails the recipient. Nothing a visitor types reaches Sanity. A prayer form's words are cleared from
D1 once its email is accepted. Until an email path exists, `GET /api/form/` answers
`{ ready: false }` and every Form section shows "please email or call us instead" (the church's
email and phone from Church facts), so nobody types into a form that cannot send. The Contact
page's own form and `/api/contact/` are unchanged.

Question kinds (2026-10-26): the shared `formQuestion` (short text, email, phone, long text, choose
one, yes/no) plus two of Auburn's own, as their own items in the list: `formDateQuestion` ("A
date", the phone's date picker, "Only from today on" by default) and `formTickQuestion` ("Tick any
that apply", 2 to 12 boxes). Both are read and checked on the server by `src/lib/church-form.ts`
(`normalizeFormQuestions`, `validateFormSubmission`); the email lists ticked choices one per line
and gives a date in words, and D1's `answers` JSON carries `kind` and `values` beside the words. No
file uploads, on purpose. The shared type stays the starter's PORTABLE copy.

Chips and no-JavaScript posts (2026-12-13): on the page a "choose one" question is radio chips and a
yes/no or "tick any" question checkbox chips (`ChoiceChips.astro`), real inputs with the same names
and values as before, so nothing on the server changed for the script's JSON post. With JavaScript
off the form now sends too: the browser checks the required answers, posts the fields to
`/api/form/`, `rawFromFields` (`src/lib/church-form.ts`) turns them into the same submission and
the same checks run, and the answer is a 303 back to the page at the thank-you (`#…-sent`), the
"please email or call us" note (`#…-off`, forms not switched on) or the try-again line
(`#…-retry`, a failed check, including Turnstile, which needs the script). The timing check needs
the script and is skipped for a plain post; the honeypot still applies.

**Switching forms on (Nathan, once; needs the church's domain on Cloudflare).** Workers Paid is
NOT needed while every form goes to the church's own addresses: Cloudflare sends to a verified
destination address free on any plan, outside the monthly quota (pricing page, checked 2026-12-12).
Each recipient verifies once by clicking Cloudflare's email (Email > Destination addresses); until
then its rows land `notified = 0` in D1 and nothing is lost. Workers Paid is only for mail to
visitors (RSVP confirmations, the newsletter). Run these in PowerShell from the repo root:

1. `npx wrangler d1 create fbc-auburn-contact` and note the `database_id`.
2. `npx wrangler d1 migrations apply fbc-auburn-contact --remote` (creates `contact_submissions`
   and `form_submissions`).
3. `npx wrangler email sending enable <church domain>` (outbound only; leaves the church's own
   mail alone).
4. Secrets, each from its prompt: `npx wrangler secret put CONTACT_FROM` (an address on the
   sending domain), `npx wrangler secret put CONTACT_TO` (the contact form's and the fallback
   destination), and `npx wrangler secret put FORM_RECIPIENTS` with JSON such as
   `{"office":"office@church.example","pastor":"pastor@church.example"}`. Every address must be a
   verified destination. A new name in Site settings > Forms can instead get its address from an
   administrator in the Studio (below); with neither, its forms go to `office`, then to `CONTACT_TO`.
5. In `wrangler.jsonc`, uncomment the `d1_databases` block (name `fbc-auburn-contact`, the id
   from step 1) and `send_email`, commit and deploy.
6. Nothing to do for the studio dashboard: `SITE_DATA` is already bound (key `auburn`, starter card 210),
   so from the first stored submission each form reports a short preview to studio-status `/inbox`.
7. Send one labelled test through a live form, then read it back:
   `npx wrangler d1 execute fbc-auburn-contact --remote --command "SELECT id, form_id, notified, notify_error, cleared FROM form_submissions ORDER BY id DESC LIMIT 1"`.
   `notified = 1` is the proof.

**Where messages go, set in the Studio (2026-10-26).** Under Site settings > Forms > Who forms can
go to, a signed-in ADMINISTRATOR sees "Where their messages go": one row per name plus the Contact
page, with the address in use and a box to change it (`src/sanity/components/FormRecipientEmails.tsx`,
`/api/studio/form-recipients/`, `src/lib/form-recipients.ts`). Addresses live in D1
(`form_recipient_addresses`, `migrations/0005_form_recipients.sql`), never in the dataset. A new
address is emailed a link (`/api/form-recipient/confirm/`, one button, signed with `MAIL_SECRET`)
and is used only once confirmed; without the email backbone it is saved as unconfirmed and never
used. `/api/form/` takes a confirmed D1 address first, then `FORM_RECIPIENTS`, then the office, then
the "contact" address, then `CONTACT_TO`. To switch it on, Nathan runs once:
`npx wrangler d1 migrations apply fbc-auburn-contact --remote` (adds the table; until then the panel
says one more step is needed and the secret decides). On Cloudflare Email Sending, a destination
must be verified in Cloudflare before mail reaches it, so verify the new address there too (Resend
has no such step). `/api/contact/` (the starter's PORTABLE route) takes the confirmed Contact row
first, then `CONTACT_TO` (starter PORTS.md card 174, which made `src/lib/form-recipients.ts` and its
test PORTABLE); `/api/form/` uses the same row as its last fallback.

Before the domain is on Cloudflare, `npx wrangler secret put WEB3FORMS_KEY` is the fallback email path, but it
emails the Web3Forms account's own address whatever the recipient, so prayer requests would go there
too. Optional spam check: `PUBLIC_TURNSTILE_SITE_KEY` at build plus `TURNSTILE_SECRET`.

**Testing locally without any Cloudflare resource.** Build, then copy `dist/server/wrangler.json`
to `dist/server/wrangler.test.json` adding a local D1 binding (any id, `migrations_dir:
"../../migrations"`), `send_email: [{ "name": "EMAIL" }]` and vars `CONTACT_FROM`,
`FORM_RECIPIENTS` and `FORM_TEST_FIXTURES: "1"`; apply the migrations with `--local -c` that file and
run `npx wrangler dev -c dist/server/wrangler.test.json`. The two fixture forms on
`/styleguide/sections/` (`src/lib/church-form-fixtures.ts`) then send, wrangler writes each email to
a local file, and the rows land in the local D1. `FORM_TEST_FIXTURES` must never be set in
production.

### Add a new field to a page singleton

1. Edit `src/sanity/schemaTypes/<page>.ts` — add `defineField(...)`.
2. `npm run typegen` (regenerates `src/lib/sanity.types.ts`).
3. Add the field to the GROQ projection in `src/lib/queries.ts` (for non-section fields) or to `sectionsProjection()` if it is inside a section block.
4. Use the field in the corresponding Astro page or section component with a sensible fallback.
5. Write a backfill script in `scripts/` to set the value on the existing production doc (use `setIfMissing` so future editor changes aren't clobbered).
6. `npm run build` to confirm the site and the embedded Studio build clean.
7. Commit the schema file and the regenerated `src/lib/sanity.types.ts` together, then push. The deploy publishes the Studio along with the site.

See the full schema-change procedure above (in the "Schema-change procedure" section) for the complete order of operations.

---

## Common gotchas (the ones that have bitten at least once)

| Symptom                                                         | Cause                                                                                        | Fix                                                                                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Theme reverts to light after clicking a nav link                | View Transitions reset html className on swap                                                | The anti-FOUC script in BaseLayout listens for `astro:after-swap` and re-applies. Don't remove that listener.                      |
| Footer logo renders broken / empty                              | Footer is below first paint, head script ran before footer img existed in DOM                | Same anti-FOUC script has a `DOMContentLoaded` listener for exactly this. Don't remove.                                            |
| Sanity image broken with CORS error                             | `crossorigin="anonymous"` was added to a `<img>` pointing at `cdn.sanity.io`                 | Remove the `crossorigin` attribute. Sanity CDN doesn't send Access-Control-Allow-Origin headers.                                   |
| Inline scripts blocked, theme/polish/scroll-attribute all break | Someone enabled `security.csp` in `astro.config.mjs`                                         | Remove the config block. See CLAUDE.md → Stack → Astro config don'ts.                                                              |
| Logo renders squished                                           | width/height attributes on the `<img>` don't match the actual file dimensions                | Make sure `<Image width={X} height={Y}>` uses dimensions matching the source's intrinsic aspect ratio.                             |
| `text-link` className override on white BG doesn't work         | Tailwind v4 sorts utilities alphabetically; `text-link` beats `text-bg` later in the cascade | Add a component prop (like `CtaLink`'s `onDark`) instead of trying to override via className.                                      |
| Eyebrow text fails Lighthouse contrast on light mode            | `text-foreground/65` on light backgrounds = ~3.6:1 (fails AA)                                | Bump to `text-foreground/80` (~5.4:1, passes). Don't add new `/65` instances on muted/background surfaces.                         |
| TOC sidebar empty on a long-form post                           | No h2/h3/h4 in the body                                                                      | Add headings in Sanity. `extractHeadings()` only sees those three levels.                                                          |
| Playwright `fullPage` screenshot is mostly blank                | `[data-reveal]` elements start at `opacity: 0` until the IntersectionObserver fires          | `page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible')))` before screenshot. |
| Build fails on fresh clone with Sanity query errors             | `PUBLIC_SANITY_PROJECT_ID` is not set                                                        | Expected — `sanityFetch` returns fallbacks when unconfigured. Set the env var to connect a real project.                           |
| Image optimizer path mismatch after adapter upgrade             | `@astrojs/cloudflare` upgraded past `13.5.5`                                                 | Revert to exactly `13.5.5`. See CLAUDE.md gotcha #8.                                                                               |
| Featured section shows wrong item as the hero                   | Falling back to date-based default                                                           | Toggle `featured: true` on the item to pin. Sections sort `featured desc, publishedAt desc`.                                       |

---

## Useful one-liners

```bash
# Find every <img> in the codebase
# (Sanity-sourced imgs are handled by SanityImage.astro; local ones use Astro <Image>)
grep -rn '<img' src/

# Find every client: directive (Astro hydration audit)
grep -rn 'client:' src/

# Check what's actually deployed on the workers URL
curl -s "https://your-worker.workers.dev/?cb=$(date +%s)" | grep -oE 'SOMETHING_TO_LOOK_FOR'
```

---

## When something feels wrong

1. **Check the deployed workers URL first**, not localhost — the bug might already be fixed and just hasn't been redeployed.
2. **Open Chrome DevTools and check Console + Network** — most of the "weird" bugs in this codebase have been either CSP violations, CORS issues, or theme/View Transitions interaction. All show up loudly in DevTools.
3. **Read CLAUDE.md → relevant section** before changing anything. The non-obvious fixes are documented; reverting them tends to re-break the same bugs.
4. **Run `npm run build` locally** — Astro's build output catches a lot (missing imports, schema mismatches, image-pipeline errors).
5. **Diff against the last known-good commit** — `git log --oneline -20` then `git diff <hash>..HEAD -- src/path`.

---

_See `CLAUDE.md` for the full architecture reference._
