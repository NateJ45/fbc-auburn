// Safe to edit by hand
// The name on the page a friend opens (FBC Auburn only, 2027-01-02).
//
// Put into the page as it stands, right after the heading (InviteWelcomeBlock.astro and InvitedBy.astro
// read this file raw), so the heading is right from the first paint and the name is out of the address
// before anything that counts visits has started. Plain JavaScript on purpose: nothing builds it.
//
// It also picks the day. The page is built once a day and holds the next few dates; the first one that
// is not over is the one shown, so somebody who opens the link on a Sunday afternoon is told about
// next Sunday, and somebody in the parking lot still sees today.
//
// The link is /come/#from=Ruth. The name is read, checked against the same rule as inviteName()
// (src/lib/invite.ts), and taken off the address at once. It stays in this tab's history entry only, so
// a refresh or the Back button still knows it. It is written with textContent, never as HTML, and
// anything that is not a short plain name leaves the page as it was: "You're invited."
// src/lib/invite-greeting.test.ts runs this very file.
(function () {
  // A second invitation opened in this same tab changes only the ending of the address, which does not
  // load the page again. So load it again: the new name is read, and it does not stay in the address.
  addEventListener('hashchange', function () {
    if (location.hash.indexOf('#from=') === 0) location.reload();
  });

  var clean = function (raw) {
    if (typeof raw !== 'string') return '';
    var name = raw.normalize('NFC').replace(/ {2,}/g, ' ').trim();
    return Array.from(name).length <= 24 && /^\p{L}[\p{L}\p{M}'’ -]*$/u.test(name) ? name : '';
  };
  var line = '';
  var shown = null;
  var days = Array.from(document.querySelectorAll('[data-over]'));
  days.forEach(function (day) {
    if (!shown && Date.parse(day.getAttribute('data-over')) > Date.now()) shown = day;
  });
  shown = shown || days[days.length - 1];
  days.forEach(function (day) {
    day.hidden = day !== shown;
  });
  if (shown) line = shown.getAttribute('data-line') || '';

  var state = history.state;
  var from = state && typeof state === 'object' ? clean(state.invitedBy) : '';
  if (location.hash.indexOf('#from=') === 0) {
    try {
      from = clean(decodeURIComponent(location.hash.slice(6)));
    } catch (e) {
      from = '';
    }
    try {
      history.replaceState(
        Object.assign({}, state, { invitedBy: from }),
        '',
        location.pathname + location.search,
      );
    } catch (e) {
      // The address keeps its ending; the page still works.
    }
  }
  if (!from) return;
  document.querySelectorAll('[data-invited]').forEach(function (el) {
    // The name has the colour it has on the card, so the page starts with the person who asked.
    var name = document.createElement('span');
    name.className = 'invited-by';
    name.textContent = from.replace(/'/g, '’');
    el.replaceChildren(name, ' ' + (line || el.getAttribute('data-invited')));
    el.hidden = false;
  });
})();
