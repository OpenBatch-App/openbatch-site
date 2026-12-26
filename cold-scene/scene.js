/* Home, "Help test concrete in cold weather": a short film of two masons working in the cold (cold.mp4, still cold.webp),
   made by tools/film-cold.py. It plays, muted and looping, while it is on screen, until someone presses pause.
   With reduced motion the still stays and the film plays only when asked for. Illustration only: Phase II is planned. */
(()=>{
const root=document.getElementById('coldFilm');if(!root)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)');
/* seconds into the film; these are the cuts in SHOTS in tools/film-cold.py */
const STEPS=[[0,'Finishing in the cold'],[3.9,'Unrolling an insulated blanket'],[7.7,'Curing under protection']];
const pic=root.querySelector('.cw-pic'),line=root.querySelector('.cw-line'),btn=root.querySelector('.cw-play'),still=line.textContent;
let film=null,on=false,held=reduce.matches,near=false;
const mark=()=>{btn.setAttribute('aria-label',(on?'Pause':'Play')+' film: working in the cold');btn.querySelector('path').setAttribute('d',on?'M2 1h3.5v12H2zM8.5 1H12v12H8.5z':'M3 1.5v11l9.5-5.5z')};
const tell=()=>{const t=film.currentTime;line.textContent=STEPS.reduce((a,s)=>t>=s[0]?s[1]:a,'')};
const load=()=>{if(film)return;film=document.createElement('video');Object.assign(film,{muted:true,loop:true,playsInline:true,preload:'auto',disableRemotePlayback:true,tabIndex:-1,src:here+'cold.mp4'});film.setAttribute('aria-hidden','true');
 film.addEventListener('playing',()=>film.classList.add('on'));film.addEventListener('timeupdate',tell);
 film.addEventListener('error',()=>{film.remove();btn.hidden=true;line.textContent=still});pic.append(film)};
const play=()=>{load();on=true;mark();film.play().catch(()=>{on=false;mark()})},stop=()=>{on=false;film.pause();mark()};
btn.addEventListener('click',()=>{held=on;on?stop():play()});
btn.hidden=false;mark();
reduce.addEventListener('change',()=>{if(reduce.matches){held=true;if(on)stop()}});
if(!('IntersectionObserver'in window))return;
new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();if(!held)load()}},{rootMargin:'600px'}).observe(pic);
new IntersectionObserver(es=>{near=es[es.length-1].intersectionRatio>=.4;if(near&&!held&&!on)play();else if(!near&&on)stop()},{threshold:[0,.4]}).observe(pic);
})();
