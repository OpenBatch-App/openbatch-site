/* /calendar/: OpenCalendar. The filters, the month view, the subscribe buttons and the form.
   Every event is in the page as plain HTML and can be read without this script. The month view is EventCalendar (vendor/),
   fetched only when someone opens it. Nothing typed in the search box is stored or sent. The form is delivered by OBform
   in src/js/site.js. */
(()=>{
const $=id=>document.getElementById(id),rows=$('ocRows'),form=$('ocForm');if(!rows||!form||!window.OBform||!OBform.general)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:700px)');
const now=new Date(),iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),today=iso(now);
/* the page may have been built days ago, so events that ended since then are taken out here */
rows.querySelectorAll('.oc-e').forEach(li=>{if(li.dataset.last<today)li.remove()});
const events=[...rows.querySelectorAll('.oc-e')].map(li=>({li,id:li.id.slice(6),title:li.querySelector('h4').textContent,start:li.dataset.start,last:li.dataset.last,level:li.dataset.level,states:li.dataset.states.split(' '),topics:li.dataset.topics.split(' '),online:'online'in li.dataset,text:fold(li.querySelector('.oc-t').textContent+' '+li.querySelector('.oc-w span').textContent.replace(/\bWA\b/,'Washington').replace(/\bOR\b/,'Oregon'))}));
const byId=new Map(events.map(e=>[e.id,e]));
function fold(s){return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
{const box=$('ocSoon');box.replaceChildren(...events.slice(0,3).map(e=>{const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('b'),s=document.createElement('span'),c=document.createElement('span');a.href='#event-'+e.id;b.textContent=e.title;s.textContent=e.li.querySelector('time').textContent;c.textContent=e.li.querySelector('.oc-w span').textContent;a.append(b,s,c);li.append(a);return li}))}

/* ---------- filters ---------- */
let level='',view='list',shown=events;const chips=[...document.querySelectorAll('[data-f=level] .chip')];
const match=()=>{const p=$('ocPlace').value,t=$('ocTopic').value,w=fold($('ocQ').value).split(/[^a-z0-9]+/).filter(Boolean);
 return events.filter(e=>(!level||e.level===level)&&(!p||(p==='online'?e.online:e.states.includes(p)))&&(!t||e.topics.includes(t))&&w.every(x=>e.text.includes(x)))};
function draw(){shown=match();const on=new Set(shown);events.forEach(e=>{e.li.hidden=!on.has(e)});rows.querySelectorAll('.oc-m').forEach(m=>{m.hidden=!m.querySelector('.oc-e:not([hidden])')});
 const cut=!!(level||$('ocPlace').value||$('ocTopic').value||$('ocQ').value.trim()),n=shown.length;$('ocCount').textContent=cut?`${n} of ${events.length} events`:`${n} events`;$('ocClear').hidden=!cut;
 $('ocNone').hidden=!!n;rows.hidden=view!=='list'||!n;$('ocGrid').hidden=view!=='month'||!n;$('ocDay').hidden=true;if(cal)cal.setOption('events',forGrid())}
chips.forEach(b=>b.addEventListener('click',()=>{level=b.dataset.v;chips.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()}));
['ocPlace','ocTopic'].forEach(i=>$(i).addEventListener('change',draw));$('ocQ').addEventListener('input',draw);
const reset=()=>{level='';chips.forEach((x,i)=>x.setAttribute('aria-pressed',String(!i)));$('ocPlace').value=$('ocTopic').value=$('ocQ').value='';draw()};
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
 const first=shown[0]&&shown[0].start>today?shown[0].start:today;
 cal=EventCalendar.create($('ocCal'),{view:'dayGridMonth',date:first,events:forGrid(),height:'auto',firstDay:0,editable:false,dayMaxEvents:false,headerToolbar:{start:'title',center:'',end:'today prev,next'},buttonText:t=>({...t,today:'Today'}),
  eventClick:i=>{if(!small.matches)open(byId.get(i.event.id))},dateClick:i=>{if(small.matches)onDay(iso(i.date))}});
 $('ocCal').addEventListener('click',x=>{const b=small.matches&&x.target.closest('.ec-event');if(!b)return;const at=document.elementsFromPoint(x.clientX,x.clientY).find(n=>n.classList.contains('ec-day'));const t=at&&at.querySelector('time');if(t)onDay(t.dateTime.slice(0,10))})}
async function show(v){view=v;$('ocList').setAttribute('aria-pressed',String(v==='list'));$('ocMonth').setAttribute('aria-pressed',String(v==='month'));draw();
 if(v==='month')try{await grid()}catch(e){loading=null;$('ocCount').textContent='The month view couldn’t load. Here is the list.';view='list';$('ocList').setAttribute('aria-pressed','true');$('ocMonth').setAttribute('aria-pressed','false');rows.hidden=false;$('ocGrid').hidden=true}}
$('ocList').addEventListener('click',()=>show('list'));$('ocMonth').addEventListener('click',()=>show('month'));
/* a link to one event shows it, whatever the filters or view were */
const fromUrl=()=>{const e=location.hash.startsWith('#event-')&&byId.get(location.hash.slice(7));if(!e)return;if(e.li.hidden)reset();if(view!=='list')show('list');events.forEach(x=>x.li.classList.toggle('on',x===e));e.li.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});const a=e.li.querySelector('a');a.focus({preventScroll:true})};
addEventListener('hashchange',fromUrl);$('ocSoon').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();fromUrl()}});

/* ---------- subscribe ---------- */
const feed=()=>{const u=new URL('/calendar/'+$('ocFeed').value+'.ics',location.origin).href,w=u.replace(/^https?:/,'webcal:');$('ocApp').href=w;$('ocGoogle').href='https://calendar.google.com/calendar/render?cid='+encodeURIComponent(w);return u};
$('ocFeed').addEventListener('change',feed);feed();
$('ocCopy').addEventListener('click',async()=>{const u=feed();try{await navigator.clipboard.writeText(u);$('ocSubOut').textContent='Address copied. In Outlook on the web, choose Add calendar, then Subscribe from web, and paste it.'}catch(e){$('ocSubOut').textContent='Copy this address: '+u}});

/* ---------- the form ---------- */
const f=id=>$('oc-'+id),v=id=>f(id).value.trim(),out=$('ocOut');
const web=s=>{try{const u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(s)?s:'https://'+s);return /^https?:$/.test(u.protocol)&&/^([a-z0-9-]+\.)+[a-z]{2,24}$/i.test(u.hostname)?u.href:null}catch(e){return null}};
const need=[['oc-name',x=>x?'':'Please add the event’s name.'],['oc-start',x=>x?'':'Please add the first day.'],['oc-end',x=>x&&v('start')&&x<v('start')?'The last day is before the first day.':''],['oc-city',x=>x?'':'Please add a city, or “online”.'],['oc-org',x=>x?'':'Please add who runs it.'],['oc-url',x=>!x?'Please add the event’s web page.':web(x)?'':'Check the link. It should look like example.org/event.'],['oc-email',OBform.emailErr]];
function send(how){if(!OBform.check(need,out))return;
 OBform.general(how,form,'OpenCalendar / '+v('kind')+': '+v('name'),['Type: '+v('kind'),'Event: '+v('name'),'First day: '+v('start'),'Last day: '+(v('end')||'—'),'Place: '+v('city'),'Organizer: '+v('org'),'Web page: '+web(v('url')),'Email: '+v('email'),'','Message:',v('note')||'No extra note.'],out)}
form.addEventListener('submit',e=>{e.preventDefault();send('send')});$('ocCopyEv').addEventListener('click',()=>send('copy'));

$('ocTools').hidden=$('ocPick').hidden=form.hidden=false;$('ocFeeds').hidden=$('ocFallback').hidden=true;draw();fromUrl();
})();
