/* Loads the drawn scenes in this folder only when a visitor comes near one, so they add nothing to the first load of a page.
   Without JavaScript the pictures are hidden and every card stays open. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),all=[...document.querySelectorAll('[data-yard]')];
if(!all.length||!(window.__obKit||window.__obKitFirst)||!('IntersectionObserver'in window)||!('ResizeObserver'in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
 import(`${here}${e.target.dataset.yard}.js`).then(m=>m.start(e.target)).catch(()=>e.target.classList.add('yd-off'))}),{rootMargin:'900px'});
all.forEach(e=>io.observe(e));
})();
