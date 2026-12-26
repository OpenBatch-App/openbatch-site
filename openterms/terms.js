/* /terms/: OpenTerms. Search, the discipline buttons, the word card and the contribution form.
   The list is in the page as plain HTML and works without this script. Search is MiniSearch (vendor/): partial words always
   match, and a misspelling is tried only when nothing else does. If it can't load, a plain match takes over. Nothing typed in the
   search box is stored or sent. The form is delivered by OBform in src/js/site.js. */
(()=>{
const $=id=>document.getElementById(id),list=$('otList'),form=$('otForm');if(!list||!form||!window.OBform||!OBform.general)return;
const here=document.currentScript.src.replace(/[^/]*$/,''),reduce=matchMedia('(prefers-reduced-motion: reduce)'),FIRST=18;
const terms=[...list.querySelectorAll('li[data-id]')].map((li,n)=>({li,n,id:li.dataset.id,term:li.querySelector('b').textContent,area:li.dataset.area,also:li.dataset.words||''}));
const byId=new Map(terms.map(t=>[t.id,t]));

/* ---------- search ---------- */
/* "w/cm", "W/CM" and "wcm" are one word; other marks split words */
const cut=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b([a-z]{1,2})\/([a-z]{1,3})\b/g,'$1$2').split(/[^a-z0-9]+/).filter(Boolean);
let index=null;
const plain=q=>{const w=cut(q);return terms.filter(t=>{const k=cut(t.term+' '+t.also);return w.every(x=>k.some(y=>x.length<3?y===x:y.startsWith(x)))}).map(t=>t.id)};
/* → {ids, near}: near is true when only a spelling guess matched */
const find=q=>{const ids=index?index.search(q,{combineWith:'AND',prefix:w=>w.length>2}).map(r=>r.id):plain(q);if(ids.length||!index)return{ids,near:false};
 return{ids:index.search(q,{combineWith:'AND',prefix:w=>w.length>2,fuzzy:w=>w.length>3?.3:false}).slice(0,6).map(r=>r.id),near:true}};
import(here+'vendor/minisearch.min.js').then(({default:M})=>{index=new M({fields:['term','also'],tokenize:cut,searchOptions:{boost:{term:2}}});index.addAll(terms.map(({id,term,also})=>({id,term,also})));if($('otQ').value)draw()}).catch(()=>{});

/* ---------- the board ---------- */
let area='',all=false;
const areas=[...new Set(terms.map(t=>t.area))].sort();
$('otChips').innerHTML='';
['',...areas].forEach(a=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.area=a;b.setAttribute('aria-pressed',String(!a));b.append(a||'All');const n=document.createElement('span');n.textContent=a?terms.filter(t=>t.area===a).length:terms.length;b.append(n);$('otChips').append(b);
 b.addEventListener('click',()=>{area=a;all=false;$('otChips').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()})});
function draw(){
 const q=$('otQ').value.trim(),words=cut(q).length,r=words?find(q):{ids:terms.map(t=>t.id),near:false};
 const hit=r.ids.map(i=>byId.get(i)).filter(t=>!area||t.area===area),other=words?r.ids.length-hit.length:0,short=!words&&!area&&!all&&hit.length>FIRST;
 terms.forEach(t=>{t.li.hidden=true});(words?hit:[...hit].sort((a,b)=>a.n-b.n)).forEach((t,i)=>{t.li.hidden=short&&i>=FIRST;list.append(t.li)});
 const n=hit.length,s=n===1?'1 request':n+' requests';
 $('otCount').textContent=!n?(other?`Nothing in ${area}. ${other} in other disciplines.`:q&&!words?'Type a word or an abbreviation.':'No match.'):r.near?`No exact match. Did you mean ${n===1?'this':'one of these'}?`:short?`Showing ${FIRST} of ${s}`:words||area?s:'All '+s;
 $('otMore').hidden=!short;$('otMore').textContent=`Show all ${hit.length} terms`;
 $('otNone').hidden=!(words&&(!n&&!other||r.near));$('otAdd').textContent=`Suggest “${q.slice(0,60)}”`;
}
$('otQ').addEventListener('input',draw);
$('otMore').addEventListener('click',()=>{all=true;draw();terms[FIRST].li.querySelector('a').focus({preventScroll:true})});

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
function suggest(){like.innerHTML='';const q=f('term').value.trim();if(picked){like.append('Adding to the request for ');const b=document.createElement('b');b.textContent=picked.term;like.append(b,' ('+picked.area+').');return}
 if(f('kind').value==='Volunteer to review'||q.length<3)return;const m=find(q).ids.slice(0,3).map(i=>byId.get(i));if(!m.length)return;
 like.append('Already on the board: ');m.forEach(t=>{const b=document.createElement('button');b.type='button';b.className='sbtn';b.textContent=t.term;b.addEventListener('click',()=>{picked=t;f('term').value=t.term;if(f('kind').value==='New term')f('kind').value='Definition';suggest();f('body').focus()});like.append(b)});
 const s=document.createElement('span');s.textContent='If you mean something different, keep going.';like.append(s)}
let wait=0;f('term').addEventListener('input',()=>{if(picked&&f('term').value.trim()!==picked.term)picked=null;clearTimeout(wait);wait=setTimeout(suggest,250)});
f('kind').addEventListener('change',()=>{label();suggest()});
list.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const t=byId.get(a.parentNode.dataset.id);start(t.term,'Definition',t)});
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
function go(copy){if(!OBform.check(need,out))return;
 const v=id=>f(id).value.trim(),or=s=>s||'—',id=picked&&picked.term===v('term')?picked.id:'Unassigned',subject='OpenTerms / '+v('kind')+': '+v('term');
 const lines=['Contribution: '+v('kind'),'Term: '+v('term'),'Term ID: '+id,'Email: '+v('email'),'Trade, region or language: '+or(v('trade')),'Source: '+or(v('source')),...(yes()?['Public credit: Yes','Credit name: '+v('cname'),'Credit trade or company: '+or(v('crole')),'Credit link: '+or(web(v('clink')))]:['Public credit: No']),'Consent (research-1): '+$('otConsentT').textContent.trim(),'','Message:',v('body')];
 OBform.general(copy?'copy':'send',form,subject,lines,out)}
form.addEventListener('submit',e=>{e.preventDefault();go(false)});$('otCopy').addEventListener('click',()=>go(true));

/* ---------- one word at a time ---------- */
const deck=[...terms].map(t=>[Math.random(),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(t=>t.term.length<26);let at=0,left=reduce.matches?0:3,timer=0;
const flip=$('otWord').querySelector('.ot-flip'),show=()=>{const t=deck[at];$('otWordT').textContent=t.term;$('otWordD').textContent=t.area};
const next=()=>{at=(at+1)%deck.length;if(reduce.matches||!flip.animate){show();return}
 flip.animate([{transform:'none',opacity:1},{transform:'translateY(-14px) rotateX(50deg)',opacity:0}],{duration:170,easing:'ease-in'}).onfinish=()=>{show();flip.animate([{transform:'translateY(16px) rotateX(-50deg)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}};
const stop=()=>{clearInterval(timer);left=0};
show();$('otWord').hidden=false;if(left)timer=setInterval(()=>{next();if(--left<=0)stop()},1450); /* three words, then it rests */
$('otWordNext').addEventListener('click',()=>{stop();flip.setAttribute('aria-live','polite');next()});
$('otWordGo').addEventListener('click',e=>{e.preventDefault();stop();start(deck[at].term,'Definition',deck[at])});
$('otWord').addEventListener('pointerenter',stop);$('otWord').addEventListener('focusin',stop);

$('otTools').hidden=false;form.hidden=false;$('otFallback').hidden=true;$('otAnswer').hidden=false;draw();
})();
