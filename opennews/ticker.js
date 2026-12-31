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
  strip.addEventListener('focusin', e => { held = e.target.matches(':focus-visible'); set() });
  strip.addEventListener('focusout', () => { held = false; if (!still.matches) strip.scrollLeft = 0; set() });
  still.addEventListener('change', calm); calm();
});
