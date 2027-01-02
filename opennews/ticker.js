/* The OpenNews ticker. The moving strip is @magic-spells/scrolling-content 2.1.1 (MIT, opennews/ticker/LICENSE, https://github.com/magic-spells/scrolling-content).
   This adds the Pause button, holds still while a link has the keyboard, and drops lines whose date has passed. */
document.querySelectorAll('.on-tape').forEach(box => {
  const strip = box.querySelector('scrolling-content'), button = box.querySelector('button'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  let old = false; strip.querySelectorAll('[data-until]').forEach(a => { if (a.dataset.until < today) { a.remove(); old = true } });
  if (old) strip.rebuild();
  let off = false, held = false;
  /* A link reached by keyboard is scrolled fully into view: whole when it fits, from its first word when it is wider than the strip.
     While moving or paused, the track is laid out at its start for that (the strip is still meanwhile) and put back when it moves again.
     On phones a stopped tape switches to a reading layout (class "read", see site.css): one whole story at a time, full width. */
  const track = strip.querySelector('scrolling-track'), phone = matchMedia('(max-width: 560px)'); let was = null;
  const flat = () => { if (!still.matches && was === null) { was = track.style.transform; track.style.transform = 'none'; strip.scrollLeft = 0 } };
  const unflat = () => { if (was !== null) { track.style.transform = was; was = null } if (!still.matches) strip.scrollLeft = 0 };
  const reveal = a => {
    flat();
    const s = strip.getBoundingClientRect(), r = a.getBoundingClientRect();
    const d = r.width > s.width || r.left < s.left ? r.left - s.left : r.right > s.right ? r.right - s.right : 0;
    if (d) strip.scrollLeft += d;
  };
  /* The real story at the start of the moving strip (a copy made for the loop stands for the story it copies). */
  const first = () => { const x = strip.getBoundingClientRect().left + 24, all = [...strip.querySelectorAll('scrolling-item > a')], a = all.find(l => l.getBoundingClientRect().right > x) || all[0];
    return strip.querySelectorAll('scrolling-item:not([data-clone]) > a')[[...a.parentElement.children].indexOf(a)] };
  const set = () => {
    strip.paused = off || held;
    const read = phone.matches && !still.matches && (off || held);
    /* A stopped strip scrolls like any other (so a finger can swipe between stories); dragging is only for the moving strip. */
    if (read || still.matches) strip.setAttribute('drag', 'false'); else strip.removeAttribute('drag');
    if (read === box.classList.contains('read')) return;
    if (read) { const a = held ? document.activeElement : first(); box.classList.add('read'); if (a) reveal(a) }
    else { box.classList.remove('read'); unflat() }
  };
  const calm = () => { button.hidden = still.matches };
  button.addEventListener('click', () => { off = !off; button.textContent = off ? 'Play' : 'Pause'; set() });
  strip.addEventListener('focusin', e => { held = e.target.matches(':focus-visible'); set(); if (held && !e.target.closest('[data-clone]')) { reveal(e.target); requestAnimationFrame(() => reveal(e.target)) } });
  strip.addEventListener('focusout', e => {
    if (strip.contains(e.relatedTarget)) return;
    held = false; if (!box.classList.contains('read') || !off) unflat(); set();
  });
  phone.addEventListener('change', set);
  still.addEventListener('change', () => { calm(); set() }); calm(); set();
});
