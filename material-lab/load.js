/* OpenMaterials: turns the six pictures under "What we’d like to look at" into small experiments (lab.js).
   The physics code is fetched only when the cards come near. Until then, and if it can't load, the still pictures stay. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),root=document.getElementById('matLab');
if(!root||!('IntersectionObserver'in window)||!('ResizeObserver'in window))return;
const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'lab.js').then(m=>m.start(root)).catch(()=>{})},{rootMargin:'600px'});io.observe(root);
})();
