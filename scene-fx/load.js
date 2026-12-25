/* Loads fx.js (PixiJS) only when the jobsite scene is on screen. Without WebGL, with reduced motion, or if loading fails, the scene stays as drawn. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),svg=document.getElementById('sceneSvg'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!svg||reduce.matches||!('IntersectionObserver'in window)||!document.createElement('canvas').getContext('webgl2'))return;
const box=svg.parentElement;
new IntersectionObserver((es,io)=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
 window.__obFxReady=import(here+'fx.js').then(m=>m.start(box)).catch(()=>null)},{rootMargin:'200px'}).observe(box);
})();
