/* OpenSpecs: the reviewer's pen on the sample specification, and the pictures beside the lines worth a second look. Each [data-ink] phrase gets a pen mark (ring, line, tick, ask) drawn over it,
   shaped by perfect-freehand (vendor/). Marks are drawn once when first seen, and at once for people who ask for less motion. They are decoration: the words carry the meaning. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)'), lib = window.PerfectFreehand;
  const line = (a, b, n = 24, bow = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * bow]; });
  /* pen paths in pixels, from the phrase's box and the clause's left margin on its first line (top) */
  const MARKS = {
    ring: b => { const rx = b.w / 2 + 2, ry = b.h / 2 + 5, cx = b.x + b.w / 2, cy = b.y + b.h / 2; return [Array.from({ length: 73 }, (_, i) => { const t = i / 72, a = -2.3 + t * 6.75, k = 1 + .05 * Math.sin(t * 3.1) - .035 * t; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * (k + .06 * t)]; })]; },
    line: b => [line([b.x - 2, b.y + b.h + 2], [b.x + b.w + 5, b.y + b.h], 28, 1.6), line([b.x + 8, b.y + b.h + 6.5], [b.x + b.w - 4, b.y + b.h + 5], 20, 1)],
    tick: b => [[...line([6, b.top + b.h * .5], [12, b.top + b.h * .86], 8), ...line([12, b.top + b.h * .86], [26, b.top - 1], 14, 1.5).slice(1)]],
    ask: b => [line([b.x - 2, b.y + b.h + 2], [b.x + b.w + 4, b.y + b.h + 1], 26, 1.6),
      [...Array.from({ length: 22 }, (_, i) => { const a = -2.9 + i / 21 * 4.1; return [15 + Math.cos(a) * 5.6, b.top + 5 + Math.sin(a) * 5.6]; }), ...line([17, b.top + 10.2], [15, b.top + 15.5], 6).slice(1)], [[15, b.top + 20.5], [15.4, b.top + 20.9]]]
  };
  const shape = pts => { const o = lib.getStroke(pts.map(([x, y], i) => [x, y, .42 + .3 * Math.sin(Math.min(1, i / 30) * 2.6)]), { size: 3.4, thinning: .55, smoothing: .6, streamline: .3, simulatePressure: false }); return o.length ? 'M' + o.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z' : ''; };
  const draw = (host, move) => {
    const at = host.querySelector('[data-ink]'), box = host.getBoundingClientRect(), r = at.getBoundingClientRect(); if (!r.width) return;
    const strokes = MARKS[at.dataset.ink]({ x: r.left - box.left - host.clientLeft, y: r.top - box.top - host.clientTop, w: r.width, h: r.height, top: at.parentNode.getClientRects()[0].top - box.top - host.clientTop });
    let svg = host.querySelector('svg.os-ink'); if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'os-ink'); svg.setAttribute('aria-hidden', 'true'); host.append(svg); }
    const paths = strokes.map(() => document.createElementNS(NS, 'path')); svg.replaceChildren(...paths); cancelAnimationFrame(host._ink);
    const total = strokes.reduce((n, s) => n + s.length, 0), put = done => { for (let i = 0, left = done; i < strokes.length; left -= strokes[i].length, i++) paths[i].setAttribute('d', left > 1 ? shape(strokes[i].slice(0, Math.ceil(left))) : ''); };
    host._drawn = true; if (!move || still.matches) return put(total);
    const ms = 260 + total * 6; let t0; const step = t => { t0 ??= t; const k = Math.min(1, (t - t0) / ms); put(total * (1 - (1 - k) ** 2)); if (k < 1) host._ink = requestAnimationFrame(step); }; host._ink = requestAnimationFrame(step);
  };
  const hosts = lib ? [...document.querySelectorAll('.os-inked')].filter(h => h.querySelector('[data-ink]')) : [];
  /* one after another within a group, the first time it is on screen */
  const seen = new IntersectionObserver(es => { let n = 0; for (const e of es) if (e.isIntersecting && !e.target._drawn) { seen.unobserve(e.target); e.target._drawn = true; setTimeout(() => draw(e.target, true), still.matches ? 0 : 250 + 650 * n++); } }, { threshold: .9 });
  hosts.forEach(h => seen.observe(h));
  const again = () => hosts.forEach(h => { if (h.querySelector('.os-ink')) draw(h, false); });
  if (hosts.length) { new ResizeObserver(again).observe(document.querySelector('.os-sheet')); addEventListener('resize', again); document.fonts?.ready.then(again); }

  /* choosing a clause on the sample sheet shows its note */
  const tabs = [...document.querySelectorAll('.os-sheet [aria-controls]')];
  const pick = (b, focus) => { tabs.forEach(t => { const on = t === b; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on); }); if (focus) b.focus({ preventScroll: true }); if (lib) draw(b, true); };
  tabs.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const to = { ArrowDown: i + 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); pick(tabs[(to + tabs.length) % tabs.length], true); }); });

  /* the lines worth a second look: one picture at a time. It opens as often written, gets its pen mark, then turns to what to ask; the two buttons go back and forth */
  const lines = document.getElementById('osLines'), wide = matchMedia('(min-width:1001px)'); let timer, raf;
  if (!lines) return; lines.classList.add('js');
  const say = (fig, s) => { fig.classList.toggle('ask', s === 'ask'); fig.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x.dataset.s === s)); };
  const mark = fig => { cancelAnimationFrame(raf); const path = fig.querySelector('.pen'); if (!lib || !path) return;
    path._pts ||= (() => { const g = document.createElementNS(NS, 'path'); g.setAttribute('d', path.dataset.pen); const n = g.getTotalLength(); return Array.from({ length: 70 }, (_, i) => { const q = g.getPointAtLength(n * i / 69); return [q.x, q.y]; }); })();
    if (still.matches) return path.setAttribute('d', shape(path._pts)); path.setAttribute('d', ''); let t0; const step = t => { t0 ??= t; const k = Math.min(1, (t - t0) / 800); path.setAttribute('d', shape(path._pts.slice(0, Math.max(2, Math.round(70 * k))))); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  const play = fig => { clearTimeout(timer); say(fig, 'now'); mark(fig); if (!still.matches) timer = setTimeout(() => say(fig, 'ask'), 3600); };
  const ready = li => li?.querySelectorAll('img').forEach(i => i.loading = 'eager');
  const open = li => { [...lines.children].forEach(x => { const on = x === li; x.classList.toggle('on', on); x.querySelector('.os-l').setAttribute('aria-expanded', on); }); clearTimeout(timer); if (li) { ready(li.nextElementSibling); play(li.querySelector('.os-pic')); } };
  lines.addEventListener('click', e => {
    const s = e.target.closest('[data-s]'), l = e.target.closest('.os-l');
    if (s) { clearTimeout(timer); const fig = s.closest('.os-pic'); say(fig, s.dataset.s); if (s.dataset.s === 'now') mark(fig); }
    if (l) { const li = l.closest('li'), was = l.getBoundingClientRect().top; open(!wide.matches && li.classList.contains('on') ? null : li); if (!wide.matches) scrollBy({ top: l.getBoundingClientRect().top - was, behavior: 'instant' }); }
  });
  wide.addEventListener('change', () => { if (wide.matches && !lines.querySelector('.on')) open(lines.children[0]); });
  const first = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { first.disconnect(); ready(lines.children[1]); if (lines.children[0].classList.contains('on')) play(lines.querySelector('.os-pic')); } }, { threshold: .4 }); first.observe(lines.querySelector('.os-pic'));
})();
