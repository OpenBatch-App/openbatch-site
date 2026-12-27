// "What are you looking for?" on the home page. Using the box opens a panel of every topic, in groups; typing narrows it
// to the best few, and Search or Enter opens the first. The links and the words they answer to (data-k) are in
// src/pages/home.html; a group with class "typed" is already on the page, so it shows only in results. Arrow keys come from combobox-nav (vendor/). Nothing typed here is sent anywhere.
(()=>{
const box=document.querySelector('.obf-find');if(!box)return;
const here=document.currentScript.src.replace(/[^/]*$/,'');
const form=box.querySelector('form'),inp=box.querySelector('input'),panel=box.querySelector('.obf-panel'),note=box.querySelector('[role=status]');
const SKIP=/^(the|and|for|of|is|in|to|do|does|how|what|why|my|with|concrete|it|on|can|we|are)$/;
const words=s=>s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>1&&!SKIP.test(w));
const groups=[...panel.querySelectorAll('[role=group]')];
const items=[...panel.querySelectorAll('a')].map(a=>({a,home:a.parentNode,name:words(a.textContent),k:words(a.dataset.k),group:a.parentNode.querySelector('b').textContent}));
for(const i of items){const s=document.createElement('small');s.textContent=i.group;s.hidden=true;i.a.append(s);i.tag=s}
const top=document.createElement('div');top.hidden=true;top.setAttribute('role','presentation');panel.prepend(top);
const none=document.createElement('p');none.className='obf-none';none.hidden=true;none.textContent='We don’t have a page on that yet. These are the topics we cover.';panel.prepend(none);
const hit=(w,k)=>k.includes(w)?3:w.length>2&&k.some(x=>x.startsWith(w)||(x.length>3&&w.startsWith(x)))?2:0;
// A word in the link's own name counts for a little more than one in its list.
const score=(q,i)=>q.reduce((s,w)=>s+Math.max(hit(w,i.name)*1.5,hit(w,i.k)),0);
const match=t=>{const q=words(t);return items.map(i=>[score(q,i),i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1])};

// Below the topics, matching pages from the Pagefind index of the whole site. Without it the topics still work.
const pages=document.createElement('div');pages.hidden=true;pages.setAttribute('role','group');pages.setAttribute('aria-label','Pages');panel.append(pages);
let pf=null,run=0;
const find=async()=>{const q=inp.value.trim(),id=++run;if(q.length<3){pages.hidden=true;return}
  try{pf=pf||await import(here+'../pagefind/pagefind.js');const r=await pf.debouncedSearch(q,{},180);if(!r||id!==run)return;
    const top5=await Promise.all(r.results.slice(0,5).map(x=>x.data()));if(id!==run)return;
    const h=document.createElement('b');h.textContent='Pages';pages.replaceChildren(h);
    const link=(url,text)=>{const a=document.createElement('a');a.setAttribute('role','option');a.tabIndex=-1;a.id='obf-p'+pages.children.length;a.href=url;a.textContent=text;pages.append(a)};
    for(const d of top5)link(d.url,(d.meta.title||d.url).replace(/ \| OpenBatch$/,''));
    if(r.results.length>5)link('/search/?q='+encodeURIComponent(q),`See all ${r.results.length} pages`);
    pages.hidden=!r.results.length;if(r.results.length){none.hidden=true;if(!match(q).length){groups.forEach(g=>{g.hidden=true});note.textContent=`${r.results.length} page${r.results.length>1?'s':''} found.`}}
  }catch(e){pages.hidden=true}};

let keys=null,open=false;
const show=()=>{if(open)return;open=true;panel.hidden=false;panel.scrollTop=0;inp.setAttribute('aria-expanded','true');keys&&keys.start()};
const hide=()=>{if(!open)return;open=false;panel.hidden=true;inp.setAttribute('aria-expanded','false');keys&&keys.stop()};
const draw=()=>{const m=match(inp.value),found=m.length>0,typed=inp.value.trim().length>2;
  for(const i of items){i.home.append(i.a);i.a.classList.toggle('best',i===m[0]);i.tag.hidden=!found}
  if(found)top.append(...m.map(i=>i.a));
  top.hidden=!found;groups.forEach(g=>{g.hidden=found||g.classList.contains('typed')});panel.classList.toggle('found',found);none.hidden=found||!typed;panel.scrollTop=0;
  note.textContent=found?`${m.length} suggestion${m.length>1?'s':''}. The first is ${m[0].a.firstChild.textContent}.`:typed?none.textContent:''};

inp.addEventListener('focus',()=>{show();
  if(!keys)import(here+'vendor/combobox-nav.js').then(({default:C})=>{if(keys)return;keys=new C(inp,panel,{tabInsertsSuggestions:false});if(open)keys.start()}).catch(()=>{})});
inp.addEventListener('click',show);
inp.addEventListener('input',()=>{draw();show();find()});
inp.addEventListener('keydown',e=>{if(e.key==='Escape')hide();else if(e.key==='ArrowDown'&&!open)show()});
panel.addEventListener('mousedown',e=>{if(e.button===0)e.preventDefault()}); // keeps the panel open while it is clicked
panel.addEventListener('click',e=>{if(e.target.closest('a'))hide()});
form.addEventListener('focusout',e=>{if(!form.contains(e.relatedTarget))hide()});
form.addEventListener('submit',e=>{e.preventDefault();const m=match(inp.value)[0];if(m)m.a.click();else if(inp.value.trim())location.href='/search/?q='+encodeURIComponent(inp.value.trim());else{inp.focus();show()}});
})();
