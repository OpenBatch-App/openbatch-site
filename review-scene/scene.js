/* "How a number earns its place" on /research/#follow. Choosing a figure shows its source, label and check, and opens its entries in the core.
   Words and figures are in the page (src/_includes/review-trail.html) and are never animated or counted up; only the core, the
   lines and the pen strokes through withdrawn figures move. core.js and Rough Notation (people-scene/vendor/) load when the section
   comes near. With reduced motion everything is shown in place at once. Without 3D the dates still open every entry. */
(() => {
const here = document.currentScript.src.replace(/[^/]*$/, ''), box = document.querySelector('.rvw-app'); if (!box) return;
const $ = (s, p = box) => p.querySelector(s), all = (s, p = box) => [...p.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)');
const tabs = all('[role=tab]'), figs = tabs.map(t => document.getElementById(t.getAttribute('aria-controls'))), entries = all('.rvw-all .rvw-entry'), count = entries.length, view = $('.rvw-view'), chips = $('.rvw-chips'), lines = $('.rvw-lines'), pos = $('.rvw-pos'), prev = $('.rvw-prev'), next = $('.rvw-next');
const on = i => tabs[i].dataset.on.split(',').map(Number); let at = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'), now = 0, world = null, pen = null, marks = [], frame = null, busy = false;

box.classList.add('js'); $('.rvw-tabs').hidden = false; $('.rvw-record').hidden = false;
figs.forEach((f, i) => { f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', tabs[i].id); f.tabIndex = 0 });

/* the dates beside the core */
function deal() { chips.replaceChildren(...[...new Set([...on(at), now])].sort((a, b) => b - a).map(n => { const e = entries[n - 1], b = document.createElement('button'), t = document.createElement('b'); b.type = 'button'; b.dataset.n = n; b.classList.toggle('extra', !on(at).includes(n)); t.textContent = e.dataset.chip; b.append(t, ` Rev ${e.dataset.rev}`); b.setAttribute('aria-pressed', String(n === now)); b.addEventListener('click', () => go(n, true)); return b })); place() }
function go(n, keep) { const focus = document.activeElement?.closest?.('.rvw-chips') ? n : 0; now = Math.max(1, Math.min(count, n)); entries.forEach((e, i) => e.classList.toggle('on', i === now - 1)); const text = `Entry ${now} of ${count}`; if (pos.textContent !== text) pos.textContent = text; prev.disabled = now === 1; next.disabled = now === count; deal(); if (focus) $(`button[data-n="${now}"]`, chips)?.focus({ preventScroll: true }); if (!busy) world?.show(on(at).map(k => k - 1), now - 1, still.matches) }
function follow(i) { at = i; tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1 }); figs.forEach((f, k) => f.classList.toggle('on', k === i)); go(+tabs[i].dataset.start); strike() }
tabs.forEach((t, i) => { t.addEventListener('click', () => follow(i)); t.addEventListener('keydown', e => { const k = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); const j = (k + tabs.length) % tabs.length; follow(j); tabs[j].focus() }) });
prev.addEventListener('click', () => go(now - 1)); next.addEventListener('click', () => go(now + 1));

/* a pen stroke through each withdrawn figure */
function strike() { if (!pen) return; marks.forEach(m => m.remove()); marks = all('.rvw-gone', figs[at]).map(e => { const m = pen.annotate(e, { type: 'strike-through', color: '#F2A274', strokeWidth: e.offsetHeight > 44 ? 4 : 3, iterations: 2, animate: !still.matches, animationDuration: 520 }); m.show(); return m }) }

/* dates line up with their layers and keep clear of each other */
function place() { const b = [...chips.children]; if (!frame || !world) { lines.replaceChildren(); return }
  const { W, H, layers } = frame, tall = b[0]?.offsetHeight || 44, room = tall + 6, want = b.map(c => layers[c.dataset.n - 1].y - tall / 2), y = [...want]; for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + room); let over = y[y.length - 1] + tall - H + 4; if (over > 0) y[y.length - 1] -= over; for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - room);
  const shift = Math.max(0, want.reduce((s, v, i) => s + y[i] - v, 0) / y.length); for (let i = 0; i < y.length; i++) y[i] -= shift; if (y[0] < 4) { const d = 4 - y[0]; for (let i = 0; i < y.length; i++) y[i] += d }
  const left = W - Math.max(...b.map(c => c.offsetWidth)) - (W < 520 ? 0 : 12); lines.setAttribute('viewBox', `0 0 ${W} ${H}`);
  lines.innerHTML = b.map((c, i) => { c.style.transform = `translate(${left.toFixed(1)}px,${y[i].toFixed(1)}px)`; const l = layers[c.dataset.n - 1], x0 = l.r + 2, y1 = y[i] + tall / 2, m = Math.max(x0 + 8, left - 26); return `<path class="${+c.dataset.n === now ? 'on' : ''}" d="M${x0.toFixed(1)} ${l.y.toFixed(1)}C${m.toFixed(1)} ${l.y.toFixed(1)} ${(left - 22).toFixed(1)} ${y1.toFixed(1)} ${left.toFixed(1)} ${y1.toFixed(1)}"/><circle class="${+c.dataset.n === now ? 'on' : ''}" cx="${x0.toFixed(1)}" cy="${l.y.toFixed(1)}" r="3.5"/>` }).join('');
  const [a, z] = [$('.rvw-new'), $('.rvw-old')]; a.style.transform = W < 520 ? `translate(0,${Math.max(0, frame.top[1] - 58).toFixed(1)}px)` : `translate(calc(${(frame.top[0] - 14).toFixed(1)}px - 100%),${(frame.top[1] - 4).toFixed(1)}px)`; z.style.transform = `translate(calc(${(frame.bottom[0] - 14).toFixed(1)}px - 100%),${(frame.bottom[1] - 52).toFixed(1)}px)` }
follow(at);

/* ---------- 3D, when it comes near ---------- */
function flat() { world = frame = null; box.classList.remove('live'); chips.querySelectorAll('button').forEach(b => { b.style.transform = '' }); lines.replaceChildren() }
async function start() {
  import(`${here}../people-scene/vendor/rough-notation.esm.js`).then(m => document.fonts.ready.then(() => { pen = m; box.classList.add('inked'); strike() })).catch(() => {});
  try { const { core } = await import(`${here}core.js`), w = await core($('.rvw-gl'), { count, onFrame: f => { frame = f; place() } }); world = w; w.lost(flat); box.classList.add('live');
    const open = jump => w.show(on(at).map(k => k - 1), now - 1, jump);
    if (still.matches) open(true); else { busy = true; view.classList.add('building'); const run = () => w.stack(() => { busy = false; view.classList.remove('building'); open(false) }); w.show([], -1, true); new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); run() } }, { threshold: .3 }).observe(view) }
    hands(w) } catch (e) { flat() }
}
/* drag to turn the core; press a layer to read its entry. Every entry can also be reached with the Older and Newer buttons */
function hands(w) { const c = w.canvas; let down = null, v = 0; const where = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] };
  c.addEventListener('pointerdown', e => { if (e.button) return; down = { x: e.clientX, y: e.clientY, last: e.clientX, far: 0 }; v = 0; c.setPointerCapture(e.pointerId) });
  c.addEventListener('pointermove', e => { if (!down) { const i = e.pointerType === 'mouse' && !busy ? w.hit(...where(e)) : -1; c.style.cursor = i >= 0 ? 'pointer' : 'grab'; w.hover(i); return } const d = e.clientX - down.last; down.last = e.clientX; down.far = Math.max(down.far, Math.hypot(e.clientX - down.x, e.clientY - down.y)); if (down.far > 5) { v = d * .009; w.turn(v); c.style.cursor = 'grabbing' } });
  const up = e => { if (!down) return; const tap = down.far <= 5 && e.type === 'pointerup'; down = null; c.style.cursor = 'grab'; if (tap && !busy) { const i = w.hit(...where(e)); if (i >= 0) go(i + 1) } else if (!still.matches && Math.abs(v) > .004) w.glide(v) };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => { if (!down) w.hover(-1) }) }
if ('IntersectionObserver' in window && 'ResizeObserver' in window) { const io = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; io.disconnect(); start() }, { rootMargin: '700px' }); io.observe(box) }
})();
