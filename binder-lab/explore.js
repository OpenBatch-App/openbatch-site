/* OpenBinder (/research/binders/): the search and filters, "Follow an ingredient" and "Compare two binders".
   Cards, ingredients and sources are plain HTML and can be read without this script. The records behind the comparison are in #obdData,
   written by src/_data/binders.js. Search is MiniSearch and the cards move with AutoAnimate, both already in openterms/vendor/.
   The comparison has no scores on purpose: the studies behind the profiles used different mixes, ages and tests. */
(()=>{
const $=id=>document.getElementById(id),grid=$('obdGrid');if(!grid)return;
const lib='/openterms/vendor/',reduce=matchMedia('(prefers-reduced-motion: reduce)'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const data=JSON.parse($('obdData').textContent),by=Object.fromEntries(data.map(b=>[b.id,b]));

/* ---------- search and filters ---------- */
const cards=[...grid.children],q=$('obdQ'),stage=$('obdStage'),chips=[...document.querySelectorAll('.obd-chips button')],none=$('obdNone'),count=$('obdCount');
const cut=s=>s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),docs=cards.map(c=>({id:c.dataset.id,name:c.querySelector('h3').textContent+' '+c.querySelector('.obd-aka').textContent+' '+c.dataset.w,text:c.textContent+' '+by[c.dataset.id].makes.map(m=>m[1]).join(' ')+' '+by[c.dataset.id].standard}));
let index=null,role='';
const find=s=>{if(!cut(s).length)return null;if(index){const o={combineWith:'AND',prefix:true};let r=index.search(s,o);if(!r.length)r=index.search(s,{...o,fuzzy:w=>w.length<4?false:w.length<7?1:2});return r.map(x=>x.id)}
 return docs.filter(d=>{const k=cut(d.name+' '+d.text);return cut(s).every(w=>k.some(x=>x.startsWith(w)))}).map(d=>d.id)};
function filter(){const hit=find(q.value);let n=0;
 /* best match first while someone searches, the usual order otherwise */
 const order=hit?[...cards].sort((a,b)=>(hit.indexOf(a.dataset.id)+1||99)-(hit.indexOf(b.dataset.id)+1||99)):cards;if(order.some((c,i)=>grid.children[i]!==c))grid.append(...order);
 for(const c of cards){const on=(!hit||hit.includes(c.dataset.id))&&(!role||c.dataset.role===role)&&(!stage.value||c.dataset.stage===stage.value);c.hidden=!on;n+=on}
 none.hidden=n>0;count.textContent=n===cards.length?'':n===1?'1 binder':n?n+' binders':''}
$('obdBar').hidden=false;$('obdBar').addEventListener('submit',e=>e.preventDefault());q.addEventListener('input',filter);stage.addEventListener('change',filter);
chips.forEach(b=>b.addEventListener('click',()=>{role=b.dataset.role;chips.forEach(x=>x.setAttribute('aria-pressed',x===b));filter()}));
$('obdClear').addEventListener('click',()=>{q.value='';stage.value='';chips[0].click();q.focus()});
import(lib+'minisearch.min.js').then(({default:M})=>{const x=new M({fields:['name','text'],tokenize:cut,searchOptions:{boost:{name:5}}});x.addAll(docs);index=x;if(q.value)filter()}).catch(()=>{});
if(!reduce.matches)import(lib+'auto-animate.min.js').then(({default:auto})=>auto(grid,{duration:240})).catch(()=>{});

/* ---------- follow an ingredient ---------- */
const map=$('obdMap'),svg=map.querySelector('svg'),left=map.querySelector('.obd-in'),ins=[...left.children],outs=[...map.querySelectorAll('.obd-out li')];let ing='slag',lines=[];
map.classList.add('js');left.classList.add('js');
ins.forEach(li=>{const b=document.createElement('button');b.type='button';b.append(...li.childNodes);li.append(b);li.classList.add('js');b.addEventListener('click',()=>{ing=li.dataset.ing;mark()})});
function mark(){for(const li of ins)li.firstElementChild.setAttribute('aria-pressed',li.dataset.ing===ing);const to=ins.find(l=>l.dataset.ing===ing).dataset.to.split(' ');for(const o of outs)o.classList.toggle('on',to.includes(o.dataset.id));
 svg.querySelectorAll('.in').forEach(e=>e.remove());for(const[p,i]of lines){const on=i.dataset.ing===ing;p.classList.toggle('on',on);if(on){const c=p.cloneNode();c.setAttribute('class','in');c.setAttribute('style','--c:'+i.style.getPropertyValue('--c'));svg.append(p,c)}}}
function wire(){const m=map.getBoundingClientRect();svg.textContent='';lines=[];if(getComputedStyle(svg).display!=='none')for(const i of ins)for(const id of i.dataset.to.split(' ')){const a=i.getBoundingClientRect(),b=outs.find(o=>o.dataset.id===id).getBoundingClientRect(),x=a.right-m.left+3,y=a.top+a.height/2-m.top,X=b.left-m.left-3,Y=b.top+b.height/2-m.top,h=(X-x)/2;
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${x} ${y}C${x+h} ${y} ${X-h} ${Y} ${X} ${Y}`);svg.append(p);lines.push([p,i])}mark()}
wire();new ResizeObserver(wire).observe(map);
new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();mark()}},{threshold:.3}).observe(map);

/* ---------- compare two ---------- */
const A=$('cmpA'),B=$('cmpB'),out=$('cmpOut'),ask=new URLSearchParams(location.search).get('with');$('obdCmp').hidden=false;
if(by[ask]){if(ask==='portland-limestone')A.value=ask,B.value='lc3';else B.value=ask}
const row=(h,f)=>`<tr><th scope="row">${h}</th><td>${f(by[A.value])}</td><td>${f(by[B.value])}</td></tr>`;
function compare(){const a=by[A.value],b=by[B.value];for(const[s,o]of[[A,B],[B,A]])for(const x of s.options)x.disabled=x.value===o.value;
 const both=a.makes.filter(m=>b.makes.some(n=>n[0]===m[0])),names=both.map((m,i)=>i?m[1].toLowerCase():m[1]),chip=x=>`<ul class="obd-ing">${x.makes.map(m=>`<li${both.some(n=>n[0]===m[0])?' class="both"':''}><i style="background:${m[2]}"></i>${esc(m[1])}</li>`).join('')}</ul>${x.note?`<p class="sm mut">${esc(x.note)}.</p>`:''}`;
 out.innerHTML=`<p class="obd-same">${both.length?`<b>In both:</b> ${esc(names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0])}. That doesn’t mean they perform alike.`:'<b>Nothing in common</b> in what we list as ingredients.'}</p>
 <table class="obd-table"><colgroup><col><col><col></colgroup><thead><tr><td></td>${[a,b].map(x=>`<th scope="col"><a href="${x.url}">${esc(x.name)}</a></th>`).join('')}</tr></thead><tbody>
 ${row('What kind it is',x=>esc(x.role))}${row('What goes in',chip)}${row('How it hardens',x=>esc(x.hard)+'.')}${row('How far along',x=>`<b>${esc(x.stage)}</b><br>${esc(x.proof)}`)}${row('Standard',x=>esc(x.standard))}${row('What to find out on site',x=>`<ul>${x.site.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`)}</tbody></table>`}
A.addEventListener('change',compare);B.addEventListener('change',compare);
$('cmpSwap').addEventListener('click',e=>{for(const s of[A,B])for(const x of s.options)x.disabled=false;[A.value,B.value]=[B.value,A.value];e.currentTarget.classList.toggle('go');compare()});
compare();
})();
