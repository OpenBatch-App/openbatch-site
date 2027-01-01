/* /terms/: OpenTerms. The A to Z, search, each term's card, the word at the top and the contribution form.
   The names are in the page as plain HTML and can be read without this script. Search is MiniSearch (vendor/): partial words
   always match, and a misspelling is tried only when nothing else does. If it can't load, a plain match takes over. AutoAnimate
   (vendor/) moves the results as they change, unless the device asks for reduced motion. Nothing typed in the
   search box is stored or sent. The form is delivered by OBform in src/js/form.js. */
(()=>{
const $=id=>document.getElementById(id),az=$('otAz'),form=$('otForm');if(!az||!form||!window.OBform||!OBform.general){document.documentElement.classList.remove('ot-js');return}
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)'),CAP=60,PAGE=120;
const areas=JSON.parse(az.dataset.areas),fmt=n=>n.toLocaleString('en-US');
const terms=[...az.querySelectorAll('li')].map((li,n)=>({li,n,id:li.dataset.i,term:li.firstChild.firstChild.textContent.trim(),a:+li.dataset.a,area:areas[+li.dataset.a],also:li.dataset.w||'',slug:li.id.slice(5),...(d=>d?{s:li.querySelector('.ot-m:not(.src)').classList[1],marks:[...li.querySelectorAll('.ot-m')],pub:'p' in d.dataset,def:d.querySelector('p').textContent,from:[...d.querySelectorAll('small a')]}:{s:'',def:''})(li.querySelector('.ot-pre'))}));
const byId=new Map(terms.map(t=>[t.id,t])),bySlug=new Map(terms.map(t=>[t.slug,t]));

/* ---------- search ---------- */
/* "w/cm", "W/CM" and "wcm" are one word; other marks split words */
const cut=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b([a-z]{1,2})\/([a-z]{1,3})\b/g,'$1$2').split(/[^a-z0-9]+/).filter(Boolean);
let index=null;
const plain=q=>{const w=cut(q);return terms.filter(t=>{const k=cut(t.term+' '+t.also+' '+t.def);return w.every(x=>k.some(y=>x.length<2?y===x:y.startsWith(x)))}).map(t=>t.id)};
/* {ids, near}: near is true when only a spelling guess matched */
const find=q=>{const o={combineWith:'AND',prefix:w=>w.length>1},ids=index?index.search(q,o).map(r=>r.id):plain(q);if(ids.length||!index)return{ids,near:false};
 const fuzzy=w=>w.length<4?false:w.length<7?1:2,guess=p=>index.search(q,{combineWith:'AND',prefix:p,fuzzy}).slice(0,6).map(r=>r.id).sort((a,b)=>Math.abs(byId.get(a).term.length-q.length)-Math.abs(byId.get(b).term.length-q.length));let g=guess(false);if(!g.length)g=guess(o.prefix);return{ids:g,near:true}};
import(here+'vendor/minisearch.min.js').then(({default:M})=>{const x=new M({fields:['term','also','def'],tokenize:cut,searchOptions:{boost:{term:4,also:4}}});x.addAll(terms.map(({id,term,also,def})=>({id,term,also,def})));index=x;if($('otQ').value)draw()}).catch(()=>{});

/* ---------- the list ---------- */
/* one letter at a time, so nobody has to scroll past thousands of names; a search shows the matches instead */
const groups=[...az.querySelectorAll('.az-s')].map(s=>({s,id:s.id,l:s.querySelector('h3').textContent,terms:terms.filter(t=>t.li.closest('.az-s')===s)})),rail=[...$('azRail').children];
let area=-1,at=0,full=false;const hits=$('otHits');
if(!reduce.matches)import(here+'vendor/auto-animate.min.js').then(({default:auto})=>auto(hits,{duration:220})).catch(()=>{});
/* the topic and status menus are Basecoat's select (vendor/): each fires "change" with its value */
const chosen=id=>{const e=$(id);return e?e.querySelector('input').value:''},shown=t=>{const w=chosen('otShow');return !w||(w==='awaiting'?!t.s:t.s===w||(t.li.dataset.b||'').split(' ').includes(w))};
['otTopic','otShow'].forEach(id=>{const e=$(id);if(e)e.addEventListener('change',()=>{const v=chosen('otTopic');area=v===''?-1:+v;full=false;e.classList.toggle('set',chosen(id)!=='');draw()})});
const reset=()=>['otTopic','otShow'].forEach(id=>{if(chosen(id)!=='')$(id).select('')});
$('otClear').addEventListener('click',()=>{reset();$('otQ').focus({preventScroll:true})});
$('otQx').addEventListener('click',()=>{$('otQ').value='';draw();$('otQ').focus({preventScroll:true})});
const inArea=t=>(area<0||t.a===area)&&shown(t);
const cards=new Map();
const card=t=>{if(cards.has(t.id))return cards.get(t.id);const li=t.li.cloneNode(true);li.removeAttribute('id');li.hidden=false;shut(li);if(t.also){const w=document.createElement('span');w.className='ot-al';w.textContent=t.also;li.firstChild.append(' ',w)}cards.set(t.id,li);return li};
/* a word opens in place: the short line becomes the whole definition, with what the reader can do next */
function shut(li){li.classList.remove('open');li.firstElementChild.setAttribute('aria-expanded','false')}
function toggle(li,t){const go=!li.classList.contains('open');li.classList.toggle('open',go);li.firstElementChild.setAttribute('aria-expanded',String(go));if(!go||li.querySelector('.ot-more'))return;
 const d=document.createElement('div'),p=document.createElement('p'),a=document.createElement('button'),b=document.createElement('button');d.className='ot-more';
 p.textContent=!t.s?'Be the first to define this one. Do you use this word?':t.pub?'Did we get this right?':'Not confirmed yet. Is this how you use the word?';
 a.type=b.type='button';a.className='sbtn';a.textContent=act(t);a.addEventListener('click',()=>contribute(t));b.className='sbtn';b.textContent='More';b.setAttribute('aria-label','More about '+t.term);b.addEventListener('click',()=>open(t,b));d.append(p,a,b);if(t.s){const c=document.createElement('button');c.type='button';c.className='sbtn';c.textContent='Share';c.setAttribute('aria-label','Share '+t.term);c.setAttribute('aria-haspopup','dialog');shares(c,t);d.append(c)}li.append(d)}
const act=t=>t.s&&!t.pub?'Confirm or correct it':t.s?'Suggest a change':'Help define it';
const contribute=t=>start(t.term,t.s&&!t.pub?'Confirm or correct an AI definition':t.s?'Correction':'Definition',t);
terms.forEach(t=>t.li.firstElementChild.setAttribute('aria-expanded','false'));
const filtered=()=>area>=0||!!chosen('otShow');
function letters(){const n=groups.map(g=>g.terms.filter(inArea).length);if(!n[at])at=Math.max(0,n.findIndex(Boolean));$('otNone').hidden=true;
 const g=groups[at],on=g.terms.filter(inArea),cap=full?1/0:PAGE;
 groups.forEach((x,i)=>{x.s.classList.toggle('on',i===at);if(i===at)rail[i].setAttribute('aria-current','true');else rail[i].removeAttribute('aria-current');rail[i].classList.toggle('off',!n[i])});
 g.terms.forEach(t=>{t.li.hidden=!inArea(t)});on.forEach((t,i)=>{if(i>=cap)t.li.hidden=true});
 const next=groups.findIndex((x,i)=>i>at&&n[i]);$('azNext').hidden=next<0;if(next>=0){$('azNext').textContent='Go to '+groups[next].l;$('azNext').dataset.to=next}
 $('azMore').hidden=on.length<=cap;$('azMore').textContent=`Show all ${on.length} under ${g.l}`;$('azFoot').hidden=false;
 /* the count shows only when a filter is on; screen readers always hear which letter opened */
 const all=n.reduce((a,b)=>a+b,0),c=$('otCount');c.classList.toggle('vh',!filtered());c.textContent=filtered()?(!all?'No terms with these filters.':(all===1?'1 term':fmt(all)+' terms')+(area<0?'':' in '+areas[area])):`Terms under ${g.l}`}
function go(i,focus){at=i;full=false;draw();if(!reduce.matches&&groups[at].s.animate)groups[at].s.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});if(focus){az.scrollIntoView({block:'start',behavior:'instant'});const h=groups[at].s.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true})}}
function draw(){
 const q=$('otQ').value.trim(),words=cut(q).length;az.hidden=!!words;$('otQx').hidden=!$('otQ').value;$('otClear').hidden=!filtered();
 if(!words){hits.replaceChildren();$('otNone').hidden=true;letters();return}
 const r=find(q),all=r.ids.map(i=>byId.get(i)),hit=all.filter(inArea),other=all.length-hit.length,n=hit.length;
 const want=hit.slice(0,CAP).map(card),keep=new Set(want);[...hits.children].forEach(c=>keep.has(c)||c.remove());want.forEach((c,i)=>{if(hits.children[i]!==c)hits.insertBefore(c,hits.children[i]||null)});
 $('otCount').classList.remove('vh');$('otCount').textContent=!n?(other?`Nothing with these filters. ${fmt(other)} without them.`:'No match.'):r.near?`No exact match. Did you mean ${n===1?'this':'one of these'}?`:n>CAP?`Showing the closest ${CAP} of ${fmt(n)} terms`:n===1?'1 term':n+' terms';
 $('otNone').hidden=!(!n&&!other||r.near);$('otNoneT').textContent=r.near?'Not what you meant?':'That term isn’t on the list yet.';$('otAdd').textContent=`Suggest “${q.slice(0,60)}”`}
$('otQ').addEventListener('input',draw);
$('azRail').addEventListener('click',e=>{const i=rail.indexOf(e.target.closest('a'));if(i<0)return;e.preventDefault();if(!rail[i].classList.contains('off'))go(i)});
$('azNext').addEventListener('click',()=>go(+$('azNext').dataset.to,true));
$('azMore').addEventListener('click',()=>{const g=groups[at].terms.filter(inArea);full=true;draw();g[PAGE].li.firstChild.focus({preventScroll:true})});

/* ---------- one term's card: opened from "More" or an address like /terms/#term-slump ---------- */
const dlg=$('otCard');let now=null,back=null;
/* the definition if there is one, then votes and contributions when that service is on (openterms/community.js) */
function meaning(t){const d=$('otCardD'),s=document.createElement('span');d.replaceChildren(s);if(!t.s){const b=document.createElement('b');b.textContent='Awaiting definition';d.prepend(b)}s.textContent=t.s?t.def:'Do you use this word? Tell us what it means on your job, in your lab or in your specifications.';
 if(t.s&&!t.pub){const n=document.createElement('p');n.className='ot-ain';n.textContent='Not confirmed yet. Is this how you use the word?';d.append(n);
  if(t.from.length){const p=document.createElement('p');p.className='ot-aif';p.append(t.from.length>1?'Sources: ':'Source: ');t.from.forEach((a,i)=>{if(i)p.append(', ');p.append(a.cloneNode(true))});d.append(p)}}
 else if(t.s){const a=document.createElement('a');a.href='/terms/'+t.slug+'/';a.textContent='Sources and history';d.append(a)}
 $('otCardGo').textContent=act(t);if(window.OTcommunity)OTcommunity.mount($('otCom'),{id:t.id,term:t.term,def:t.def})}
/* a definition is shared as itself, with its own address: a page of its own where it has one. share-kit/share.js does the rest */
const urlOf=t=>location.origin+('u' in t.li.dataset?'/terms/'+t.slug+'/':'/terms/#term-'+t.slug),said=t=>({term:t.term,def:t.def,from:[...t.li.querySelectorAll('.ot-m.src')].map(m=>m.textContent),open:!t.pub});
const shares=(b,t)=>{Object.assign(b.dataset,{share:'',full:'',url:urlOf(t),title:t.term,text:OTsay.text(said(t))});if('u' in t.li.dataset)b.dataset.image='/cards/terms-'+t.slug+'.jpg';else delete b.dataset.image};
function passOn(t){const set=(id,v)=>{const b=$(id),s=b.querySelector('span');b.dataset.copyLink=v;if(b.dataset.was)s.textContent=b.dataset.was};set('otCardCopy',urlOf(t));const d=!!t.s;['otCardShare','otCardDef','otCardCite'].forEach(i=>{$(i).hidden=!d});$('otCardPage').hidden=!('u' in t.li.dataset);$('otCardPage').href='/terms/'+t.slug+'/';
 if(d){shares($('otCardShare'),t);set('otCardDef',OTsay.copy(said(t),urlOf(t)));set('otCardCite',OTsay.cite(said(t),urlOf(t)))}}
function open(t,from){now=t;if(from)back=from;$('otCardT').textContent=t.term;if(t.s)t.marks.forEach(m=>$('otCardT').append(' ',m.cloneNode(true)));$('otCardA').textContent=t.area;$('otCardW').textContent=t.also?'Also: '+t.also:'';$('otCardW').hidden=!t.also;passOn(t);meaning(t);
 /* hand-picked relations where there are some, or else terms that share a word */
 const seen=new Set([t.id]),near=(t.li.dataset.r||'').split(' ').map(s=>bySlug.get(s)).filter(Boolean);if(!near.length)for(const w of cut(t.term).filter(w=>w.length>3).sort((a,b)=>b.length-a.length))for(const i of find(w).ids){if(near.length>4)break;if(!seen.has(i)){seen.add(i);near.push(byId.get(i))}}
 const box=$('otNear');box.replaceChildren();if(near.length){const h=document.createElement('span');h.textContent='Related words';box.append(h);near.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=x.term;b.addEventListener('click',()=>open(x));box.append(b)})}
 $('otPrev1').disabled=!t.n;$('otNext1').disabled=t.n===terms.length-1;history.replaceState(null,'','#term-'+t.slug);if(!dlg.open)dlg.showModal();else dlg.scrollTop=0;
 if(!reduce.matches&&dlg.animate)$('otCardT').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'})}
dlg.addEventListener('close',()=>{if(location.hash.startsWith('#term-'))history.replaceState(null,'',location.pathname+location.search);if(back&&back.isConnected)back.focus({preventScroll:true});back=null});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});$('otCardX').addEventListener('click',()=>dlg.close());
$('otPrev1').addEventListener('click',()=>open(terms[now.n-1]));$('otNext1').addEventListener('click',()=>open(terms[now.n+1]));
$('otCardGo').addEventListener('click',()=>{const t=now;back=null;dlg.close();contribute(t)});
const pick=e=>{const li=e.target.closest('li'),a=e.target.closest('a');if(!li||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const t=byId.get(li.dataset.i);if(a?a!==li.firstElementChild:li.classList.contains('open')||!e.target.closest('.ot-pre'))return;e.preventDefault();toggle(li,t)};
az.addEventListener('click',pick);hits.addEventListener('click',pick);
const fromUrl=()=>{const h=location.hash,t=h.startsWith('#term-')&&bySlug.get(h.slice(6)),i=groups.findIndex(g=>'#'+g.id===h);if(t){at=groups.findIndex(g=>g.terms.includes(t));draw();open(t)}else if(i>=0){at=i;draw()}};
addEventListener('hashchange',fromUrl);

/* ---------- the form ---------- */
const f=id=>$('ot-'+id),out=$('otOut'),like=$('otLike');let picked=null;
const say=m=>{out.innerHTML='';const d=document.createElement('div');d.className='out-msg';d.textContent=m;out.append(d)};
const clear=()=>{form.querySelectorAll('.ferr').forEach(e=>{e.textContent=''});form.querySelectorAll('[aria-invalid]').forEach(e=>{e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby')})};
/* starts a contribution, and never overwrites one that someone is writing */
function start(term,kind,t=null){
 $('contribute').scrollIntoView({behavior:reduce.matches?'auto':'smooth',block:'start'});
 const writing=f('body').value.trim()||(f('term').value.trim()&&!picked&&f('term').value.trim()!==term);
 if(writing&&f('term').value.trim()!==term){say('Your draft about “'+(f('term').value.trim()||'a term')+'” is still here. Send it, or clear the explanation to start another.');f('body').focus({preventScroll:true});return}
 clear();out.innerHTML='';picked=t;f('term').value=term;f('kind').value=kind;label();suggest();(term?f('body'):f('term')).focus({preventScroll:true})}
const label=()=>{$('otTermL').textContent=f('kind').value==='Volunteer to review'?'Your specialty':'Term'};
/* shows what is already on the board, without blocking a second meaning of the same word */
function suggest(){like.innerHTML='';const q=f('term').value.trim();if(picked){like.append('Adding to ');const b=document.createElement('b');b.textContent=picked.term;like.append(b,' ('+picked.area+').');return}
 if(f('kind').value==='Volunteer to review'||q.length<3)return;const m=find(q).ids.slice(0,3).map(i=>byId.get(i));if(!m.length)return;
 like.append('Already on the list: ');m.forEach(t=>{const b=document.createElement('button');b.type='button';b.className='sbtn';b.textContent=t.term;b.addEventListener('click',()=>{picked=t;f('term').value=t.term;if(f('kind').value==='New term')f('kind').value='Definition';suggest();f('body').focus()});like.append(b)});
 const s=document.createElement('span');s.textContent='If you mean something different, keep going.';like.append(s)}
let wait=0;f('term').addEventListener('input',()=>{if(picked&&f('term').value.trim()!==picked.term)picked=null;clearTimeout(wait);wait=setTimeout(suggest,250)});
f('kind').addEventListener('change',()=>{label();suggest()});
$('otAdd').addEventListener('click',e=>{e.preventDefault();start($('otQ').value.trim().slice(0,110),'New term')});
$('otAnswer').addEventListener('click',()=>start('Sticky','Field example'));
document.querySelectorAll('.ot-hero .cta a[href="#contribute"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(picked&&!f('body').value.trim()){picked=null;f('term').value='';f('kind').value='New term'}$('contribute').scrollIntoView({behavior:reduce.matches?'auto':'smooth'});label();suggest();f('term').focus({preventScroll:true})}));
form.addEventListener('reset',()=>{picked=null;setTimeout(()=>{label();suggest();clear();credit()})});
/* public credit: off unless someone asks for it; a link must be an ordinary web address */
const who=$('otWho'),yes=()=>f('credit-yes').checked;
const web=v=>{if(!v)return'';try{const u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(v)?v:'https://'+v);return /^https?:$/.test(u.protocol)&&!u.username&&/^([a-z0-9-]+\.)+[a-z]{2,24}$/i.test(u.hostname)?u.href:null}catch(e){return null}};
const linkName=u=>/(^|\.)linkedin\.com$/i.test(new URL(u).hostname)?'LinkedIn':new URL(u).hostname.replace(/^www\./,'');
function credit(){who.hidden=!yes();const p=$('otPrev'),n=f('cname').value.trim(),r=f('crole').value.trim(),u=web(f('clink').value.trim());p.textContent='';p.append('Preview: contributed by ');const b=document.createElement('b');b.textContent=(n||'Your name')+(r?', '+r:'');p.append(b);if(u){const s=document.createElement('span');s.textContent=linkName(u);p.append(' · ',s)}}
form.querySelectorAll('[name=credit]').forEach(r=>r.addEventListener('change',()=>{credit();if(yes())f('cname').focus()}));
who.addEventListener('input',e=>{const m=e.target.parentElement.querySelector('.ferr');if(m&&m.textContent){m.textContent='';e.target.removeAttribute('aria-invalid');e.target.removeAttribute('aria-describedby')}credit()});credit();
const need=[['ot-term',v=>v?'':'Please add the term.'],['ot-body',v=>v?'':'Please add a sentence or two.'],['ot-email',OBform.emailErr],['ot-cname',v=>yes()&&!v?'Add the name to show, or choose to stay anonymous.':''],['ot-clink',v=>yes()&&web(v)===null?'Check the link. It should look like linkedin.com/in/yourname.':''],['ot-consent',()=>f('consent').checked?'':'Please confirm this so we can read it.']];
function sendIt(copy){if(!OBform.check(need,out))return;
 const v=id=>f(id).value.trim(),or=s=>s||'—',id=picked&&picked.term===v('term')?picked.id:'Unassigned',subject='OpenTerms / '+v('kind')+': '+v('term');
 const lines=['Contribution: '+v('kind'),'Term: '+v('term'),'Term ID: '+id,'Email: '+v('email'),'Trade, region or language: '+or(v('trade')),'Source: '+or(v('source')),...(yes()?['Public credit: Yes','Credit name: '+v('cname'),'Credit trade or company: '+or(v('crole')),'Credit link: '+or(web(v('clink')))]:['Public credit: No']),'Consent (research-1): '+$('otConsentT').textContent.trim(),'','Message:',v('body')];
 OBform.general(copy?'copy':'send',form,subject,lines,out)}
form.addEventListener('submit',e=>{e.preventDefault();sendIt(false)});$('otCopy').addEventListener('click',()=>sendIt(true));

/* ---------- the term of the day, then one word at a time ---------- */
/* the same term for everyone all day (Pacific time), worked out from the date: each day the next discipline, and no repeat until its list runs out */
const today=()=>{const d=new Date().toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'}),n=Math.round(Date.parse(d+'T00:00:00Z')/864e5),list=terms.filter(t=>t.a===n%areas.length&&t.term.length<40).sort((a,b)=>a.id<b.id?-1:1),k=Math.floor(n/areas.length);let step=Math.floor(list.length*.618)|1;const gcd=(a,b)=>b?gcd(b,a%b):a;while(gcd(step,list.length)>1)step+=2;return list[k*step%list.length]};
const deck=[today(),...[...terms].map(t=>[Math.random(),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(t=>t.term.length<26).slice(0,60)];let spot=0;
const flip=$('otWord').querySelector('.ot-flip'),word=()=>{const t=deck[spot];$('otWordT').textContent=t.term;$('otWordD').textContent=t.area;$('otWordL').textContent=spot?'Do you know this one?':'Term of the day';$('otWordGo').textContent=t.s?'Read it':'Help define it'};
const turn=()=>{spot=(spot+1)%deck.length;if(reduce.matches||!flip.animate){word();return}
 flip.animate([{transform:'none',opacity:1},{transform:'translateY(-14px) rotateX(50deg)',opacity:0}],{duration:170,easing:'ease-in'}).onfinish=()=>{word();flip.animate([{transform:'translateY(16px) rotateX(-50deg)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}};
word();$('otWord').hidden=false;
$('otWordNext').addEventListener('click',()=>{flip.setAttribute('aria-live','polite');turn()});
$('otWordGo').addEventListener('click',e=>{e.preventDefault();const t=deck[spot];if(t.s)open(t,$('otWordGo'));else start(t.term,'Definition',t)});
if(window.OTcommunity&&$('otSuggest'))OTcommunity.mountSuggest($('otSuggest'));

$('otTools').hidden=false;form.hidden=false;$('otFallback').hidden=true;$('otAnswer').hidden=false;draw();fromUrl();
})();
