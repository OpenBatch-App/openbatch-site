/* /calendar/past/: events that have ended. Every one is in the page as plain HTML and can be read without this script, which
   shows one month at a time, newest first. A search or filter looks across every month. */
(()=>{
const $=id=>document.getElementById(id),rows=$('opRows');if(!rows)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),STEP=10,NAMES={WA:'Washington',OR:'Oregon',ID:'Idaho',BC:'British Columbia'};
const fold=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bgrade 1\b/g,'grade i').replace(/\blevel i\b/g,'level 1');
const events=[...rows.querySelectorAll('.oc-e')].map(li=>({li,month:li.closest('.oc-m').dataset.month,id:li.id,kind:li.dataset.kind,states:li.dataset.states.split(' '),online:'online'in li.dataset,text:fold(li.querySelector('.oc-t').textContent+' '+li.dataset.states.split(' ').map(s=>NAMES[s]||'').join(' '))}));
const months=[...rows.querySelectorAll('.oc-m')].map(m=>({m,id:m.dataset.month,head:m.querySelector('h3'),name:m.querySelector('h3').textContent,n:events.filter(e=>e.month===m.dataset.month).length}));
if(!months.length)return;
const word=n=>n===1?'1 event':n+' events',years=new Set(months.map(x=>x.id.slice(0,4))).size;
let month=months[0].id,limit=STEP;
const cut=()=>!!($('opQ').value.trim()||$('opPlace').value||$('opKind').value||$('opHide').checked);
const fits=e=>{const p=$('opPlace').value,words=fold($('opQ').value).split(/[^a-z0-9]+/).filter(Boolean);
 return(!p||(p==='online'?e.online:e.states.some(s=>p.split(' ').includes(s))))&&(!$('opKind').value||e.kind===$('opKind').value)&&(!$('opHide').checked||e.kind!=='certification')&&words.every(w=>w.length<2?new RegExp('\\b'+w+'\\b').test(e.text):e.text.includes(w))};
let shown=events;
function draw(){const all=cut();shown=events.filter(fits);const on=new Set(all?shown.slice(0,limit):shown.filter(e=>e.month===month)),i=months.findIndex(x=>x.id===month),older=months[i+1];
 events.forEach(e=>{e.li.hidden=!on.has(e)});months.forEach(x=>{x.m.hidden=!x.m.querySelector('.oc-e:not([hidden])')});
 $('opCount').textContent=all?`${shown.length} of ${events.length} past events, across every month`:`${word(months[i].n)} in ${months[i].name}, ${events.length} in all`;
 $('opClear').hidden=!all;$('opMonths').hidden=all;$('opNone').hidden=!!shown.length;
 $('opMonths').querySelectorAll('.chip').forEach(b=>{const at=b.dataset.m===month,r=$('opMonths');b.setAttribute('aria-pressed',String(at));if(at&&r.scrollWidth>r.clientWidth)r.scrollLeft=b.offsetLeft-r.offsetLeft-20});
 $('opMore').hidden=!(all?shown.length>limit:older);$('opMoreB').textContent=all?`Show ${Math.min(STEP,shown.length-limit)} more`:older?`Earlier: ${older.name} (${older.n})`:''}
$('opMonths').append(...months.map(x=>{const b=document.createElement('button'),s=document.createElement('span'),[w,y]=x.name.split(' ');b.type='button';b.className='chip';b.dataset.m=x.id;b.append(w.slice(0,3)+(years>1?' '+y:'')+' ',s);s.textContent=x.n;b.setAttribute('aria-label',x.name+', '+word(x.n));b.addEventListener('click',()=>{month=x.id;draw()});return b}));
$('opMoreB').addEventListener('click',()=>{if(cut()){const at=limit;limit+=STEP;draw();const e=shown[at];if(e){e.li.tabIndex=-1;e.li.focus({preventScroll:true})}return}
 const x=months[months.findIndex(x=>x.id===month)+1];month=x.id;draw();x.head.focus({preventScroll:true});$('opMonths').scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'})});
/* on a phone each event folds down to its title, date and place */
events.forEach(e=>{const b=document.createElement('button'),t=document.createElement('span');b.type='button';b.className='oc-det';t.className='vh';t.textContent=' about '+e.li.querySelector('h4').textContent;b.append('Details',t);const set=on=>{e.li.classList.toggle('fold',!on);b.setAttribute('aria-expanded',String(on));b.firstChild.data=on?'Less':'Details'};e.unfold=()=>set(true);set(false);b.addEventListener('click',()=>set(e.li.classList.contains('fold')));e.li.querySelector('.oc-a').append(b)});
const fresh=()=>{limit=STEP;draw()},reset=()=>{$('opQ').value=$('opPlace').value=$('opKind').value='';$('opHide').checked=false;fresh()};
$('opQ').addEventListener('input',fresh);['opPlace','opKind','opHide'].forEach(i=>$(i).addEventListener('change',fresh));
['opClear','opReset'].forEach(i=>$(i).addEventListener('click',()=>{reset();$('opQ').focus()}));
/* a link to one event shows it, whatever the filters were */
const fromUrl=()=>{const e=events.find(e=>'#'+e.id===location.hash);if(!e)return;month=e.month;reset();e.unfold();events.forEach(x=>x.li.classList.toggle('on',x===e));e.li.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});e.li.querySelector('a').focus({preventScroll:true})};
addEventListener('hashchange',fromUrl);$('opTools').hidden=false;draw();fromUrl();
})();
