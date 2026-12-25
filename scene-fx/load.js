/* Loads fx.js (PixiJS) when one of the illustrated scenes comes near. Without WebGL, with reduced motion, or if loading fails, the scenes stay as drawn. */
(()=>{
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(reduce.matches||!('IntersectionObserver'in window)||!window.WebGL2RenderingContext)return;
const at={site:'#sceneSvg',home:'#homeScene svg',start:'#startScene .ws-view>svg',route:'#routeScene .hs-view>svg',capacity:'#capScene .dc-view>svg',tour:'#gTourSvg',cornerstone:'#csScene .cs-view>svg'};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
 if(!window.__obFxSlow)import(here+'fx.js').then(m=>m.start(e.target.dataset.fx,e.target)).catch(()=>{})}),{rootMargin:'300px'});
for(const k in at){const b=document.querySelector(at[k])?.parentElement;if(b){b.dataset.fx=k;io.observe(b)}}
})();
