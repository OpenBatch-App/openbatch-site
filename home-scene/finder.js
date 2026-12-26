// "What are you looking for?" on the home page: narrows the topic links as someone types, and opens the best match.
// The links and the words they answer to (data-k) are in src/pages/home.html. Nothing typed here is sent anywhere.
(()=>{
const box=document.querySelector('.obf');if(!box)return;
const inp=box.querySelector('input'),ul=box.querySelector('ul'),note=box.querySelector('p');
const SKIP=/^(the|and|for|of|is|in|to|do|does|how|what|why|my|with|concrete|it|on|can|we|are)$/;
const words=s=>s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>1&&!SKIP.test(w));
const items=[...ul.children].map(li=>({li,a:li.querySelector('a'),k:words(li.textContent+' '+li.dataset.k)}));
const score=(q,k)=>q.reduce((s,w)=>s+(k.includes(w)?3:w.length>2&&k.some(x=>x.startsWith(w)||(x.length>3&&w.startsWith(x)))?2:0),0);
const match=t=>{const q=words(t);return items.map(i=>[score(q,i.k),i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1])};
inp.addEventListener('input',()=>{const m=match(inp.value);
  for(const i of items){i.li.hidden=m.length>0&&!m.includes(i);i.li.classList.toggle('top',i===m[0])}
  ul.append(...(m.length?m:items).map(i=>i.li));note.textContent=''});
box.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const m=match(inp.value)[0];
  if(m)m.a.click();
  else if(inp.value.trim())note.textContent='We don’t have a page on that yet. These are the topics we cover.';
  else{note.textContent='Type a topic, or pick one above.';inp.focus()}});
})();
