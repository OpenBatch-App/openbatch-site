/* Technology, "Products come after the proof": swaps the three still pictures for the 3D scenes in products.js.
   The 3D library is fetched only when the cards come near. The stills stay when motion is reduced, WebGL is missing or loading fails. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),wrap=document.getElementById('pcards'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!wrap||!window.__obPlayer||!('IntersectionObserver'in window)||!('ResizeObserver'in window)||reduce.matches)return;
const BTN='<button class="pausebtn" type="button" hidden aria-label="Play animation"><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button>';
new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'products.js').then(p=>p.start([...wrap.querySelectorAll('.pcard[data-format]')],window.__obPlayer,BTN)).catch(()=>{})},{rootMargin:'900px'}).observe(wrap);
})();
