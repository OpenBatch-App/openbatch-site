/* /calendar/: OpenCalendar. The filters, the month view, the subscribe buttons and the form.
   Every event is in the page as plain HTML and can be read without this script, which shows one month at a time. A search or
   filter looks across every month and shows ten matches at a time. The month view is EventCalendar (vendor/),
   fetched only when someone opens it. Nothing typed in the search box is stored or sent. The form is delivered by OBform
   in src/js/form.js. */
(()=>{
const $=id=>document.getElementById(id),rows=$('ocRows'),form=$('ocForm');if(!rows||!form||!window.OBform||!OBform.general)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:700px)');
const now=new Date(),iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),today=iso(now);
/* the page may have been built days ago, so events that ended since then are taken out here */
rows.querySelectorAll('.oc-e').forEach(li=>{if(li.dataset.last<today)li.remove()});
const events=[...rows.querySelectorAll('.oc-e')].map(li=>({li,month:li.closest('.oc-m').dataset.month,id:li.id.slice(6),title:li.querySelector('h4').textContent,start:li.dataset.start,last:li.dataset.last,level:li.dataset.level,kind:li.dataset.kind,states:li.dataset.states.split(' '),topics:li.dataset.topics.split(' '),orgs:li.dataset.orgs.split(' '),online:'online'in li.dataset,text:fold(li.querySelector('.oc-t').textContent+' '+li.querySelector('.oc-w span').textContent.replace(/\bWA\b/,'Washington').replace(/\bOR\b/,'Oregon').replace(/\bID\b/,'Idaho').replace(/\bBC\b/,'British Columbia')+' '+li.querySelector('time').textContent+(li.dataset.kind==='certification'?' quality control QC testing training':''))}));
const byId=new Map(events.map(e=>[e.id,e]));
function fold(s){return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bgrade 1\b/g,'grade i').replace(/\blevel i\b/g,'level 1')}
{const box=$('ocSoon');const nw=document.querySelector('#ocPlace [value=northwest]').dataset.states.split(' ');box.replaceChildren(...events.filter(e=>e.kind!=='certification'&&e.states.some(s=>nw.includes(s))&&e.topics.some(t=>t!=='building')).slice(0,3).map(e=>{const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('b'),s=document.createElement('span'),c=document.createElement('span');a.href='#event-'+e.id;b.textContent=e.title;s.textContent=e.li.querySelector('time').textContent;c.textContent=e.li.querySelector('.oc-w span').textContent;a.append(b,s,c);li.append(a);return li}))}

/* ---------- filters ---------- */
let level='',view='list',shown=events;const chips=[...document.querySelectorAll('[data-f=level] .chip')];
const NW=document.querySelector('#ocPlace [value=northwest]').dataset.states.split(' ');
/* the organizations to choose from. Counts are taken from the events still in the page. One that has none stays only if we follow its page. */
const orgs=[...document.querySelectorAll('#ocOrgs input')].map(box=>({box,id:box.value,name:box.nextElementSibling.textContent,page:box.dataset.more,n:events.filter(e=>e.orgs.includes(box.value)).length}));
orgs.forEach(o=>{o.box.parentNode.lastElementChild.textContent=o.n||'None yet';o.box.parentNode.hidden=!o.n&&!o.page});
const picked=()=>orgs.filter(o=>o.box.checked);
/* a search is {reach, place, topic, type, org, q, hide}: what the controls hold, what the address carries and what someone can follow */
const read=()=>Object.fromEntries(Object.entries({reach:level,place:$('ocPlace').value,topic:$('ocTopic').value,type:$('ocKind').value,org:picked().map(o=>o.id).join(),q:$('ocQ').value.trim().slice(0,80),hide:$('ocHide').checked?'certification':''}).filter(x=>x[1]));
const fits=(s,e)=>(!s.reach||e.level===s.reach)&&(!s.place||(s.place==='online'?e.online:s.place==='northwest'?e.states.some(x=>NW.includes(x)):e.states.includes(s.place)))&&(!s.topic||e.topics.includes(s.topic))&&(!s.type||e.kind===s.type)&&(!s.org||s.org.split(',').some(o=>e.orgs.includes(o)))&&(!s.hide||e.kind!==s.hide)&&fold(s.q||'').split(/[^a-z0-9]+/).filter(Boolean).every(w=>w.length<2?new RegExp('\\b'+w+'\\b').test(e.text):e.text.includes(w));
const write=s=>{level=chips.some(b=>b.dataset.v===s.reach)?s.reach:'';chips.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===level)));for(const [i,k] of [['ocPlace','place'],['ocTopic','topic'],['ocKind','type'],['ocQ','q']]){$(i).value=s[k]||'';if($(i).selectedIndex<0)$(i).value=''}$('ocHide').checked=s.hide==='certification';const ids=(s.org||'').split(',');orgs.forEach(o=>{o.box.checked=ids.includes(o.id)})};

/* ---------- My OpenCalendar ---------- */
/* Everything about where saves are kept is in these two functions. Today that is this browser. When member accounts open,
   point them at the account and carry over what the browser holds. */
const KEY='oc-mine-v1';
const keep={load(){try{const m=JSON.parse(localStorage.getItem(KEY));return{saved:Array.isArray(m.saved)?m.saved.filter(x=>typeof x==='string'):[],follows:Array.isArray(m.follows)?m.follows.filter(x=>x&&typeof x==='object'):[]}}catch(e){return{saved:[],follows:[]}}},
 store(m){try{localStorage.setItem(KEY,JSON.stringify(m));return true}catch(e){return false}}};
let mine=keep.load(),onlyMine=false;const same=(a,b)=>JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort());
const isMine=e=>mine.saved.includes(e.id)||mine.follows.some(s=>fits(s,e));
const label=s=>{const n=(i,v)=>[...$(i).options].find(o=>o.value===v)?.text;return[s.q&&'“'+s.q+'”',chips.find(b=>s.reach&&b.dataset.v===s.reach)?.textContent,s.place&&n('ocPlace',s.place),s.topic&&n('ocTopic',s.topic),s.type&&n('ocKind',s.type),...(s.org?s.org.split(',').map(i=>orgs.find(o=>o.id===i)?.name||i):[]),s.hide&&'no certification dates'].filter(Boolean).join(', ')};
function change(){const ok=keep.store(mine);if(!ok)$('ocMineNote').textContent='This browser is blocking saves, so they’ll be gone when you close the page.';paint();draw()}
function paint(){const n=events.filter(isMine).length;$('ocMineN').textContent=n;
 document.querySelectorAll('[data-save]').forEach(b=>{const on=mine.saved.includes(b.dataset.save);b.setAttribute('aria-pressed',String(on));b.firstChild.data=on?'Saved':'Save'});
 $('ocMineT').textContent=n?`${n===1?'1 event':n+' events'} from your saves and the searches you follow.`:'Nothing here yet. Press Save on an event, or filter the list and choose Follow this search. New events that match a followed search join your calendar.';$('ocMineGet').hidden=!n;
 $('ocFollows').replaceChildren(...mine.follows.map(s=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent='Stop';b.setAttribute('aria-label','Stop following '+label(s));b.addEventListener('click',()=>{mine.follows=mine.follows.filter(x=>x!==s);change();$('ocMine').focus()});li.append('Following: '+label(s),b);return li}))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-save]');if(!b)return;const id=b.dataset.save;mine.saved=mine.saved.includes(id)?mine.saved.filter(x=>x!==id):[...mine.saved,id];change()});
$('ocFollow').addEventListener('click',()=>{const s=read();if(!mine.follows.some(x=>same(x,s)))mine.follows.push(s);change();$('ocCount').textContent+='. Added to My OpenCalendar.'});
const fresh=()=>{limit=STEP;draw()};
const tab=on=>{onlyMine=on;limit=STEP;$('ocAll').setAttribute('aria-pressed',String(!on));$('ocMine').setAttribute('aria-pressed',String(on));$('ocMinePanel').hidden=!on;draw()};
$('ocAll').addEventListener('click',()=>tab(false));$('ocMine').addEventListener('click',()=>{reset();tab(true)});
/* my events are cut out of the feed that holds every event, so the file is the same as subscribing */
$('ocMineGet').addEventListener('click',async()=>{try{const r=await fetch('/calendar/all.ics');if(!r.ok)throw 0;const t=await r.text(),ids=new Set(events.filter(isMine).map(e=>e.id+'@openbatch.app'));
 const body=t.replace(/BEGIN:VEVENT[\s\S]*?END:VEVENT\r?\n/g,v=>ids.has((/^UID:((?:.|\r?\n )*)/m.exec(v)||[])[1]?.replace(/\r?\n /g,''))?v:'').replace(/^(NAME|X-WR-CALNAME):.*$/gm,'$1:My OpenCalendar').replace(/^URL.*\r?\n(?=(?:.*\r?\n)*?BEGIN:VEVENT)/m,'');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='my-opencalendar.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}catch(e){$('ocMineT').textContent='The download didn’t work. Check your connection and try again.'}});

/* one month at a time, unless a search, a filter or My OpenCalendar is on */
const STEP=10,months=[...rows.querySelectorAll('.oc-m')].map(m=>({m,id:m.dataset.month,head:m.querySelector('h3'),name:m.querySelector('h3').textContent,n:events.filter(e=>e.month===m.dataset.month).length})).filter(x=>x.n);
let month=months[0]&&months[0].id,limit=STEP;
const word=n=>n===1?'1 event':n+' events';
$('ocMonths').append(...months.map(x=>{const b=document.createElement('button'),[w,y]=x.name.split(' '),s=document.createElement('span');b.type='button';b.className='chip';b.dataset.m=x.id;b.append(w.slice(0,3)+(y===months[0].name.split(' ')[1]?'':' '+y)+' ',s);s.textContent=x.n;b.setAttribute('aria-label',x.name+', '+word(x.n));b.addEventListener('click',()=>{month=x.id;draw()});return b}));
$('ocMoreB').addEventListener('click',()=>{if(paged()){const at=limit;limit+=STEP;draw();const e=shown[at];if(e){e.li.tabIndex=-1;e.li.focus({preventScroll:true})}return}
 const x=months[months.findIndex(x=>x.id===month)+1];month=x.id;draw();x.head.focus({preventScroll:true});$('ocMonths').scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'})});
const paged=()=>onlyMine||Object.keys(read()).length>0;
/* on a phone each event folds down to its title, date and place */
events.forEach(e=>{const b=document.createElement('button'),t=document.createElement('span');b.type='button';b.className='oc-det';t.className='vh';t.textContent=' about '+e.title;b.append('Details',t);const set=on=>{e.li.classList.toggle('fold',!on);b.setAttribute('aria-expanded',String(on));b.firstChild.data=on?'Less':'Details'};e.unfold=()=>set(true);set(false);b.addEventListener('click',()=>set(e.li.classList.contains('fold')));e.li.querySelector('.oc-a').append(b)});
$('ocFbtn').addEventListener('click',()=>{const on=$('ocFilters').classList.toggle('open');$('ocFbtn').setAttribute('aria-expanded',String(on))});

const match=()=>{const s=read();return events.filter(e=>fits(s,e)&&(!onlyMine||isMine(e)))};
function draw(){paintOrgs();shown=match();const all=paged(),on=new Set(all?shown.slice(0,limit):shown.filter(e=>e.month===month));events.forEach(e=>{e.li.hidden=!on.has(e)});rows.querySelectorAll('.oc-m').forEach(m=>{m.hidden=!m.querySelector('.oc-e:not([hidden])')});
 const s=read(),cut=Object.keys(s).length>0,n=shown.length,p=new URLSearchParams(s),i=months.findIndex(x=>x.id===month),next=months[i+1];if(!all&&i>0)p.set('month',month);$('ocFollow').hidden=!cut||onlyMine||mine.follows.some(x=>same(x,s));try{history.replaceState(null,'',(p+''?'?'+p:location.pathname)+location.hash)}catch(e){}$('ocCount').textContent=cut?`${n} of ${events.length} events, across every month`:onlyMine||view==='month'||!months[i]?word(n):`${word(months[i].n)} in ${months[i].name}, ${n} in all`;
 const k=Object.keys(s).filter(x=>x!=='q'&&x!=='org').length;$('ocFn').textContent=k||'';$('ocMonths').hidden=all||view!=='list';$('ocMonths').querySelectorAll('.chip').forEach(b=>{const on=b.dataset.m===month,r=$('ocMonths');b.setAttribute('aria-pressed',String(on));if(on&&r.scrollWidth>r.clientWidth)r.scrollLeft=b.offsetLeft-r.offsetLeft-20});
 $('ocMore').hidden=view!=='list'||!(all?n>limit:next);$('ocMoreB').textContent=all?`Show ${Math.min(STEP,n-limit)} more`:next?`Next: ${next.name} (${next.n})`:'';$('ocClear').hidden=!cut;
 $('ocNone').hidden=!!n||(onlyMine&&!cut);rows.hidden=view!=='list'||!n;$('ocGrid').hidden=view!=='month'||!n;$('ocDay').hidden=true;if(cal)cal.setOption('events',forGrid())}
chips.forEach(b=>b.addEventListener('click',()=>{level=b.dataset.v;chips.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fresh()}));
['ocPlace','ocTopic','ocKind','ocHide'].forEach(i=>$(i).addEventListener('change',fresh));$('ocQ').addEventListener('input',fresh);
orgs.forEach(o=>o.box.addEventListener('change',fresh));
/* the chosen organizations, each with a button that takes it off, and a line about any with nothing announced */
function paintOrgs(){const on=picked(),quiet=on.filter(o=>!o.n);$('ocOrgN').textContent=on.length?on.length+' chosen':'';
 $('ocPicked').replaceChildren(...on.map((o,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=o.name;b.setAttribute('aria-label','Remove '+o.name);b.addEventListener('click',()=>{o.box.checked=false;fresh();($('ocPicked').querySelectorAll('button')[Math.min(i,on.length-2)]||document.querySelector('#ocOrgs summary')).focus()});li.append(b);return li}));
 $('ocQuiet').hidden=!quiet.length;$('ocQuiet').replaceChildren(...quiet.flatMap((o,i)=>{const a=document.createElement('a');a.href=o.page;a.target='_blank';a.rel='noopener';a.textContent=o.name;return[i?i===quiet.length-1?' and ':', ':'',a]}),(quiet.length>1?' haven’t':' hasn’t')+' announced any upcoming events. We check for new dates.')}
const reset=()=>{write({});fresh()};
$('ocClear').addEventListener('click',()=>{reset();$('ocQ').focus()});$('ocReset').addEventListener('click',()=>{reset();$('ocQ').focus()});

/* ---------- month view ---------- */
let cal=null,loading=null;
const next=d=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+1);return iso(x)};
const forGrid=()=>shown.map(e=>({id:e.id,title:e.title,start:e.start,end:next(e.last),allDay:true,classNames:['oc-'+e.level]}));
const add=(tag,at)=>new Promise((ok,no)=>{const x=document.createElement(tag);Object.assign(x,at,{onload:ok,onerror:no});document.head.append(x)});
const open=e=>{const c=e.li.cloneNode(true);$('ocCardT').textContent=e.title;c.querySelector('h4').remove();$('ocCardB').replaceChildren(c.querySelector('.oc-t'),c.querySelector('.oc-a'));$('ocCard').showModal()};
$('ocCardX').addEventListener('click',()=>$('ocCard').close());$('ocCard').addEventListener('click',e=>{if(e.target===$('ocCard'))$('ocCard').close()});
/* on a phone the grid shows bars without words, and a tap lists that day underneath */
function onDay(d){const on=shown.filter(e=>e.start<=d&&e.last>=d);$('ocDayT').textContent=new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 $('ocDayL').replaceChildren(...(on.length?on.map(e=>{const li=document.createElement('li'),b=document.createElement('button'),s=document.createElement('span');b.type='button';b.textContent=e.title;s.textContent=e.li.querySelector('.oc-w span').textContent;b.append(s);b.addEventListener('click',()=>open(e));li.append(b);return li}):[Object.assign(document.createElement('li'),{textContent:'No events that day.'})]));
 $('ocDay').hidden=false;$('ocDay').scrollIntoView({block:'nearest',behavior:reduce.matches?'auto':'smooth'})}
async function grid(){if(cal)return;
 if(!window.EventCalendar)loading=loading||Promise.all([add('link',{rel:'stylesheet',href:here+'vendor/event-calendar.min.css'}),add('script',{src:here+'vendor/event-calendar.min.js'})]);await loading;if(cal)return;
 const first=!paged()&&month?month+'-01':shown[0]&&shown[0].start>today?shown[0].start:today;
 cal=EventCalendar.create($('ocCal'),{view:'dayGridMonth',date:first,events:forGrid(),height:'auto',firstDay:0,editable:false,dayMaxEvents:false,headerToolbar:{start:'title',center:'',end:'today prev,next'},buttonText:t=>({...t,today:'Today'}),
  eventClick:i=>{if(!small.matches)open(byId.get(i.event.id))},dateClick:i=>{if(small.matches)onDay(iso(i.date))}});
 $('ocCal').addEventListener('click',x=>{const b=small.matches&&x.target.closest('.ec-event');if(!b)return;const at=document.elementsFromPoint(x.clientX,x.clientY).find(n=>n.classList.contains('ec-day'));const t=at&&at.querySelector('time');if(t)onDay(t.dateTime.slice(0,10))})}
async function show(v){view=v;$('ocList').setAttribute('aria-pressed',String(v==='list'));$('ocMonth').setAttribute('aria-pressed',String(v==='month'));draw();
 if(v==='month')try{await grid()}catch(e){loading=null;$('ocCount').textContent='The month view couldn’t load. Here is the list.';view='list';$('ocList').setAttribute('aria-pressed','true');$('ocMonth').setAttribute('aria-pressed','false');rows.hidden=false;$('ocGrid').hidden=true}}
$('ocList').addEventListener('click',()=>show('list'));$('ocMonth').addEventListener('click',()=>show('month'));
/* a link to one event shows it, whatever the filters or view were. An event that has ended is on the past events page. */
const fromUrl=()=>{if(!location.hash.startsWith('#event-'))return;const e=byId.get(location.hash.slice(7));if(!e){location.replace('/calendar/past/'+location.hash);return}if(!shown.includes(e)){if(onlyMine)tab(false);reset()}if(view!=='list')show('list');month=e.month;if(paged())limit=Math.max(limit,shown.indexOf(e)+1);draw();e.unfold();events.forEach(x=>x.li.classList.toggle('on',x===e));e.li.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});const a=e.li.querySelector('a');a.focus({preventScroll:true})};
addEventListener('hashchange',fromUrl);$('ocSoon').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();fromUrl()}});

/* ---------- subscribe ---------- */
const feed=()=>{const u=new URL('/calendar/'+$('ocFeed').value+'.ics',location.origin).href,w=u.replace(/^https?:/,'webcal:');$('ocApp').href=w;$('ocGoogle').href='https://calendar.google.com/calendar/render?cid='+encodeURIComponent(w);return u};
$('ocFeed').addEventListener('change',feed);feed();
$('ocCopy').addEventListener('click',async()=>{const u=feed();try{await navigator.clipboard.writeText(u);$('ocSubOut').textContent='Address copied. In Outlook on the web, choose Add calendar, then Subscribe from web, and paste it.'}catch(e){$('ocSubOut').textContent='Copy this address: '+u}});

/* ---------- the form ---------- */
const f=id=>$('oc-'+id),v=id=>f(id).value.trim(),out=$('ocOut');
const web=s=>{try{const u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(s)?s:'https://'+s);return /^https?:$/.test(u.protocol)&&/^([a-z0-9-]+\.)+[a-z]{2,24}$/i.test(u.hostname)?u.href:null}catch(e){return null}};
const need=[['oc-name',x=>x?'':'Please add the event’s name.'],['oc-start',x=>x?'':'Please add the first day.'],['oc-end',x=>x&&v('start')&&x<v('start')?'The last day is before the first day.':''],['oc-city',x=>x?'':'Please add a city, or “online”.'],['oc-org',x=>x?'':'Please add who runs it.'],['oc-url',x=>!x?'Please add the event’s web page.':web(x)?'':'Check the link. It should look like example.org/event.'],['oc-email',OBform.emailErr]];
const org=()=>v('kind')==='Organization to watch';
f('kind').addEventListener('change',()=>{const o=org();form.querySelectorAll('[data-ev]').forEach(l=>{l.hidden=o});$('ocNameL').textContent=o?'Organization':'Event name';$('ocUrlL').textContent=o?'Page where it lists events':'Event web page'});
form.addEventListener('reset',()=>setTimeout(()=>f('kind').dispatchEvent(new Event('change'))));
$('ocOrg').addEventListener('click',()=>{f('kind').value='Organization to watch';f('kind').dispatchEvent(new Event('change'));form.scrollIntoView({behavior:reduce.matches?'auto':'smooth'});f('name').focus({preventScroll:true})});
function send(how){if(!OBform.check(org()?need.filter(([i])=>['oc-name','oc-url','oc-email'].includes(i)):need,out))return;
 OBform.general(how,form,'OpenCalendar / '+v('kind')+': '+v('name'),['Type: '+v('kind'),(org()?'Organization: ':'Event: ')+v('name'),...(org()?[]:['First day: '+v('start'),'Last day: '+(v('end')||'—'),'Place: '+v('city'),'Organizer: '+v('org')]),'Web page: '+web(v('url')),'Email: '+v('email'),'','Message:',v('note')||'No extra note.'],out)}
form.addEventListener('submit',e=>{e.preventDefault();send('send')});$('ocCopyEv').addEventListener('click',()=>send('copy'));

document.querySelectorAll('[data-save]').forEach(b=>{b.hidden=false});{const p=Object.fromEntries(new URLSearchParams(location.search));write(p);if(months.some(x=>x.id===p.month))month=p.month}paint();$('ocOrg').hidden=$('ocTools').hidden=$('ocPick').hidden=form.hidden=false;$('ocFeeds').hidden=$('ocFallback').hidden=true;draw();fromUrl();
})();
