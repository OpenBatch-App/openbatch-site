/* Turns the stacked slides into a deck. Without this file they stay a page that scrolls, with every note below. Slides: reveal.js (MIT, vendor/). */
(() => {
const $ = id => document.getElementById(id), root = document.querySelector('.reveal'), slides = [...document.querySelectorAll('.slides>section')], H = window.__obHaul; if (!window.Reveal) return;
root.classList.add('ready'); document.body.classList.add('on'); if (top !== self) document.body.classList.add('framed'); document.querySelector('nav').hidden = false; document.querySelectorAll('img[loading]').forEach(i => i.removeAttribute('loading'));
const deck = new Reveal(root, { embedded: true, disableLayout: true, controls: false, progress: false, center: false, overview: false, transition: 'none', keyboardCondition: () => false, touch: false, hash: top === self, help: false }), now = () => deck.getIndices().h;
const name = document.title;
function update() { const i = now(); $('index').textContent = `${i + 1} / ${slides.length}`; $('prev').disabled = !i; $('next').disabled = i === slides.length - 1; slides[i].scrollTop = 0; if (top === self) document.title = `${i + 1}. ${slides[i].getAttribute('aria-label')} | OpenBatch`; draw() }
/* the same chart as /why-openbatch/#carbon */
const plot = $('plot'), miles = $('miles'), box = document.querySelector('.try'); if (box) box.hidden = false;
function draw() { const w = plot.clientWidth; if (!w || !H) return; const small = w < 560; plot.innerHTML = small ? H.chart({ w, h: 300, miles: +miles.value, size: 13 }).svg : H.chart({ w: 720, h: 420, miles: +miles.value, size: 16 }).svg; $('dist').textContent = `${miles.value} miles`; miles.setAttribute('aria-valuetext', `${miles.value} miles one way`); const s = H.words(+miles.value); if ($('cmp').textContent !== s) $('cmp').textContent = s }
miles.addEventListener('input', draw); addEventListener('resize', draw);
$('prev').onclick = () => deck.prev(); $('next').onclick = () => deck.next();
$('notes').onclick = () => { const n = $(`n${now() + 1}`).cloneNode(true); n.removeAttribute('id'); $('here').replaceChildren(n); $('panel').showModal() }; $('shut').onclick = () => $('panel').close();
$('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => open(location.href, '_blank')); if (!document.fullscreenEnabled) $('full').hidden = true;
document.addEventListener('keydown', e => { if ($('panel').open || e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, on = e.target.closest?.('button,a'); if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !on)) deck.next(); else if (k === 'ArrowLeft' || k === 'PageUp') deck.prev(); else if (k === 'Home') deck.slide(0); else if (k === 'End') deck.slide(slides.length - 1); else if (k === 'n') $('notes').click(); else return; e.preventDefault() });
let from; root.addEventListener('touchstart', e => { from = e.touches.length > 1 || e.target.closest('input,a,button') ? null : e.changedTouches[0] }, { passive: true }); root.addEventListener('touchend', e => { if (!from) return; const t = e.changedTouches[0], dx = t.clientX - from.clientX, dy = t.clientY - from.clientY; from = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) dx < 0 ? deck.next() : deck.prev() }, { passive: true });
deck.on('slidechanged', update); deck.initialize().then(update);
})();
