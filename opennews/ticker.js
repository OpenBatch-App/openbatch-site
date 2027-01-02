/* The OpenNews ticker. The moving strip is @magic-spells/scrolling-content 2.1.1 (MIT, opennews/ticker/LICENSE, https://github.com/magic-spells/scrolling-content).
   This adds the Pause button, holds still while a link has the keyboard, and drops lines whose date has passed. */
document.querySelectorAll('.on-tape').forEach(box => {
  const strip = box.querySelector('scrolling-content'), button = box.querySelector('button'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  let old = false; strip.querySelectorAll('[data-until]').forEach(a => { if (a.dataset.until < today) { a.remove(); old = true } });
  if (old) strip.rebuild();
  let off = false, held = false;
  const set = () => { strip.paused = off || held };
  const calm = () => { button.hidden = still.matches };
  button.addEventListener('click', () => { off = !off; button.textContent = off ? 'Play' : 'Pause'; set() });
  /* A link reached by keyboard is scrolled fully into view: whole when it fits, from its first word when it is wider than the strip.
     While moving or paused, the track is laid out at its start for that (the strip is still meanwhile) and put back when the keyboard leaves. */
  const track = strip.querySelector('scrolling-track'); let was = null;
  const reveal = a => {
    if (!still.matches && was === null) { was = track.style.transform; track.style.transform = 'none'; strip.scrollLeft = 0 }
    const s = strip.getBoundingClientRect(), r = a.getBoundingClientRect();
    const d = r.width > s.width || r.left < s.left ? r.left - s.left : r.right > s.right ? r.right - s.right : 0;
    if (d) strip.scrollLeft += d;
  };
  strip.addEventListener('focusin', e => { held = e.target.matches(':focus-visible'); set(); if (held && !e.target.closest('[data-clone]')) { reveal(e.target); requestAnimationFrame(() => reveal(e.target)) } });
  strip.addEventListener('focusout', e => {
    if (strip.contains(e.relatedTarget)) return;
    held = false; if (was !== null) { track.style.transform = was; was = null }
    if (!still.matches) strip.scrollLeft = 0; set();
  });
  still.addEventListener('change', calm); calm();
});
