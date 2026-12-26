/* Home, "Four questions we ask on every project": puts a short 3D scene on each of the four cards.
   questions.js and the 3D library load only when the cards come near. The finished pictures (.webp) stay when motion is reduced,
   WebGL is missing or loading fails. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),wrap=document.getElementById('q4Home'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!wrap||!window.__obPlayer||!('IntersectionObserver'in window)||!('ResizeObserver'in window)||!('DecompressionStream'in window)||reduce.matches)return;
const BTN='<button class="pausebtn" type="button" hidden aria-label="Play animation"><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button>';
new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'questions.js').then(m=>m.start([...wrap.querySelectorAll('.qc')],window.__obPlayer,BTN)).catch(()=>{})},{rootMargin:'900px'}).observe(wrap);
})();
