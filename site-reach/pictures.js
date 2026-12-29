/* /site-reach/, under the calculator: the three pictures in "What the numbers mean" and the drive time in "When the haul is too long".
   1 A stopwatch shows the visitor's own times, and their limit once they enter one. It never suggests a limit.
   2 A sign shows the truck count as a minimum. The four things that add trucks hang under it, with no amounts: we don't guess them.
   3 A mason lifts a slump cone and an engineer takes notes, because the calculator can't judge the concrete.
   The numbers come from reach.js, which sends "reach" every time they change. Anime.js (start-scene/vendor/) moves things and Rough Notation
   (people-scene/vendor/) draws the pencil lines. People and land come from scene-kit/kit.js. There is deliberately no picture of trucks.
   Each picture plays once when it comes on screen, and again on request. Reduced motion shows the finished pictures. */
(() => {
'use strict';
const A = window.__obArt, root = document.getElementById('how'), now = () => window.__obReach;
if (!A || !root || !now()) return;
const here = document.currentScript.src.replace(/[^/]*$/, ''), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = 2 * Math.PI, W = 440, H = 300, GY = 262, INK = '#123B32', LIME = '#BDEB73';
const f = n => Math.round(n * 10) / 10, mix = (a, b, p) => a + (b - a) * p, clamp = v => Math.max(0, Math.min(1, v)), ease = p => { p = clamp(p); return p * p * (3 - 2 * p) };
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), svgOf = k => root.querySelector(`[data-hn="${k}"] svg`);
const words = (x, y, s, t, c = INK, o = '') => `<text x="${x}" y="${y}" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="${s}" text-anchor="middle" fill="${c}" ${o}>${t}</text>`;
let lib = null, pencil = null;

/* ---------- land behind all three ---------- */
{ const d = document.createElement('div');
  d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${(A.GRADS.sky + A.GRADS.gnd).replaceAll('hs-', 'hn-')}
<radialGradient id="hn-sun"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".25" stop-color="#FFEFC0" stop-opacity=".7"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></radialGradient>
<linearGradient id="hn-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F7F5"/><stop offset=".5" stop-color="#AEBAB6"/><stop offset="1" stop-color="#6F7C78"/></linearGradient>
<linearGradient id="hn-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6C08A"/><stop offset="1" stop-color="#B98650"/></linearGradient>
<linearGradient id="hn-post" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D9AE76"/><stop offset="1" stop-color="#8E6438"/></linearGradient>
<linearGradient id="hn-sign" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D5145"/><stop offset="1" stop-color="#0F332B"/></linearGradient>
<linearGradient id="hn-conc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C3CAC4"/><stop offset="1" stop-color="#7C8780"/></linearGradient></defs></svg>`;
  root.prepend(d.firstChild); }
const fir = (x, y, h) => `<g transform="translate(${x} ${y})">${A.firArt(h, ['#5F8A6B', '#35594A'])}</g>`;
const land = (sun, firs) => `<path d="M0 0H${W}V${GY}H0z" fill="url(#hn-sky)"/><circle cx="${sun}" cy="120" r="130" fill="url(#hn-sun)"/><g transform="translate(-20 14) scale(.72)">${A.peaks}</g>
<path d="M0 ${GY - 34}Q110 ${GY - 56} 220 ${GY - 36}T${W} ${GY - 42}V${GY}H0z" fill="#7F9F83"/><path d="M0 ${GY - 14}Q150 ${GY - 26} 300 ${GY - 14}T${W} ${GY - 16}V${GY}H0z" fill="#9DB183"/>${firs.map(a => fir(...a)).join('')}<path d="M0 ${GY - 4}H${W}V${H}H0z" fill="url(#hn-gnd)"/>`;

/* ---------- 1. the stopwatch ---------- */
const CX = 304, CY = 164, R = 84;
const on = (a, r) => [f(CX + r * Math.sin(a)), f(CY - r * Math.cos(a))];
const arc = (a, b, r) => { if (b - a < .002) return ''; b = Math.min(b, a + TAU - .001); return `M${on(a, r)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${on(b, r)}` };
/* the dial's full turn: the next round number of minutes that leaves room after the longest time */
const face = most => { const step = [1, 2, 5, 10, 15, 30, 60, 120, 240, 480, 960].find(s => most / s <= 11.4) || Math.ceil(most / 11); return { step, whole: 12 * step } };
const dial = (() => {
  const svg = svgOf('clock'), say = document.getElementById('hnLimit'), enter = document.getElementById('hnEnter');
  svg.innerHTML = `${land(70, [[34, 262, 96], [148, 262, 118], [182, 260, 78], [424, 262, 100]])}
<path d="M204 270Q304 256 414 270T444 284H194z" fill="#3A2E1C" opacity=".22"/><rect x="${CX - 9}" y="${CY - 140}" width="18" height="26" fill="url(#hn-steel)"/><rect id="hn-knob" x="${CX - 17}" y="${CY - 152}" width="34" height="17" rx="5" fill="${INK}"/><g transform="rotate(42 ${CX} ${CY})"><rect x="${CX - 7}" y="${CY - 130}" width="14" height="14" rx="3" fill="url(#hn-steel)"/></g>
<circle cx="${CX}" cy="${CY}" r="118" fill="url(#hn-steel)"/><circle cx="${CX}" cy="${CY}" r="109" fill="#FBFAF3"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#E3E2D8" stroke-width="20"/>
<g id="hn-ticks"></g><path id="hn-aw" fill="none" stroke="#7FB2C9" stroke-width="20"/><path id="hn-ad" fill="none" stroke="#2F665C" stroke-width="20"/><path id="hn-au" fill="none" stroke="#E0A64E" stroke-width="20"/>
<path id="hn-lim" fill="none" stroke="#C2481E" stroke-width="6" stroke-linecap="round"/><path id="hn-hand" fill="${INK}"/>
<g id="hn-big"></g>${words(CX, CY + 30, 14, 'water added', '#52635D')}${words(CX, CY + 47, 14, 'to truck empty', '#52635D')}`;
  const g = k => svg.querySelector('#hn-' + k), s = { w: 0, d: 0, u: 0, whole: 60, p: reduce.matches ? 1 : 0 };
  let to = null;
  const draw = () => { const t = now(), a = m => m / s.whole * TAU, end = (s.w + s.d + s.u) * s.p;
    let from = 0; for (const [k, m] of [['aw', s.w], ['ad', s.d], ['au', s.u]]) { const b = Math.min(from + m, end); g(k).setAttribute('d', b > from ? arc(a(from), a(b), R) : ''); from += m }
    const h = a(end), [x, y] = on(h, 73), [x1, y1] = on(h - .1, 62), [x2, y2] = on(h + .1, 62); g('hand').setAttribute('d', `M${x} ${y}L${x1} ${y1}L${x2} ${y2}z`);
    const big = t.time(end); g('big').innerHTML = words(CX, CY + 6, big.length > 11 ? 18 : big.length > 8 ? 21.5 : 26, big);
    const lim = t.v.lim; g('lim').setAttribute('d', lim === null ? '' : `M${on(a(lim), 70)}L${on(a(lim), 105)}`) };
  g('ticks').innerHTML = times(12, i => { const a = i / 12 * TAU; return `<path d="M${on(a, 98)}L${on(a, i % 3 ? 102 : 106)}" stroke="${i % 3 ? '#9AA7A1' : INK}" stroke-width="${i % 3 ? 2 : 3}" stroke-linecap="round"/>` });
  const change = quick => { const { v, c, time } = now(), n = face(Math.max(c.elapsed, v.lim || 0)); to = { w: v.wat, d: c.drive, u: v.site, ...n };
    say.firstElementChild.textContent = v.lim === null ? 'No limit entered yet.' : `The orange mark is your limit, ${time(v.lim)}.`; enter.textContent = v.lim === null ? 'Enter yours' : 'Change it';
    const { step, ...goal } = to;
    if (quick || !lib || reduce.matches) { Object.assign(s, goal); draw() } else lib.animate(s, { ...goal, duration: 600, ease: 'out(3)', onUpdate: draw }) };
  enter.hidden = false; enter.onclick = () => { const b = document.getElementById('sr-lim'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' }) };
  return { change, draw, wait() { s.p = 0; draw() }, end() { s.p = 1; draw() }, play() { s.p = 0; lib.animate(g('knob'), { y: [CY - 152, CY - 146, CY - 152], duration: 320, ease: 'inOut(2)' }); return lib.animate(s, { p: 1, duration: 2400, delay: 200, ease: 'inOut(2)', onUpdate: draw }) } };
})();

/* ---------- 2. the sign ---------- */
const sign = (() => {
  const svg = svgOf('count'), BEAM = 176, TAGS = [['Traffic', 18, 80, 26], ['Breakdowns', 104, 112, 40], ['Washout', 222, 84, 26], ['Driver hours', 312, 112, 40]];
  svg.innerHTML = `${land(350, [[212, 262, 60], [244, 262, 84]])}
<path d="M34 270q30 -8 60 0zM346 270q30 -8 60 0z" fill="#3A2E1C" opacity=".25"/><rect x="50" y="92" width="16" height="178" fill="url(#hn-post)"/><rect x="374" y="92" width="16" height="178" fill="url(#hn-post)"/>
<rect x="12" y="${BEAM - 8}" width="416" height="14" rx="2" fill="url(#hn-wood)"/><path d="M12 ${BEAM - 7}H428" stroke="#F3D6A8" stroke-width="2"/>
<g id="hn-board"><rect x="84" y="24" width="272" height="142" rx="12" fill="url(#hn-sign)"/><rect x="91" y="31" width="258" height="128" rx="8" fill="none" stroke="${LIME}" stroke-width="3"/>${[[102, 42], [338, 42], [102, 148], [338, 148]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#A9B7B1"/>`).join('')}${words(220, 60, 18, 'At least', LIME)}<g id="hn-n"></g></g>
${TAGS.map(([t, x, w, drop], i) => `<g id="hn-t${i}"><path d="M${x + 14} ${BEAM + 4}V${BEAM + drop}M${x + w - 14} ${BEAM + 4}V${BEAM + drop}" stroke="#59645F" stroke-width="2"/><rect x="${x}" y="${BEAM + drop}" width="${w}" height="34" rx="4" fill="url(#hn-wood)"/><path d="M${x + 3} ${BEAM + drop + 1.5}h${w - 6}" stroke="#F6DDB2" stroke-width="2"/>${words(x + w / 2, BEAM + drop + 23, 15.5, t, '#2B2117')}<circle cx="${x + w - 3}" cy="${BEAM + drop + 1}" r="10" fill="#9A4A1B"/><path d="M${x + w - 8} ${BEAM + drop + 1}h10M${x + w - 3} ${BEAM + drop - 4}v10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`).join('')}`;
  const g = k => svg.querySelector('#hn-' + k), s = { n: 0, a: [0, 0, 0, 0], y: [1, 1, 1, 1] };
  const draw = () => { const { num } = now(), n = Math.round(s.n), t = num(n); g('n').innerHTML = words(220, 122, t.length > 6 ? 46 : 62, t, '#fff') + words(220, 147, 18, n === 1 ? 'truck' : 'trucks', LIME);
    TAGS.forEach(([, x, w], i) => { g('t' + i).setAttribute('transform', `translate(0 ${f((1 - s.y[i]) * -26)}) rotate(${f(s.a[i])} ${x + w / 2} ${BEAM})`); g('t' + i).setAttribute('opacity', f(clamp(s.y[i] * 2) * 10) / 10) }) };
  const hang = (i, delay = 0, drop = true) => { const o = { q: 0 }; return lib.animate(o, { q: 1, duration: 1700, delay, ease: 'linear', onUpdate: () => { const t = o.q * 1.7; if (drop) s.y[i] = ease(t / .3); s.a[i] = (i % 2 ? -1 : 1) * 9 * Math.exp(-2.6 * t) * Math.cos(8 * t) * (1 - o.q); draw() } }) };
  TAGS.forEach((_, i) => g('t' + i).addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && lib && !reduce.matches && s.y[i] === 1 && Math.abs(s.a[i]) < .1) hang(i, 0, false) }));
  return { change(quick) { const n = now().c.fleet; if (quick || !lib || reduce.matches) { s.n = n; draw() } else lib.animate(s, { n, duration: 600, ease: 'out(3)', onUpdate: draw }) },
    draw, wait() { s.y.fill(0); draw() }, end() { s.y.fill(1); s.a.fill(0); draw() }, play() { s.y.fill(0); draw(); lib.animate(s, { n: [0, now().c.fleet], duration: 900, ease: 'out(3)', onUpdate: draw }); return TAGS.map((_, i) => hang(i, 700 + i * 380)).at(-1) } };
})();

/* ---------- 3. the slump cone ---------- */
const cone = (() => {
  const svg = svgOf('mix'), F = A.people('hnp'), X = 220, G = 274, S = 1.02, MAN = 134;
  const man = (id, x, d, o) => `<g transform="translate(${x} ${G}) scale(${S})">${F.figure(id, d, o)}</g>`;
  const disc = (x, t, art) => `<g transform="translate(${x} 36)"><circle r="25" fill="#fff"/><circle r="25" fill="none" stroke="${INK}" stroke-width="2.5"/>${art}</g>${words(x, 80, 15.5, t)}`;
  svg.innerHTML = `${land(220, [[18, 262, 104], [424, 262, 112]])}
<path d="M146 ${G + 6}L158 ${G - 7}H258L270 ${G + 6}z" fill="#E1E6E3"/><path d="M146 ${G + 6}H270V${G + 10}H146z" fill="#7C8984"/>
<path id="hn-pile" fill="url(#hn-conc)"/><g id="hn-cone"><g transform="scale(${S})">${A.slumpCone}</g></g>${man('b', 350, -1, { skin: 's4', hat: 1, top: 'navy', sleeve: 'navy', pants: 'khaki', hair: '#17110E', glasses: 1 })}${man('a', MAN, 1, { skin: 's2', hat: 1, sleeve: 'teal', pants: 'denim', boots: 'rubber', glove: 'glove', hair: '#1D1411' })}
${disc(106, 'Weather', '<circle cx="-5" cy="-5" r="8" fill="#F2B84B"/><path d="M-12 11a6 6 0 0 1 1 -11.500a8 8 0 0 1 15 -1.500a6.5 6.5 0 0 1 2 13z" fill="#DCE8EC" stroke="#123B32" stroke-width="2" stroke-linejoin="round"/>')}
${disc(220, 'Mix', '<path d="M-16 10L-9 1L-1 2L4 -10L13 -4L17 10z" fill="#A49A83" stroke="#123B32" stroke-width="2" stroke-linejoin="round"/><path d="M-9 1L-3 10M-1 2L4 10M4 -10L6 2L17 10" fill="none" stroke="#123B32" stroke-width="1.5"/>')}
${disc(334, 'Admixtures', '<path d="M-5 -15H5V-9L9 -4V14H-9V-4L-5 -9z" fill="#7FB2C9" stroke="#123B32" stroke-width="2" stroke-linejoin="round"/><path d="M-9 1H9V9H-9z" fill="#fff" stroke="#123B32" stroke-width="1.5"/><path d="M-5 -15H5V-11H-5z" fill="#123B32"/>')}`;
  const g = k => svg.querySelector('#hn-' + k);
  for (const id of ['a', 'b']) { const q = k => svg.querySelector(`#hnp-${id}${k}`); F.FIG[id].el = { root: q(''), t: q('t'), hd: q('hd'), ab: q('ab'), af: q('af'), lb: q('lb'), lf: q('lf'), hbe: q('hb'), hfe: q('hf'), fbe: q('fb'), ffe: q('ff'), sh: q('sh'), tool: q('tool') } }
  F.FIG.b.el.tool.innerHTML = '<g transform="translate(-31 -92) rotate(-14)"><path d="M-3 -17H3V17H-3z" fill="#96693B"/><path d="M-5 -15H-2V15H-5z" fill="#fff"/></g>';
  const s = { p: 1 };
  /* 0 to .15 grip, to .5 lift, .2 to .7 the concrete settles, to 1 the cone goes down beside it */
  const draw = () => { const p = s.p, up = ease((p - .12) / .36), over = ease((p - .52) / .4), sink = ease((p - .24) / .4), cx = mix(X, 172, over), cy = G - 1 - 48 * up + 47 * over;
    g('cone').setAttribute('transform', `translate(${f(cx)} ${f(cy)})`);
    const top = mix(7, 13, sink), base = mix(13, 24, sink), h = mix(34, 19, sink);
    g('pile').setAttribute('d', `M${f(X - base)} ${G}Q${f(X - base + 1)} ${f(G - h * .45)} ${f(X - top)} ${f(G - h + 1)}Q${X} ${f(G - h - 3 * sink)} ${f(X + top)} ${f(G - h + 1.5)}Q${f(X + base - 1)} ${f(G - h * .45)} ${f(X + base)} ${G}z`);
    const hx = (cx - MAN) / S, hy = (cy - G) / S - 21, straight = up * (1 - over);
    F.pose('a', { hip: [mix(mix(2, -14, over), -2, straight), mix(-66, -78, straight)], lean: mix(mix(64, 56, over), 42, straight), head: mix(6, 2, straight), hf: [hx - 7, hy], hb: [hx + 6, hy - 1], ff: [14, 0], fb: [-20, -1] });
    const nod = Math.sin(p * 14) * 2 * (1 - p); F.pose('b', { hip: [0, -86], lean: -3, head: -6 + nod, hf: [-24 - 3 * Math.abs(Math.sin(p * 20)) * (p < 1 ? 1 : 0), -96], hb: [-27, -82], ff: [-12, 0], fb: [12, -1] }) };
  return { change() {}, draw, wait() { s.p = 0; draw() }, end() { s.p = 1; draw() }, play() { s.p = 0; return lib.animate(s, { p: 1, duration: 4200, ease: 'linear', onUpdate: draw }) } };
})();

/* ---------- the drive, in the last section ---------- */
const road = document.getElementById('hnRoad'), drive = () => { if (road) road.textContent = now().time(now().c.drive) };

/* ---------- play ---------- */
const all = { clock: dial, count: sign, mix: cone }, cards = [...root.querySelectorAll('[data-hn]')].map(el => ({ el, pic: all[el.dataset.hn], mark: null, run: 0 }));
const again = document.getElementById('hnAgain');
const line = c => { const e = c.el.querySelector('h3 em'); if (!pencil || !e || c.mark) return; c.mark = pencil.annotate(e, { type: 'underline', color: '#D98A2B', strokeWidth: 3, padding: 1, iterations: 2, animationDuration: 700, animate: !reduce.matches }); c.mark.show() };
const start = c => { const run = ++c.run; c.mark?.remove(); c.mark = null; if (!lib || reduce.matches) { c.pic.end(); line(c); return } c.pic.play().then(() => { if (run === c.run) { c.pic.end(); line(c) } }) };
root.classList.add('hn-on'); for (const k in all) all[k].change(true); drive();
for (const c of cards) if (!reduce.matches && c.el.getBoundingClientRect().top > innerHeight) c.pic.wait(); else c.pic.end();
document.addEventListener('reach', () => { for (const k in all) all[k].change(); drive() });
const ready = Promise.allSettled([import(here + '../start-scene/vendor/anime.esm.min.js').then(m => { lib = m }), import(here + '../people-scene/vendor/rough-notation.esm.js').then(m => { pencil = m })]);
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const c = cards.find(c => c.el === e.target); ready.then(() => start(c)) }), { threshold: .35 });
cards.forEach(c => io.observe(c.el));
const motion = () => { again.hidden = reduce.matches; if (reduce.matches) cards.forEach(c => c.pic.end()) };
again.addEventListener('click', () => cards.forEach(start)); reduce.addEventListener('change', motion); motion();
})();
