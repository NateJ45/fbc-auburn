## 2027-01-02: Photographs for the children's times and the top of Ministries

The last two places where a drawing stood in for people take a photograph or a short clip now.

- **Plan your visit, "Where your kids will be".** Each time has a picture over its words, where four small
  drawings of the church said which floor the children were on. The words say that already, and every word
  stayed. On a phone the picture is a small square beside the time, so the section is as quick to scan as before.
- **Ministries.** The page opens on one large photograph of people together, beside its title and one sentence.
  The row of names over the groups was always the way in, and still is. Any inner page with a background
  photo gets the same larger picture.
- **In the Studio.** Each time has a **Photo** and a **Short video**; the opening banner's **Background video** works
  on every page. The help text says what to photograph and that no child's face goes up without a signed form.
  Until the church's own are in, a stand-in with its small label; after launch an empty place closes.
- **One player.** `src/scripts/clip-player.ts` is Home's, moved out of `HomeHero.astro` and shared. Pausing one clip
  pauses them all, on the next visit too. A clip further down the page is not fetched until it is near.
- **The focus point holds.** In these slots the circle an editor drags onto a face brings that face into the frame
  at every size (`src/lib/photo-focus.ts`). CSS alone cut off the head of somebody near the top of a tall photo.
- **Home's photograph is sharp on a phone.** A phone was sent the whole wide photo at the width of its screen and
  stretched it about four times over the tall opening. It gets a tall cut of the part it shows now: 1.4 file pixels for
  each pixel it is drawn at on a 390 by 844 screen at 3x, where it had 0.7, and about the same weight.
  `OpeningPhoto.astro`, `src/lib/phone-cut.ts`; the inner pages' "Photo behind the words" has it too.
- **The review page tells the truth about the photos.** It said none of them hold up the website. One does: the launch
  check waits for the church's own photo or clip at the top of Home, so the page names it (Sunday worship, from the
  back), and its line on the list says what it is for.

Gone: `ChurchFloors.astro`, and the names, links and lights of `ChurchWindows.astro`, which stays as the building in
Home's evening drawing. The answers saved for both stay in the content, out of sight.
