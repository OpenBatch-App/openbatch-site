/* OpenMerch: shows each piece of clothing on one of two computer-made models. One Male or Female choice switches every
   piece and is remembered in this browser. The T-shirt in The Trial Batch turns when dragged: 18 still pictures shown by
   @cloudimage/360-view 4.10.0 (MIT), fetched only when that shirt comes near the screen.
   A card's data-worn lists its views as "Label:picture"; data-flat holds the product-only picture and its large size. */
(()=>{
const shop=document.querySelector('.mc-shop');if(!shop)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),KEY='openmerch-model',NAME={m:'the male model',w:'the female model'};
let who='m';try{if(localStorage.getItem(KEY)==='w')who='w'}catch(_){}
const cards=[...shop.querySelectorAll('[data-worn]')].map(li=>{
 const img=li.querySelector('img'),[flat,size]=li.dataset.flat.split(' '),views=li.dataset.worn.split(' ').map(v=>v.split(':')),c={img,box:img.parentNode,flat,size,views,alt:img.alt,now:0};
 const row=document.createElement('div');row.className='mc-views';row.setAttribute('role','group');row.setAttribute('aria-label','Pictures of '+li.querySelector('h3').textContent);
 c.btns=[...views.map(v=>v[0]),'Product'].map((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{c.now=i;draw(c)};row.append(b);return b});
 c.box.after(row);return c});
function draw(c){
 const v=c.views[c.now],im=c.img;
 im.src=v?`/img/merch/models/${who}-${v[1]}.webp`:`/img/merch/${c.flat}.webp`;
 im.dataset.zoom=v?'1664x2080':c.size;
 im.alt=v?(c.now?v[0]+' view of the same piece':c.alt)+', on '+NAME[who]:c.alt;
 c.box.classList.toggle('mc-on',!!v);
 c.btns.forEach((b,i)=>b.setAttribute('aria-pressed',i===c.now));
}
/* the turning shirt */
const box=document.getElementById('mcTurn'),tools=shop.querySelector('.mc-spin'),N={m:18,w:12};let lib,near=false,shown='';
const view=()=>window.CI360.getViews()[0];
const load=()=>lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src=here+'vendor/360-view.min.js';s.onload=ok;s.onerror=()=>{lib=null;no()};document.head.append(s)}));
async function turn(){
 const still=box.querySelector(':scope>img');
 if(still){still.src=`/img/merch/models/${who}-lab-front.webp`;still.alt='Graphite T-shirt reading The lab said yes., on '+NAME[who]}
 if(!near||shown===who)return;
 try{await load()}catch(_){return}
 if(shown===who)return;
 if(shown)window.CI360.destroyAll();
 shown=who;
 const el=document.createElement('div');el.id='mcTurnView';el.tabIndex=0;el.setAttribute('role','group');el.setAttribute('aria-describedby','mcTurnHelp');
 el.setAttribute('aria-label',`T-shirt on ${NAME[who]}, turning all the way around. The front reads The lab said yes. The back reads The finisher has questions.`);
 box.replaceChildren(el);
 window.CI360.init(el,{folder:`/img/merch/models/spin/`,filenameX:`${who}-{index}.webp`,amountX:N[who],keys:true,keysReverse:true,dragSpeed:32,zoomMax:3,hints:['drag'],initialIconShown:false,bottomCircle:false,aspectRatio:'4/5',lazyload:false,theme:'light'});
 const inner=el.querySelector('.cloudimage-360-inner-box');if(inner){inner.removeAttribute('role');inner.removeAttribute('aria-label')}/* the outer element carries the description; this one holds buttons */
 tools.hidden=false;
}
tools.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{const v=view();if(v)b.dataset.turn<0?v.moveLeft(false,1):v.moveRight(false,1)});
const go=()=>{near=true;turn()};
if('IntersectionObserver'in window){const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();go()}},{rootMargin:'300px'});o.observe(box)}else go();
/* the choice */
const bar=shop.querySelector('.mc-who'),picks=[...bar.querySelectorAll('button')];
function pick(g,save){who=g;if(save)try{localStorage.setItem(KEY,g)}catch(_){}
 picks.forEach(b=>b.setAttribute('aria-pressed',b.dataset.who===g));cards.forEach(draw);turn()}
picks.forEach(b=>b.onclick=()=>pick(b.dataset.who,true));
bar.hidden=false;pick(who);
})();
