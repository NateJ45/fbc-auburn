# Home carries fewer styles it never uses

_January 2, 2027._ Home's styles came to 155.4 KB against a limit of 155, when two pull requests that
were each under it landed together. They are at 150.9 KB now, and the limit is where it was.

The step that trims each page's styles looks for a class by its letters, anywhere on the page. Five
names were so short that their letters turn up in other words (`es` in "images", `cl` in "class"), and
two shared scripts asked for a class that belongs to one section. So every page carried those styles.

- Named in full: `on-this-page` (was `otp`), `end-drawing` (`es`), `candle-block` (`cl`),
  `stage-link` (`st-link`) and `stage-title` (`st-title`).
- Found by a marker: `data-object` (the brick path walks round it) and `data-text-body` (where the
  verse reveal looks).

Nothing looks different. Every element on every page has the same computed style as before, at 390
and 1280. How to name the next block: [`../performance.md`](../performance.md).
