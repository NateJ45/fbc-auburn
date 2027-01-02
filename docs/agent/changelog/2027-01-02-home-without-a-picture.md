# The menu over Home's opening when it has no picture

_January 2, 2027._ The second launch rehearsal (pull request 535) was the first with the rule that launch
takes every stand-in away, so Home opened on plain dark brown, and `tests/contrast.spec.ts` called the
white menu unreadable. It reads well: white on dark brown, about 16 to 1. The bar has no ground of its own
over the opening, and with no picture there the test read the page's cream in its place.

- Home's header carries `data-contrast-media`, which has that test look at what is painted behind the words.
- `tests/home-without-picture.spec.ts` takes the picture out in the browser. A change that would make the
  menu hard to read on launch day shows up before it.
- Two unsteady tests hold still: the Contact form's failed send is measured at one moment, and the details
  blocks give their fades time to start before axe reads the colours.
- "Write to us" on Contact says "by email to the church". There is no office with hours.
