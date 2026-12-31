/* The OpenNews masthead turns through the photographs in src/_data/opennewsPhotos.json, each with its own credit.
   A photo loads just before it is needed. It holds still when paused, out of sight or in another tab; with reduced motion only the Next photo button changes it. */
(() => {
  const mast = document.querySelector('.on-mast'); if (!mast) return;
  const art = mast.querySelector('.on-art'), pics = [...art.querySelectorAll('img')], credits = [...mast.querySelectorAll('.on-credit p')], pause = mast.querySelector('[data-pause]'), next = mast.querySelector('[data-next]');
  if (pics.length < 2) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), HOLD = 9000; let at = 0, off = false, seen = true, busy = false, timer = 0;
  const load = i => { const p = pics[i]; if (p.dataset.src) { if (p.dataset.srcset) p.srcset = p.dataset.srcset; p.src = p.dataset.src; delete p.dataset.src; delete p.dataset.srcset } return p.decode() };
  const wait = () => { clearTimeout(timer); const run = !off && seen && !document.hidden && !still.matches; art.classList.toggle('held', !run); if (run) timer = setTimeout(show, HOLD) };
  async function show() {
    if (busy) return; busy = true; const to = (at + 1) % pics.length;
    try {
      await load(to);
      pics.forEach((p, i) => { p.classList.toggle('was', i === at); p.classList.toggle('on', i === to); if (i === to) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true') });
      credits.forEach((c, i) => c.classList.toggle('on', i === to)); at = to; load((to + 1) % pics.length).catch(() => {});
    } catch { /* a photo that doesn't load leaves the current one up */ }
    busy = false; wait();
  }
  pause.addEventListener('click', () => { off = !off; pause.textContent = off ? 'Play' : 'Pause'; wait() });
  next.addEventListener('click', show); next.hidden = false;
  const calm = () => { pause.hidden = still.matches; wait() };
  still.addEventListener('change', calm); document.addEventListener('visibilitychange', wait);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wait() }).observe(art);
  calm();
})();
