/* Home, smart glasses: swaps the still picture for the 3D glasses in viewer.js.
   The 3D library is fetched only when the glasses come near. The still stays when WebGL is missing or loading fails. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),fig=document.getElementById('glasses3d');
if(!fig||!('IntersectionObserver'in window)||!('ResizeObserver'in window))return;
new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 import(here+'viewer.js').then(v=>v.start(fig)).catch(()=>{})},{rootMargin:'700px'}).observe(fig);
})();
