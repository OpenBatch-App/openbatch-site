/* Place, Test and Publish on the home page (src/_includes/journey.html). One number, t, runs from 0 to 12: a stop for each tab.
   The tabs, the slider and Play all move t, and world.js draws whatever t says. Figures are in the page and never counted up.
   On phones the drawing stays in view and each step plays as it is scrolled to. With reduced motion every stop is shown in place
   at once and nothing plays by itself. Without 3D a still picture for each step takes its place. */
(() => {
const here = document.currentScript.src.replace(/[^/]*$/, ''), box = document.querySelector('.jny-app'); if (!box) return;
const $ = (s, p = box) => p.querySelector(s), all = (s, p = box) => [...p.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width:820px)');
const stage = $('.jny-stage'), tabs = all('[role=tab]'), panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls'))), steps = all('.jny-steps>li'), slide = $('#jnyAt'), play = $('.jny-play'), ages = all('.jny-age'), res = all('.jny-res'), stills = all('.jny-still');
const SECONDS = [2.4, 3.6, 2.4, 3.4, 8.6, 5.6, 5.6, 5.6, 3.4, 2, 1.6, 1.6], REST = [.9, .9, .9, 1.1, 1.1, 1, 1, 1.2, 2.2, 2.4, 2.4, 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let t = 0, world = null, raf = 0, touring = false, until = 12, shownStop = 0, met = false, settle = 0;

box.classList.add('js'); all('.jny-tabs').forEach(e => { e.hidden = false }); $('.jny-track').hidden = false;
panels.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[i].id); p.tabIndex = 0 });
const say = n => { const p = panels[n - 1], step = $('h3', steps[Math.floor((n - 1) / 4)]).textContent; return `${step}, ${tabs[n - 1].textContent}: ${$('.jny-big', p).textContent.trim()}` };

/* the stop being worked towards */
const stopAt = v => clamp(Math.ceil(v - .02), 1, 12);
function mark() { const n = stopAt(t), k = Math.floor((n - 1) / 4); slide.value = t; slide.style.setProperty('--p', t / 12); if (n === shownStop) return; shownStop = n; slide.setAttribute('aria-valuetext', say(n));
  for (let i = k * 4; i < k * 4 + 4; i++) { const on = i === n - 1; tabs[i].setAttribute('aria-selected', String(on)); tabs[i].tabIndex = on ? 0 : -1; panels[i].classList.toggle('on', on) } steps.forEach((e, i) => e.classList.toggle('on', i === k)); stills.forEach((e, i) => e.classList.toggle('on', i === k)) }
function to(v) { t = v; mark(); world?.time(t) }

/* moves */
const soft = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
function glide(goal, secs, done) { cancelAnimationFrame(raf); const a = t, d = goal - a; let gone = 0, was = performance.now(); if (still.matches || !world || Math.abs(d) < .001) { to(goal); return done?.() }
  const step = n => { gone += Math.min(.06, (n - was) / 1000); was = n; const u = Math.min(1, gone / secs); to(u < 1 ? a + d * (secs > 2 ? u : soft(u)) : goal); if (u < 1) raf = requestAnimationFrame(step); else done?.() }; raf = requestAnimationFrame(step) }
const label = () => { $('path', play).setAttribute('d', touring ? 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z' : 'M3 1.5v11l9-5.5z'); $('span', play).textContent = touring ? 'Pause' : t > 11.9 ? 'Play again' : 'Play' };
function halt() { touring = false; cancelAnimationFrame(raf); clearTimeout(settle); label() }
function go(n) { halt(); met = true; const d = n - t; glide(n, d > 0 && d <= 1.001 ? Math.max(.7, SECONDS[n - 1] * d * .8) : Math.min(2.4, .7 + Math.abs(d) * .25), label) }
/* the tour: one stop after another, with a rest at each */
function tour(end = 12) { halt(); touring = true; until = end; label(); const next = () => { if (!touring) return; if (t >= until - .001) { touring = false; return label() } const n = Math.floor(t + .001) + 1; glide(n, SECONDS[n - 1] * (n - t), () => { settle = setTimeout(next, REST[n - 1] * 1000) }) }; next() }

tabs.forEach((b, i) => { b.addEventListener('click', () => go(i + 1)); b.addEventListener('keydown', e => { const a = Math.floor(i / 4) * 4, j = i - a, k = { ArrowRight: j + 1, ArrowLeft: j + 3, Home: 0, End: 3 }[e.key]; if (k === undefined) return; e.preventDefault(); const n = a + k % 4; tabs[n].focus({ preventScroll: true }); go(n + 1) }) });
slide.addEventListener('input', () => { halt(); met = true; const v = +slide.value; to(still.matches || !world ? Math.round(v) : v) });
slide.addEventListener('change', () => { if (world && !still.matches) { const n = Math.round(t); glide(n, .5, label) } });
slide.addEventListener('keydown', e => { const n = { ArrowRight: Math.floor(t + .01) + 1, ArrowUp: Math.floor(t + .01) + 1, ArrowLeft: Math.ceil(t - .01) - 1, ArrowDown: Math.ceil(t - .01) - 1, PageUp: Math.floor(t + .01) + 4, PageDown: Math.ceil(t - .01) - 4, Home: 0, End: 12 }[e.key]; if (n === undefined) return; e.preventDefault(); go(clamp(n, 0, 12)) });
play.addEventListener('click', () => { met = true; if (touring) return halt(); if (t > 11.9) { to(0) } tour() });
mark(); label();

/* labels that sit on the drawing */
function place(f) { const put = (e, p, on, by) => { e.classList.toggle('show', !!on); if (on) e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) ${by}` };
  f.rack.forEach((r, i) => put(ages[i], r.p, r.on, 'translate(-50%,-100%)')); f.shelf.forEach((p, i) => put(res[i], p, f.shelfOn, 'translate(-50%,0)')) }
function flat() { halt(); world = null; box.classList.remove('live'); box.classList.add('flat'); play.hidden = true; to(Math.round(t)) }

/* ---------- 3D, when it comes near ---------- */
if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return flat();
new IntersectionObserver((es, io) => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
  import(here + 'world.js').then(m => m.world($('.jny-gl'), { onFrame: place })).then(w => { world = w; w.lost(flat); if (still.matches && !met) t = 4; shownStop = 0; to(t); box.classList.add('live'); play.hidden = still.matches;
    /* computers: play once when the drawing is in view. Phones: play the step being read */
    new IntersectionObserver(e => { const v = e[e.length - 1]; if (v.intersectionRatio < .2 && touring) halt(); if (v.intersectionRatio > .6 && !met && !phone.matches && !still.matches) { met = true; tour() } }, { threshold: [0, .19, .61] }).observe(stage);
    let last = -1; const reading = new IntersectionObserver(e => { for (const x of e) if (x.isIntersecting && phone.matches && !still.matches) { const i = steps.indexOf(x.target); if (i === last) continue; last = i; halt(); const a = i * 4; if (t < a || t > a + 4) glide(a, .01 + Math.min(1.2, .4 + Math.abs(t - a) * .1), () => tour(a + 4)); else tour(a + 4) } }, { rootMargin: '-62% 0px -37% 0px' }); steps.forEach(e => reading.observe(e))
  }).catch(flat) }, { rootMargin: '700px' }).observe(stage);
document.addEventListener('visibilitychange', () => { if (document.hidden && touring) halt() });
})();
