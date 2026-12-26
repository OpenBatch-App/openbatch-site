/* Technology, "What's demonstrated, planned and possible": puts a 3D scene on each of the three cards.
   stages.js and the 3D library load only when the cards come near. The finished pictures (.webp) stay when motion is reduced,
   WebGL is missing or loading fails. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),wrap=document.getElementById('stageCards'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!wrap||!window.__obPlayer||!('IntersectionObserver'in window)||!('ResizeObserver'in window)||reduce.matches)return;
const BTN='<button class="pausebtn" type="button" hidden aria-label="Play animation"><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button>';
new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'stages.js').then(m=>m.start([...wrap.querySelectorAll('.stg')],window.__obPlayer,BTN)).catch(()=>{})},{rootMargin:'900px'}).observe(wrap);
})();
