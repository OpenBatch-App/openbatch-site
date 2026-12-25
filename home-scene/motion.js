/* Home page motion and the strength chart line. Content is never hidden unless this script is running,
   the visitor allows motion, and the element is still below the screen. No libraries. */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const home=document.querySelector('[data-page=home]');

/* The home chart is a copy of the one on the Research page, so the figures live in one place. */
const slot=document.getElementById('homeChart'),src=document.querySelector('[data-page=research] .rchart');
if(slot&&src){const c=src.cloneNode(true);
 c.querySelector('svg').setAttribute('aria-labelledby','hchT hchD');c.querySelector('title').id='hchT';c.querySelector('desc').id='hchD';
 slot.replaceWith(c)}

/* The opening movement plays once, not every time someone comes back to the home page. */
addEventListener('hashchange',e=>{if(/^(#\/?)?$/.test(new URL(e.oldURL).hash))document.documentElement.classList.add('mv-seen')});

if(!('IntersectionObserver' in window)||!Element.prototype.animate)return;
const EASE='cubic-bezier(.2,.7,.2,1)',pending=new Map();
const below=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.top>innerHeight};
const arm=()=>{if(!reduce.matches)pending.forEach((o,el)=>{if(!o.armed&&below(el)){o.armed=true;el.classList.add('mv-wait')}})};
const finish=(el,o,play)=>{pending.delete(el);io.unobserve(el);el.classList.remove('mv-wait');if(play&&o.armed&&!reduce.matches)o.play(el)};
const io=new IntersectionObserver(es=>es.forEach(e=>{const o=pending.get(e.target);if(o&&e.isIntersecting)finish(e.target,o,true)}),{rootMargin:'0px 0px -8% 0px'});
const add=(el,play)=>{pending.set(el,{play,armed:false});io.observe(el)};

/* sections and cards: a short rise, with neighbours slightly apart */
const rise=delay=>el=>el.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:620,delay,easing:EASE,fill:'backwards'});
home.querySelectorAll('.head,.hs,.ws,.what>div:first-child,.steps3>li,.path,.fr-list>li,.proj,.projnext,.glance,.kpis,.reported>div,.qc,.rcard,.hcold>div,.split>div,.join .in>div,.spk-teaser .in>div').forEach(el=>{
 const same=[...el.parentElement.children].filter(x=>x.className===el.className);
 add(el,rise(Math.min(same.indexOf(el),4)*80))});

/* strength chart: only the line and its shading move; every value, asterisk and note is there from the start */
const draw=svg=>{
 const line=svg.querySelector('.cline'),area=svg.querySelector('.carea'),t={duration:1600,easing:'cubic-bezier(.45,.05,.3,1)',fill:'backwards'};
 line.setAttribute('pathLength','1');
 const a=line.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],t);a.onfinish=()=>line.removeAttribute('pathLength');
 if(area)area.animate([{opacity:0},{opacity:1}],{duration:700,delay:1200,fill:'backwards'})};
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){cio.unobserve(e.target);e.target.classList.remove('mv-chart');if(!reduce.matches)draw(e.target)}}),{threshold:.5});
const charts=root=>root.querySelectorAll('.rchart svg:not([data-mv]),.rqchart svg:not([data-mv])').forEach(s=>{if(!s.querySelector('.cline'))return;s.dataset.mv='1';if(!reduce.matches)s.classList.add('mv-chart');cio.observe(s)});
charts(document);
const rp=document.getElementById('rpView');if(rp)new MutationObserver(()=>charts(rp)).observe(rp,{childList:true});

arm();addEventListener('hashchange',()=>requestAnimationFrame(arm));
reduce.addEventListener('change',()=>{if(reduce.matches)pending.forEach((o,el)=>finish(el,o,false))});
})();
