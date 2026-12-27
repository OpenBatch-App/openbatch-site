// The search page. Pagefind (github.com/Pagefind/pagefind, MIT) indexes every page when the site is built, and the search
// itself runs in the visitor's browser: nothing typed here is sent anywhere. The topic capsules, and the page each one
// suggests first, are in src/_data/searchTopics.json.
(async()=>{
const inp=document.querySelector('#srQ'),list=document.querySelector('#srList'),note=document.querySelector('#srNote'),more=document.querySelector('#srMore');if(!inp)return;
const root=document.currentScript?.src||'/site-search/search.js';
const band=document.querySelector('.band.sr-page'),start=document.querySelector('#srStart'),groups=document.querySelector('.sr-groups'),order=[...groups.children],caps=[...groups.querySelectorAll('.sr-cap')];
let pf,run=0,hits=[],shown=0;
// A search that names a topic gets that topic's best page first, and its group moves to the top of the column.
const topic=q=>{const t=q.toLowerCase(),cap=caps.find(c=>c.textContent.toLowerCase()===t);
 band.classList.toggle('sr-on',!!q);caps.forEach(c=>c.removeAttribute('aria-current'));if(cap)cap.setAttribute('aria-current','true');
 const first=cap&&cap.closest('.sr-g');groups.append(...(first?[first,...order.filter(g=>g!==first)]:order));
 start.hidden=!cap;if(cap){start.href=cap.dataset.url;start.querySelector('b').textContent=cap.dataset.page}};
const add=async id=>{const next=await Promise.all(hits.slice(shown,shown+10).map(h=>h.data()));if(id!==run)return;shown+=next.length;
 for(const d of next){const li=document.createElement('li'),a=document.createElement('a'),p=document.createElement('p');a.href=d.url;a.textContent=(d.meta.title||d.url).replace(/ \| OpenBatch$/,'');p.innerHTML=d.excerpt;li.append(a);
  if(d.meta.kind){const k=document.createElement('span');k.className='sr-k';k.textContent=d.meta.kind;li.append(k)}li.append(p);list.append(li)}
 more.hidden=shown>=hits.length};
const search=async()=>{const q=inp.value.trim(),id=++run;history.replaceState(null,'',q?'?q='+encodeURIComponent(q):location.pathname);topic(q);note.hidden=!q;
 if(!q){list.textContent='';more.hidden=true;note.textContent='';return}
 try{pf=pf||await import(new URL('../pagefind/pagefind.js',root))}catch(e){note.textContent='Search isn’t available right now. Try the menu above.';return}
 const r=await pf.debouncedSearch(q,{},200);if(!r||id!==run)return;
 hits=r.results;shown=0;list.textContent='';note.textContent=hits.length?`${hits.length} page${hits.length>1?'s':''} for “${q}”`:`Nothing found for “${q}”. Try another word or a topic.`;await add(id)};
more.addEventListener('click',()=>add(run));inp.addEventListener('input',search);document.querySelector('.sr-form').addEventListener('submit',e=>{e.preventDefault();search()});
// A capsule searches in place; Back returns to what was there before.
groups.addEventListener('click',e=>{const c=e.target.closest('.sr-cap');if(!c||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();
 history.pushState(null,'',c.href);inp.value=c.textContent;search();scrollTo({top:0});note.focus({preventScroll:true})});
addEventListener('popstate',()=>{inp.value=new URLSearchParams(location.search).get('q')||'';search()});
inp.value=new URLSearchParams(location.search).get('q')||'';if(inp.value)search();else inp.focus({preventScroll:true});
})();
