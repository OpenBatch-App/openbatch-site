/* OpenSCM pages: turns the material pictures into a moving magnifying glass over a heap of powder (lens.js).
   The 3D library is fetched only when a picture comes near. The drawn picture stays when WebGL is missing or loading fails. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),all=[...document.querySelectorAll('.sc-lens')];
if(!all.length||!('IntersectionObserver'in window)||!('ResizeObserver'in window))return;
const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'lens.js').then(m=>m.start(all)).catch(()=>{})},{rootMargin:'600px'});all.forEach(e=>io.observe(e));
/* the small drawings play when they come into view, and again when someone points at them */
const seen=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('seen');seen.unobserve(e.target)}},{threshold:.6});
for(const e of document.querySelectorAll('.sc-ani')){seen.observe(e);e.parentNode.addEventListener('pointerenter',()=>{e.classList.remove('seen');void e.getBoundingClientRect();e.classList.add('seen')})}
})();
