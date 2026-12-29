/* The two concrete clocks, on /why-openbatch/#clock and in the home page feature. Markup: src/_includes/concrete-clock.html.
   Works without 3D: the sliders, the two readings, the sentence and the table need only this file and sums.js.
   world.js and three.js load when the scene comes near. With reduced motion nothing plays by itself.
   The visitor enters the working time of their own mix; never fill one in for them. */
(() => {
const here = document.currentScript.src.replace(/[^/]*$/, ''), box = document.querySelector('.cc'), sums = window.__obWhySums; if (!box || !sums) return;
const $ = (s, p = box) => p.querySelector(s), all = (s, p = box) => [...p.querySelectorAll(s)], reduce = matchMedia('(prefers-reduced-motion: reduce)');
const stage = $('.cc-stage'), lay = $('.cc-lay'), play = $('.cc-play'), say = $('.cc-say'), ins = Object.fromEntries(all('input[data-in]').map(i => [i.dataset.in, i])), sets = all('[data-set]');
const base = { drive: +box.dataset.drive, wait: +box.dataset.wait, move: +box.dataset.move, limit: '' };
const read = () => { const v = { ...base }; for (const k in ins) v[k] = ins[k].value; return v }, plural = n => `${n} minute${n === 1 ? '' : 's'}`;
let r, v, world = null, t = 0, playing = false, raf = 0, seen = false;

/* ---------- words and numbers ---------- */
const put = (k, s) => all(`[data-o="${k}"]`).forEach(e => { if (e.textContent !== s) e.textContent = s });
function sentence() {
  if (r.ready === null || r.site === null) return 'Fill in each time to compare the two clocks.';
  if (r.gap === 0) return `Both reach the forms ${plural(r.site)} after the water goes in. With no drive and no wait, mixing on site makes no difference to the clock.`;
  return `Ready-mix reaches the forms ${plural(r.ready)} after the water goes in. Mixed on site, it’s ${plural(r.site)}.`;
}
const rest = n => n === null ? 'Add your mix’s time' : n > 0 ? plural(n) : 'None. It runs out before the forms';
function show() {
  v = read(); r = sums.clock(v); const bad = 'limit' in ins && String(v.limit).trim() !== '' && sums.num(v.limit) === null;
  for (const k of ['drive', 'wait', 'move']) { if (ins[k]) { ins[k].style.setProperty('--p', `${(ins[k].value - ins[k].min) / (ins[k].max - ins[k].min) * 100}%`); ins[k].setAttribute('aria-valuetext', plural(+v[k])) } put(k, plural(+v[k])) }
  put('ready', plural(r.ready)); put('site', plural(r.site)); put('readyLeft', rest(r.readyLeft)); put('siteLeft', rest(r.siteLeft));
  const err = $('.cc-err'); if (err) err.textContent = bad ? 'Enter minutes as a number, like 90.' : '';
  sets.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set.split(',').every((n, i) => +n === +v[['drive', 'wait', 'move'][i]]))));
  say.textContent = sentence(); dials();
}
/* the two dials: minutes since the water went in, at the moment shown */
const WHERE = { a: ['Water in at the plant', 'On the road', 'Waiting at the site', 'Moving to the forms', 'At the forms'], b: ['No water yet, so no clock', 'Moving to the forms', 'At the forms'] };
function dials() {
  const d = +v.drive, w = +v.wait, m = +v.move, run = playing || t < 0, now = run ? t : 0;
  const one = (k, total, where) => { const e = $(`.cc-read[data-k="${k}"]`), past = Math.round(Math.max(0, total + now)); $('b', e).textContent = run ? past : total; const l = $('.cc-where', e); if (l.textContent !== where) l.textContent = where;
    const turn = Math.min(1, (run ? past : total) / 60), full = Math.floor((run ? past : total) / 60); $('.cc-ring', e).style.strokeDashoffset = 100 - 100 * ((run ? past : total) % 60) / 60 * (turn ? 1 : 0) - (full && !((run ? past : total) % 60) ? 100 : 0); e.classList.toggle('over', full > 0); e.classList.toggle('off', run && past <= 0 && total + now < 0) };
  one('a', d + w + m, now >= 0 ? WHERE.a[4] : now >= -m ? WHERE.a[3] : now >= -m - w ? WHERE.a[2] : now > -m - w - d + .6 ? WHERE.a[1] : WHERE.a[0]);
  one('b', m, now >= 0 ? WHERE.b[2] : now >= -m ? WHERE.b[1] : WHERE.b[0]);
}

/* ---------- labels that sit on the drawing ---------- */
const tags = {}; for (const [k, s, c] of [['drive', '', 'on'], ['wait', '', 'on'], ['moveA', '', 'on'], ['moveB', '', 'on'], ['waterA', 'Water goes in', 'pin'], ['waterB', 'Water goes in', 'pin'], ['mat', 'Materials already here', 'pin soft'], ['forms', 'At the forms', 'pin']]) { const e = document.createElement('span'); e.className = `cc-tag ${c}`; e.textContent = s; lay.append(e); tags[k] = e }
function place(f) { const set = (k, on, x, y, z, s, side) => { const e = tags[k]; if (s && e.textContent !== s) e.textContent = s; e.classList.toggle('show', !!on); if (!on) return; const p = f.at(x, y, z); e.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) ${side || 'translate(-50%,-50%)'}` };
  const seg = (k, z, a, b, n, word) => { const room = f.px(a, b, z), long = `${word} ${n} min`; set(k, n > 0 && (f.tall ? room > 15 : room > 22), (a + b) / 2, f.tall ? 0 : -.19, z + f.front + .07, f.tall ? `${n} min` : room > long.length * 7.6 + 14 ? long : `${n}`, f.tall && 'translate(calc(-100% - 7px),-50%)') };
  seg('drive', f.za, -f.la, -f.mv - f.wt, +v.drive, 'Drive'); seg('wait', f.za, -f.mv - f.wt, -f.mv, +v.wait, 'Wait'); seg('moveA', f.za, -f.mv, 0, +v.move, 'To the forms'); seg('moveB', f.zb, -f.mv, 0, +v.move, 'To the forms');
  const low = 'translate(-14px,10px)';
  if (f.tall) { set('waterA', true, -f.la - .1, 5.4, f.za); set('waterB', true, -f.lb - 7.6, 3.4, f.zb) } else { set('waterA', true, -f.la + 1.35, 4.1, f.za, '', 'translate(0,-50%)'); set('waterB', true, -f.lb, -1.12, f.zb + f.front, '', low) }
  set('mat', !f.tall, -f.lb - 6.2, -1.12, f.zb + f.front, '', low); set('forms', !f.tall, 1.9, 1.95, f.za - .6) }

/* ---------- playing the run ---------- */
const ICON = { play: 'M3 1.5v11l9-5.5z', pause: 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z' }, label = () => { $('path', play).setAttribute('d', playing ? ICON.pause : ICON.play); $('span', play).textContent = playing ? 'Pause' : t < 0 ? 'Go on' : 'Play the run' };
function go(from) { cancelAnimationFrame(raf); const total = Math.max(r.ready, 1); if (from !== undefined) t = from; const pace = total / Math.min(13, 5.5 + total * .07); let was = performance.now(), hold = from !== undefined ? .7 : 0; playing = true; label();
  const step = n => { const dt = Math.min(.1, (n - was) / 1000); was = n; if (hold > 0) hold -= dt; else { const near = t > -(+v.move) - .3 ? .42 : 1; t = Math.min(0, t + dt * pace * near) } dials(); world?.time(t, true); if (t >= 0) { playing = false; label(); setTimeout(() => { if (!playing) world?.time(0, false) }, 900); return } raf = requestAnimationFrame(step) }; raf = requestAnimationFrame(step) }
function stop() { playing = false; cancelAnimationFrame(raf); label() }
play.addEventListener('click', () => { seen = true; if (playing) return stop(); go(t < 0 ? undefined : -r.ready) });
function changed() { show(); if (playing || t < 0) { stop(); t = 0; label(); dials() } seen = true; world?.set({ drive: +v.drive, wait: +v.wait, move: +v.move }, reduce.matches); world?.time(0, false) }
for (const k in ins) ins[k].addEventListener('input', changed);
sets.forEach(b => b.addEventListener('click', () => { b.dataset.set.split(',').forEach((n, i) => { const k = ['drive', 'wait', 'move'][i]; if (ins[k]) ins[k].value = n; base[k] = +n }); changed(); if (!reduce.matches && world) setTimeout(() => { if (!playing && t === 0) go(-r.ready) }, 750) }));
$('.cc-example')?.addEventListener('click', () => { ins.limit.value = 120; changed(); ins.limit.focus() });
box.classList.add('js'); show(); label();

/* ---------- 3D, when it comes near ---------- */
if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
new IntersectionObserver((es, io) => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
  import(here + 'world.js').then(m => { world = m.world($('.cc-gl'), { onFrame: place }); world.set({ drive: +v.drive, wait: +v.wait, move: +v.move }, true); world.time(0, false); world.lost(() => { stop(); world = null; stage.classList.remove('live'); stage.classList.add('flat'); play.hidden = true }); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('live'))); play.hidden = false; window.__obClock = { world, go, at: x => { stop(); t = x; label(); dials(); world.time(x, true) } };
    if (!reduce.matches) new IntersectionObserver((e2, i2) => { if (!e2.some(e => e.intersectionRatio > .55)) return; i2.disconnect(); if (!seen) go(-r.ready) }, { threshold: [.55, .7] }).observe(stage) }).catch(() => stage.classList.add('flat')) }, { rootMargin: '700px' }).observe(stage);
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop() });
})();
