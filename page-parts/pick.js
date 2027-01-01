/* "Choose what you want to know": a row of links ([data-pick]) above a run of sections, which shows one choice at a time.
   data-show on a link names its sections. Links anywhere on the page, or from another page, still open the section they point to.
   Without this script the row is a plain list of links and every section is on the page; in print every section is there too. */
(()=>{
const groups=[...document.querySelectorAll('[data-pick]')].map(nav=>{
 const links=[...nav.querySelectorAll('a[data-show]')],sets=links.map(a=>a.dataset.show.split(' ').map(id=>document.getElementById(id)).filter(Boolean));
 const show=k=>{links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  sets.forEach((s,i)=>s.forEach(e=>e.classList.toggle('pk-off',i!==k)));dispatchEvent(new Event('resize'))};
 nav.classList.add('js');show(0);return{links,sets,show}});
if(!groups.length)return;
const open=hash=>{const e=hash.length>1&&document.getElementById(decodeURIComponent(hash.slice(1)));if(!e)return null;
 for(const g of groups){const k=g.sets.findIndex(s=>s.some(x=>x.contains(e)));if(k>=0){if(e.closest('.pk-off'))g.show(k);return e}}return null};
if(open(location.hash))addEventListener('load',()=>open(location.hash)?.scrollIntoView(),{once:true});
let mine=false;
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.origin!==location.origin||a.pathname!==location.pathname)return;
 const g=groups.find(g=>g.links.includes(a));if(!g){open(a.hash);return}
 /* a choice in the row changes what is below it and stays where it is */
 e.preventDefault();g.show(g.links.indexOf(a));if(a.hash!==location.hash){history.pushState(null,'',a.hash);mine=true;dispatchEvent(new HashChangeEvent('hashchange'));mine=false}});
addEventListener('hashchange',()=>{if(mine)return;if(location.hash)open(location.hash)?.scrollIntoView();else groups.forEach(g=>g.show(0))});
})();
