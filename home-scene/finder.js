// "What are you looking for?" on the home page: narrows the topic links as someone types, and opens the best match.
// The links and the words they answer to (data-k) are in src/pages/home.html. A link with class "more" shows only when it
// matches a search. Nothing typed here is sent anywhere.
(()=>{
const box=document.querySelector('.obf');if(!box)return;
const inp=box.querySelector('input'),[topics,actions]=box.querySelectorAll('ul'),label=box.querySelector('h3'),note=box.querySelector('[role=status]');
const SKIP=/^(the|and|for|of|is|in|to|do|does|how|what|why|my|with|concrete|it|on|can|we|are)$/;
const words=s=>s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>1&&!SKIP.test(w));
const items=[...box.querySelectorAll('li')].map(li=>({li,home:li.parentNode,more:li.classList.contains('more'),a:li.querySelector('a'),name:words(li.textContent),k:words(li.dataset.k)}));
const hit=(w,k)=>k.includes(w)?3:w.length>2&&k.some(x=>x.startsWith(w)||(x.length>3&&w.startsWith(x)))?2:0;
// A word in the link's own name counts for a little more than one in its list.
const score=(q,i)=>q.reduce((s,w)=>s+Math.max(hit(w,i.name)*1.5,hit(w,i.k)),0);
const match=t=>{const q=words(t);return items.map(i=>[score(q,i),i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1])};
inp.addEventListener('input',()=>{const m=match(inp.value),found=m.length>0;
  for(const i of items){i.li.hidden=found?!m.includes(i):i.more;i.li.classList.toggle('best',i===m[0]);if(!found)i.home.append(i.li)}
  if(found)topics.append(...m.map(i=>i.li));
  topics.classList.toggle('found',found);actions.hidden=label.hidden=found;note.textContent=''});
box.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const m=match(inp.value)[0];
  if(m)m.a.click();
  else if(inp.value.trim())note.textContent='We don’t have a page on that yet. These are the topics we cover.';
  else{note.textContent='Type a topic, or pick one above.';inp.focus()}});
// The example in the empty box changes a few times while it is on screen, then stops. It stops at once when someone uses the box.
const TRY=['cold weather','embodied carbon','mix design','freeze-thaw','working time','mobile batch plant'];
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
  let n=0,timer=0;const stop=()=>{clearInterval(timer);timer=0};
  const see=new IntersectionObserver(([e])=>{stop();if(e.isIntersecting)timer=setInterval(()=>{
    if(document.hidden)return;
    inp.placeholder=`Try “${TRY[++n%TRY.length]}”`;if(n>=TRY.length){stop();see.disconnect()}},3500)});
  see.observe(inp);inp.addEventListener('focus',()=>{stop();see.disconnect()},{once:true});
}
})();
