/* Home, "Four questions we ask on every project": plays one short film per question.
   Wide screens show the four questions beside one large picture; phones show each film under its question.
   Films play when reached, once, in order, until someone picks a question or presses pause. Every film can be replayed.
   With reduced motion the finished pictures (.webp) stay, and the questions still switch them.
   The films are rendered by tools/film-questions.py. Illustrations only: keep the four apart, with no combined score. */
(()=>{
const root=document.getElementById('q4Home');if(!root)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:1001px)');
/* captions: [seconds into the film, words]; the last one is also the caption of the still */
const FILMS={place:[[0,'Concrete goes into the form'],[2.4,'The screed takes off the extra'],[4.7,'Then the surface is finished'],[6.1]],
 load:[[0,'Weight goes on, step by step'],[2.5,'The slab holds'],[3.2]],
 cost:[[0,'Everything it takes to install the concrete'],[3.9]],
 count:[[0,'Start with the binder'],[1.6,'Then count the whole concrete mix'],[3.3,'Then the installed pavement'],[5.3]]};
const ICON={run:'M2 1h3.5v12H2zM8.5 1H12v12H8.5z',held:'M3 1.5v11l9.5-5.5z',done:'M7 1.2V-1l4.2 3.4L7 5.8V3.4A3.9 3.9 0 1 0 10.9 7.3h2.2A6.1 6.1 0 1 1 7 1.2z'},WORD={run:'Pause',held:'Play',done:'Replay'};
let auto=true,seen=false,now=0,timer=0;
const items=[...root.querySelectorAll('.fq-i')].map((li,n)=>{const pic=li.querySelector('.fq-pic'),line=li.querySelector('figcaption span'),btn=li.querySelector('.fq-play'),q=li.querySelector('.fq-q'),key=[...li.querySelectorAll('.fq-key span')],name=li.dataset.film,caps=FILMS[name],last=line.textContent,o={li,n,mode:'wait'};
 let film=null,what=null,missing=false;
 const say=t=>{if(line.textContent!==t)line.textContent=t},mark=()=>{if(o.mode==='wait')return;btn.hidden=false;btn.setAttribute('aria-label',`${WORD[o.mode]} film: ${q.firstChild.textContent}`);btn.querySelector('path').setAttribute('d',ICON[o.mode])};
 const make=src=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=here+src+'.mp4';v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.disableRemotePlayback=true;[...pic.querySelectorAll('img,video')].pop().after(v);v.addEventListener('playing',()=>v.classList.add('on'));return v};
 const tell=t=>{say(caps.reduce((a,c)=>t>=c[0]?c[1]||last:a,''));key.forEach((k,i)=>k.classList.toggle('on',t>=[.1,1.6,3.3][i]))};
 const tick=()=>{if(o.mode!=='run'||missing)return;tell(film.currentTime);li.style.setProperty('--p',film.currentTime/(film.duration||9));requestAnimationFrame(tick)};
 const finish=()=>{o.mode='done';say(last);key.forEach(k=>k.classList.add('on'));li.style.setProperty('--p',1);mark();if(whatBtn)whatBtn.hidden=false;if(auto&&wide.matches&&n<items.length-1)timer=setTimeout(()=>{if(auto&&seen&&now===n){pick(n+1);items[n+1].play()}},1900)};
 const whatBtn=li.querySelector('.fq-what'),back=()=>{if(!missing)return;missing=false;what.pause();what.classList.remove('on');whatBtn.textContent='What if it misses?'};
 o.load=()=>{if(!film&&!reduce.matches){film=make(name);film.addEventListener('ended',finish);film.addEventListener('error',()=>{film.remove();btn.hidden=true;o.mode='off'})}};
 o.play=()=>{if(o.mode==='off'||reduce.matches)return;o.load();back();if(whatBtn)whatBtn.hidden=true;if(o.mode==='done'||o.mode==='wait'){film.currentTime=0;tell(0)}o.mode='run';mark();film.play().then(tick).catch(()=>{if(o.mode==='run'){o.mode='held';mark()}})};
 o.hold=()=>{if(o.mode==='run'){film.pause();o.mode='held';mark()}};
 btn.addEventListener('click',()=>{auto=false;clearTimeout(timer);o.mode==='run'?o.hold():o.play()});
 q.addEventListener('click',()=>{auto=false;clearTimeout(timer);pick(n);if(o.mode!=='run')o.play()});
 if(whatBtn)whatBtn.addEventListener('click',()=>{auto=false;clearTimeout(timer);if(missing){back();say(last);return}
  missing=true;what=what||make('miss');whatBtn.textContent='Put the slab back';say('The same weight goes on a slab that misses');what.currentTime=0;what.play().catch(()=>{});
  what.ontimeupdate=()=>{if(missing&&what.currentTime>1.3)say('It missed. A good result on the other three cannot make up for it')}});
 return o});
function pick(n){if(n!==now)items[now].hold();now=n;items.forEach((o,i)=>{o.li.classList.toggle('on',i===n);o.li.querySelector('.fq-q').setAttribute('aria-pressed',i===n)});items[n+1]?.load()}
if(!('IntersectionObserver'in window)||reduce.matches)return;
new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();items[0].load()}},{rootMargin:'700px'}).observe(root);
/* wide: the shared picture; narrow: each film by itself */
const watch=new IntersectionObserver(es=>es.forEach(e=>{const o=items.find(x=>x.li.contains(e.target)),near=e.intersectionRatio>=.55;
 if(wide.matches){if(o.n!==now)return;seen=near;if(near&&auto&&(o.mode==='wait'||o.auto)){o.auto=false;o.play()}else if(!near&&o.mode==='run'){o.hold();o.auto=true}}
 else if(near&&(o.mode==='wait'||o.auto)){o.auto=false;o.play()}else if(!e.isIntersecting&&o.mode==='run'){o.hold();o.auto=true}}),{threshold:[0,.55]});
items.forEach(o=>watch.observe(o.li.querySelector('.fq-pic')));
})();
