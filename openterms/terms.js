/* /terms/: OpenTerminology. The A to Z, search, each term's card, the word at the top and the contribution form.
   The names are in the page as plain HTML and can be read without this script. Search is MiniSearch (vendor/): partial words
   always match, and a misspelling is tried only when nothing else does. If it can't load, a plain match takes over. AutoAnimate
   (vendor/) moves the results as they change, unless the device asks for reduced motion. Nothing typed in the
   search box is stored or sent. The form is delivered by OBform in src/js/site.js. */
(()=>{
const $=id=>document.getElementById(id),az=$('otAz'),form=$('otForm');if(!az||!form||!window.OBform||!OBform.general){document.documentElement.classList.remove('ot-js');return}
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)'),CAP=60,PAGE=120;
const areas=JSON.parse(az.dataset.areas),fmt=n=>n.toLocaleString('en-US');
const terms=[...az.querySelectorAll('li')].map((li,n)=>({li,n,id:li.dataset.i,term:li.firstChild.firstChild.textContent,s:li.dataset.s||'requested',a:+li.dataset.a,area:areas[+li.dataset.a],also:li.dataset.w||'',slug:li.id.slice(5)}));
const byId=new Map(terms.map(t=>[t.id,t])),bySlug=new Map(terms.map(t=>[t.slug,t]));

/* ---------- search ---------- */
/* "w/cm", "W/CM" and "wcm" are one word; other marks split words */
const cut=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b([a-z]{1,2})\/([a-z]{1,3})\b/g,'$1$2').split(/[^a-z0-9]+/).filter(Boolean);
let index=null;
const plain=q=>{const w=cut(q);return terms.filter(t=>{const k=cut(t.term+' '+t.also);return w.every(x=>k.some(y=>x.length<2?y===x:y.startsWith(x)))}).map(t=>t.id)};
/* {ids, near}: near is true when only a spelling guess matched */
const find=q=>{const o={combineWith:'AND',prefix:w=>w.length>1},ids=index?index.search(q,o).map(r=>r.id):plain(q);if(ids.length||!index)return{ids,near:false};
 const fuzzy=w=>w.length<4?false:w.length<7?1:2,guess=p=>index.search(q,{combineWith:'AND',prefix:p,fuzzy}).slice(0,6).map(r=>r.id).sort((a,b)=>Math.abs(byId.get(a).term.length-q.length)-Math.abs(byId.get(b).term.length-q.length));let g=guess(false);if(!g.length)g=guess(o.prefix);return{ids:g,near:true}};
import(here+'vendor/minisearch.min.js').then(({default:M})=>{const x=new M({fields:['term','also'],tokenize:cut,searchOptions:{boost:{term:2}}});x.addAll(terms.map(({id,term,also})=>({id,term,also})));index=x;if($('otQ').value)draw()}).catch(()=>{});

/* ---------- the list ---------- */
/* one letter at a time, so nobody has to scroll past thousands of names; a search shows cards instead */
const groups=[...az.querySelectorAll('.az-s')].map(s=>({s,id:s.id,l:s.querySelector('h3').textContent,terms:terms.filter(t=>t.li.closest('.az-s')===s)})),rail=[...$('azRail').children];
let area=-1,state='',at=0,full=false;const hits=$('otHits');
if(!reduce.matches)import(here+'vendor/auto-animate.min.js').then(({default:auto})=>auto(hits,{duration:220})).catch(()=>{});
['All',...areas].forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-pressed',String(!i));const n=document.createElement('span');n.textContent=fmt(i?terms.filter(t=>t.a===i-1).length:terms.length);b.append(name,n);$('otChips').append(b);
 b.addEventListener('click',()=>{area=i-1;full=false;if(state&&!tally(state))state='';draw()})});
/* definition status: the key to the marks beside each term, and the filter for them */
const STATES=[['','All'],['defined','Defined'],['review','In review'],['requested','Needs a definition']];
const tally=s=>terms.filter(t=>(area<0||t.a===area)&&(!s||t.s===s)).length;
const keys=STATES.map(([s,name])=>{const b=document.createElement('button'),n=document.createElement('span');b.type='button';if(s){const d=document.createElement('i');d.className='ot-dot';d.dataset.s=s;d.setAttribute('aria-hidden','true');b.append(d)}b.append(name,n);$('otKey').append(b);b.addEventListener('click',()=>{state=s;full=false;draw()});return{s,b,n}});
const marks=()=>{[...$('otChips').children].forEach((x,i)=>x.setAttribute('aria-pressed',String(i===area+1)));keys.forEach(({s,b,n})=>{const c=tally(s);n.textContent=fmt(c);b.disabled=!c;b.setAttribute('aria-pressed',String(s===state))})};
const inArea=t=>(area<0||t.a===area)&&(!state||t.s===state);
const within=()=>[area<0?'':areas[area],state?STATES.find(x=>x[0]===state)[1].toLowerCase():''].filter(Boolean).join(', ');
const cards=new Map();
const card=t=>{if(cards.has(t.id))return cards.get(t.id);const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('b'),s=document.createElement('small'),i=document.createElement('i');a.href='#term-'+t.slug;b.textContent=t.term;a.append(b);if(t.also){const w=document.createElement('span');w.className='ot-al';w.textContent=t.also;a.append(w)}s.textContent=t.area;b.className='ot-m';b.dataset.s=t.s;i.textContent=t.s==='defined'?'Read the definition':t.s==='review'?'In review':'Help define';a.append(s,i);li.append(a);cards.set(t.id,li);return li};
function letters(){const n=groups.map(g=>g.terms.filter(inArea).length);if(!n[at])at=Math.max(0,n.findIndex(Boolean));
 const g=groups[at],on=g.terms.filter(inArea),cap=full?1/0:PAGE;
 groups.forEach((x,i)=>{x.s.classList.toggle('on',i===at);if(i===at)rail[i].setAttribute('aria-current','true');else rail[i].removeAttribute('aria-current');rail[i].classList.toggle('off',!n[i])});
 g.terms.forEach(t=>{t.li.hidden=!inArea(t)});on.forEach((t,i)=>{if(i>=cap)t.li.hidden=true});
 const next=groups.findIndex((x,i)=>i>at&&n[i]);$('azNext').hidden=next<0;if(next>=0){$('azNext').textContent='Go to '+groups[next].l;$('azNext').dataset.to=next}
 $('azMore').hidden=on.length<=cap;$('azMore').textContent=`Show all ${on.length} under ${g.l}`;$('azFoot').hidden=false;
 $('otCount').textContent=`${g.l}: ${on.length===1?'1 term':fmt(on.length)+' terms'}${within()?' ('+within()+')':''}`}
function go(i,focus){at=i;full=false;draw();if(!reduce.matches&&groups[at].s.animate)groups[at].s.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'});if(focus){az.scrollIntoView({block:'start',behavior:'instant'});const h=groups[at].s.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true})}}
function draw(){
 marks();
 const q=$('otQ').value.trim(),words=cut(q).length;az.hidden=!!words;
 if(!words){hits.replaceChildren();$('otNone').hidden=true;letters();return}
 const r=find(q),all=r.ids.map(i=>byId.get(i)),hit=all.filter(inArea),other=all.length-hit.length,n=hit.length;
 const want=hit.slice(0,CAP).map(card),keep=new Set(want);[...hits.children].forEach(c=>keep.has(c)||c.remove());want.forEach((c,i)=>{if(hits.children[i]!==c)hits.insertBefore(c,hits.children[i]||null)});
 $('otCount').textContent=!n?(other?`Nothing under ${within()}. ${fmt(other)} outside this filter.`:'No match.'):r.near?`No exact match. Did you mean ${n===1?'this':'one of these'}?`:n>CAP?`Showing the closest ${CAP} of ${fmt(n)} terms`:n===1?'1 term':n+' terms';
 $('otNone').hidden=!(!n&&!other||r.near);$('otNoneT').textContent=r.near?'Not what you meant?':'That term isn’t on the list yet.';$('otAdd').textContent=`Suggest “${q.slice(0,60)}”`}
$('otQ').addEventListener('input',draw);
$('azRail').addEventListener('click',e=>{const i=rail.indexOf(e.target.closest('a'));if(i<0)return;e.preventDefault();if(!rail[i].classList.contains('off'))go(i)});
$('azNext').addEventListener('click',()=>go(+$('azNext').dataset.to,true));
$('azMore').addEventListener('click',()=>{const g=groups[at].terms.filter(inArea);full=true;draw();g[PAGE].li.firstChild.focus({preventScroll:true})});

/* ---------- one term's card: opened from the list, a result or an address like /terms/#term-slump ---------- */
const dlg=$('otCard');let now=null,back=null;
function open(t,from){now=t;if(from)back=from;$('otCardT').textContent=t.term;$('otCardA').textContent=t.area;$('otCardW').textContent=t.also?'Also: '+t.also:'';$('otCardW').hidden=!t.also;$('otCardCopy').textContent='Copy link';
 const badge=$('otBadge'),dot=document.createElement('i'),d=$('otCardD');dot.className='ot-dot';dot.dataset.s=t.s;badge.replaceChildren(dot,STATES.find(x=>x[0]===t.s)[1]);
 const def=t.li.querySelector('.ot-def');d.className='ot-card-d'+(def?' is-def':'');
 if(def)d.replaceChildren(...def.cloneNode(true).childNodes);else{const s=document.createElement('span');s.textContent=t.s==='review'?'Someone has sent a definition and an editor is checking it. You can still add how your crew uses this word.':'Do you use this word? Tell us what it means on your job, in your lab or in your specifications.';d.replaceChildren(s)}
 $('otCardGo').textContent=t.s==='defined'?'Suggest a change':t.s==='review'?'Add what you know':'Help define it';
 const seen=new Set([t.id]),near=[];for(const w of cut(t.term).filter(w=>w.length>3).sort((a,b)=>b.length-a.length))for(const i of find(w).ids){if(near.length>4)break;if(!seen.has(i)){seen.add(i);near.push(byId.get(i))}}
 const box=$('otNear');box.replaceChildren();if(near.length){const h=document.createElement('span');h.textContent='Related words';box.append(h);near.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=x.term;b.addEventListener('click',()=>open(x));box.append(b)})}
 $('otPrev1').disabled=!t.n;$('otNext1').disabled=t.n===terms.length-1;history.replaceState(null,'','#term-'+t.slug);if(!dlg.open)dlg.showModal();else dlg.scrollTop=0;
 if(!reduce.matches&&dlg.animate)$('otCardT').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'})}
dlg.addEventListener('close',()=>{if(location.hash.startsWith('#term-'))history.replaceState(null,'',location.pathname+location.search);if(back&&back.isConnected)back.focus({preventScroll:true});back=null});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});$('otCardX').addEventListener('click',()=>dlg.close());
$('otPrev1').addEventListener('click',()=>open(terms[now.n-1]));$('otNext1').addEventListener('click',()=>open(terms[now.n+1]));
$('otCardGo').addEventListener('click',()=>{const t=now;back=null;dlg.close();start(t.term,t.s==='defined'?'Correction':'Definition',t)});
$('otCardCopy').addEventListener('click',async()=>{const u=location.origin+location.pathname+'#term-'+now.slug;try{await navigator.clipboard.writeText(u);$('otCardCopy').textContent='Link copied'}catch(e){$('otCardCopy').textContent=u}});
const pick=e=>{const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const t=bySlug.get(a.hash.slice(6));if(!t)return;e.preventDefault();open(t,a)};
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
 const v=id=>f(id).value.trim(),or=s=>s||'—',id=picked&&picked.term===v('term')?picked.id:'Unassigned',subject='OpenTerminology / '+v('kind')+': '+v('term');
 const lines=['Contribution: '+v('kind'),'Term: '+v('term'),'Term ID: '+id,'Email: '+v('email'),'Trade, region or language: '+or(v('trade')),'Source: '+or(v('source')),...(yes()?['Public credit: Yes','Credit name: '+v('cname'),'Credit trade or company: '+or(v('crole')),'Credit link: '+or(web(v('clink')))]:['Public credit: No']),'Consent (research-1): '+$('otConsentT').textContent.trim(),'','Message:',v('body')];
 OBform.general(copy?'copy':'send',form,subject,lines,out)}
form.addEventListener('submit',e=>{e.preventDefault();sendIt(false)});$('otCopy').addEventListener('click',()=>sendIt(true));

/* ---------- one word at a time ---------- */
const deck=[...terms].map(t=>[Math.random(),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(t=>t.term.length<26&&t.s==='requested').slice(0,60);let spot=0,left=reduce.matches?0:3,timer=0;
const flip=$('otWord').querySelector('.ot-flip'),show=()=>{const t=deck[spot];$('otWordT').textContent=t.term;$('otWordD').textContent=t.area};
const turn=()=>{if(!deck.length)return;spot=(spot+1)%deck.length;if(reduce.matches||!flip.animate){show();return}
 flip.animate([{transform:'none',opacity:1},{transform:'translateY(-14px) rotateX(50deg)',opacity:0}],{duration:170,easing:'ease-in'}).onfinish=()=>{show();flip.animate([{transform:'translateY(16px) rotateX(-50deg)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}};
const stop=()=>{clearInterval(timer);left=0};
if(deck.length){show();$('otWord').hidden=false}else left=0;if(left)timer=setInterval(()=>{turn();if(--left<=0)stop()},1450); /* three words, then it rests */
$('otWordNext').addEventListener('click',()=>{stop();flip.setAttribute('aria-live','polite');turn()});
$('otWordGo').addEventListener('click',e=>{e.preventDefault();stop();start(deck[spot].term,'Definition',deck[spot])});
$('otWord').addEventListener('pointerenter',stop);$('otWord').addEventListener('focusin',stop);

/* /terms/?show=needed&in=plant-silos-logistics opens the list already filtered */
const ask=new URLSearchParams(location.search),goTo=areas.findIndex(a=>a.toLowerCase().replace(/[^a-z0-9]+/g,'-')===ask.get('in'));area=goTo;
const show0={needed:'requested',review:'review',defined:'defined'}[ask.get('show')];if(show0&&tally(show0))state=show0;
$('otTools').hidden=false;form.hidden=false;$('otFallback').hidden=true;$('otAnswer').hidden=false;draw();fromUrl();
if((show0||goTo>=0)&&!location.hash)$('board').scrollIntoView({behavior:'instant',block:'start'});
})();
