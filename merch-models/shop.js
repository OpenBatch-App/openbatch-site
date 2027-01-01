/* OpenMerch shop page: one Male or Female choice for every piece (remembered in this browser), a row of item types,
   a details window for each item, and a T-shirt that turns.
   Uses PhotoSwipe 5.4.4 (MIT, merch-zoom/vendor/) to magnify and @cloudimage/360-view 4.10.0 (MIT, vendor/) to turn;
   both are fetched only when needed. Without this script every item is on the page and each picture links to its large version.
   A card's data-worn lists its model views as "Label:picture"; data-size is the size of its large product picture. */
(()=>{
const shop=document.querySelector('.ms-shop');if(!shop)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),KEY='openmerch-model',NAME={m:'the male model',w:'the female model'},M='/img/merch/models/',reduce=matchMedia('(prefers-reduced-motion: reduce)');
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],big=s=>s.replace(/([^/]+)$/,'large/$1');
let who='m';try{if(localStorage.getItem(KEY)==='w')who='w'}catch(_){}
const items=qa('.ms-card').map(li=>{const img=q('img',li),flat={label:'Product',src:`/img/merch/${li.dataset.key}.webp`,size:li.dataset.size,alt:img.alt};
 return{li,img,link:q('a',li),name:q('.ms-name',li).textContent,kind:q('p',li).textContent,say:li.dataset.say,alt:img.alt,full:!!q('.full',li),
  views:()=>[...(li.dataset.worn||'').split(' ').filter(Boolean).map((v,i)=>{const[label,f]=v.split(':');return{label,src:`${M}${who}-${f}.webp`,size:'1664x2080',worn:true,alt:(i?label+' of the same piece':img.dataset.alt)+', on '+NAME[who]}}),flat]}});
items.forEach(t=>{t.img.dataset.alt=t.alt});
/* the turning shirt has no card, so its details are listed here */
const tee={li:{id:'m-lab'},link:q('#mcTurnMore'),name:'The lab said yes. The finisher has questions.',kind:'T-shirt, graphite',say:'Printed front and back.',views:()=>[...[['Front','lab-front','The lab said yes.'],['Back','lab-back','The finisher has questions.']].map(([label,f,t])=>({label,src:`${M}${who}-${f}.webp`,size:'1664x2080',worn:true,alt:`${label} of a graphite T-shirt reading ${t}, on ${NAME[who]}`})),{label:'Product',src:'/img/merch/labfront.webp',size:'2400x2275',alt:'Front of a graphite T-shirt reading The lab said yes.'}]};
/* details window */
const box=document.createElement('dialog');box.className='ms-item';box.setAttribute('aria-labelledby','msName');
box.innerHTML=`<div class="ms-item-in"><div class="ms-item-pic"><div class="ms-view"><img alt=""><button type="button" class="ms-zoom" aria-label="Magnify"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5M8.5 6v5M6 8.5h5"/></svg></button></div><div class="ms-thumbs" role="group" aria-label="Pictures"></div></div>
<div class="ms-item-txt"><h2 id="msName" tabindex="-1"></h2><p class="ms-kind"></p><p class="ms-say"></p><div class="ms-who" role="group" aria-label="See it on"><span>See it on</span><button type="button" data-who="m">Male</button><button type="button" data-who="w">Female</button></div><div class="ms-status"><b>Coming soon</b><p>This isn’t on sale yet. The price and sizes will be listed here first.</p></div><div class="ms-next"><button type="button" data-step="-1">Previous</button><button type="button" data-step="1">Next</button></div></div>
<button type="button" class="ms-close" aria-label="Close"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></div>`;
document.body.append(box);
let cur=null,at=0;
function paint(){const V=cur.views(),v=V[at]||V[0],im=q('.ms-view img',box);
 im.src=v.src;im.alt=v.alt;im.className=v.worn?'':'flat';q('#msName',box).textContent=cur.name;q('.ms-kind',box).textContent=cur.kind;q('.ms-say',box).textContent=cur.say;q('.ms-zoom',box).setAttribute('aria-label','Magnify '+cur.name);
 q('.ms-thumbs',box).hidden=V.length<2;q('.ms-item-txt .ms-who',box).hidden=V.length<2;
 const th=q('.ms-thumbs',box);if(th.childElementCount!==V.length||th.dataset.k!==cur.li.id){th.dataset.k=cur.li.id;th.replaceChildren(...V.map((x,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<img alt=""><span></span>';b.onclick=()=>{at=i;paint()};return b}))}
 [...th.children].forEach((b,i)=>{q('img',b).src=V[i].src;q('img',b).className=V[i].worn?'':'flat';q('span',b).textContent=V[i].label;b.setAttribute('aria-pressed',i===at)})}
function open(t){cur=t;at=0;paint();if(!box.open){box.showModal();document.documentElement.classList.add('ms-open')}q('#msName',box).focus({preventScroll:true});box.scrollTop=0}
tee.link.onclick=()=>open(tee);
const shown=()=>items.filter(t=>!t.li.closest('.ms-group').hidden);
qa('[data-step]',box).forEach(b=>b.onclick=()=>{const L=shown(),i=L.indexOf(cur);open(L[i<0?(+b.dataset.step>0?0:L.length-1):(i+ +b.dataset.step+L.length)%L.length]);b.focus()});
q('.ms-close',box).onclick=()=>box.close();
box.addEventListener('click',e=>{if(e.target===box)box.close()});
box.addEventListener('close',()=>{document.documentElement.classList.remove('ms-open');cur&&cur.link.focus({preventScroll:true})});
items.forEach(t=>t.link.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();open(t)}));
/* magnify */
let ps,busy=false;
const lens=()=>ps||(ps=Promise.all([import(here+'../merch-zoom/vendor/photoswipe.esm.min.js'),new Promise((ok,no)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=here+'../merch-zoom/vendor/photoswipe.css';l.onload=ok;l.onerror=no;document.head.prepend(l)})]).then(r=>r[0].default).catch(e=>{ps=null;throw e}));
q('.ms-zoom',box).addEventListener('pointerenter',()=>lens().catch(()=>{}),{once:true});
q('.ms-zoom',box).onclick=async()=>{if(busy)return;busy=true;const V=cur.views();let P;try{P=await lens()}catch(_){busy=false;location.href=big(V[at].src);return}
 const p=new P({dataSource:V.map(v=>{const[width,height]=v.size.split('x').map(Number);return{src:big(v.src),msrc:v.src,width,height,alt:v.alt}}),index:at,appendToEl:box,bgOpacity:1,mainClass:'mz',wheelToZoom:true,loop:false,imageClickAction:'zoom',tapAction:'zoom',doubleTapAction:false,bgClickAction:'close',
  initialZoomLevel:'fit',secondaryZoomLevel:z=>Math.min(1,z.fit*2.5),maxZoomLevel:z=>Math.max(1,z.fit*1.5),paddingFn:()=>({top:60,bottom:24,left:8,right:8}),showHideAnimationType:reduce.matches?'none':'fade',closeTitle:'Close',zoomTitle:'Zoom in or out',arrowPrevTitle:'Previous picture',arrowNextTitle:'Next picture',errorMsg:'This picture could not be loaded.'});
 const esc=e=>{e.preventDefault();p.close()};box.addEventListener('cancel',esc);
 p.on('destroy',()=>{busy=false;box.removeEventListener('cancel',esc);at=p.currIndex;paint();q('.ms-zoom',box).focus({preventScroll:true})});p.init()};
/* the turning shirt */
const spin=q('#mcTurn'),tools=q('.mc-spin'),N={m:18,w:12};let lib,near=false,on='';
const load=()=>lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src=here+'vendor/360-view.min.js';s.onload=ok;s.onerror=()=>{lib=null;no()};document.head.append(s)}));
async function turn(){
 const still=q(':scope>img',spin);if(still){still.src=`${M}${who}-lab-front.webp`;still.alt='Graphite T-shirt reading The lab said yes., on '+NAME[who]}
 if(!near||on===who)return;try{await load()}catch(_){return}if(on===who)return;
 if(on)window.CI360.destroyAll();on=who;
 const el=document.createElement('div');el.id='mcTurnView';el.tabIndex=0;el.setAttribute('role','group');el.setAttribute('aria-describedby','mcTurnHelp');
 el.setAttribute('aria-label',`T-shirt on ${NAME[who]}, turning all the way around. The front reads The lab said yes. The back reads The finisher has questions.`);spin.replaceChildren(el);
 window.CI360.init(el,{folder:M+'spin/',filenameX:`${who}-{index}.webp`,amountX:N[who],keys:true,keysReverse:true,dragSpeed:32,zoomMax:3,hints:['drag'],initialIconShown:false,bottomCircle:false,aspectRatio:'4/5',lazyload:false,theme:'light'});
 const inner=el.querySelector('.cloudimage-360-inner-box');if(inner){inner.removeAttribute('role');inner.removeAttribute('aria-label')}/* the outer element carries the description; this one holds buttons */tools.hidden=false}
qa('[data-turn]').forEach(b=>b.onclick=()=>{const v=window.CI360.getViews()[0];if(v)b.dataset.turn<0?v.moveLeft(false,1):v.moveRight(false,1)});
const go=()=>{near=true;turn()};
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();go()}},{rootMargin:'300px'});o.observe(spin)}else go();
/* Male or Female */
const picks=qa('[data-who]');
function pick(g,save){who=g;if(save)try{localStorage.setItem(KEY,g)}catch(_){}
 picks.forEach(b=>b.setAttribute('aria-pressed',b.dataset.who===g));
 items.forEach(t=>{const v=t.views()[0];if(!v.worn)return;t.img.src=v.src;t.img.alt=v.alt;t.link.href=big(v.src)});turn();if(box.open)paint()}
picks.forEach(b=>b.addEventListener('click',()=>{pick(b.dataset.who,true);if(b.matches('.ms-model'))shop.scrollIntoView({behavior:reduce.matches?'auto':'smooth'})}));
pick(who);
/* item types */
const types=qa('.ms-types a'),groups=qa('.ms-group');
function show(id){const ok=groups.some(g=>g.id===id)?id:'';groups.forEach(g=>{g.hidden=!!ok&&g.id!==ok});types.forEach(a=>a.dataset.type===ok?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));return ok}
const top=()=>shop.scrollIntoView({behavior:'auto'});
types.forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();show(a.dataset.type);history.replaceState(null,'',a.dataset.type?'#'+a.dataset.type:location.pathname);if(shop.getBoundingClientRect().top<0)top();a.scrollIntoView({block:'nearest',inline:'nearest'})}));
q('.ms-intro a.btn').addEventListener('click',e=>{e.preventDefault();show('');shop.scrollIntoView({behavior:reduce.matches?'auto':'smooth'})});
const from=()=>{const id=location.hash.slice(1);if(show(id))top()};addEventListener('hashchange',from);if(location.hash)addEventListener('load',from,{once:true});
})();
