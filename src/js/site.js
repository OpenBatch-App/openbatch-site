{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tag=k=>{const t=OB.tags[k];return `<span class="tag ${t[0]}">${t[1]}</span>`};
/* under-review marker: every "*" after a figure becomes a superscript star with screen-reader text */
const flg=x=>esc(x).replace(/\*/g,'<sup class="fl" aria-hidden="true">*</sup><span class="sr"> (under review)</span>');
const kv=x=>String(x).split('\n').map(line=>{const [a,b]=line.split('|');return flg(a)+(b?`<small>${esc(b)}</small>`:'')}).join('</b><b>');
const FLEG='<p class="flegend"><span class="fl" aria-hidden="true">*</span>Under review. The note beside the figure explains what we’re checking.</p>';
/* each page holds only its own sections, so fill a section only where it exists */
const BUILT='built' in document.documentElement.dataset;/* the build has already filled these in (tools/prerender.js) */
const put=(sel,html)=>{const e=$(sel);if(e&&!BUILT)e.innerHTML=html};
const toast=m=>{let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;clearTimeout(toast.h);toast.h=setTimeout(()=>t.remove(),4200)};
let DL=null;try{window.claude&&window.claude.use&&window.claude.use('downloads').then(d=>DL=d).catch(()=>{})}catch(e){}
async function give(name,data,type){
 const blob=new Blob([data],{type});
 if(DL){try{await DL.save({filename:name,data:blob});return}catch(e){if(e&&e.code==='declined')return}}
 try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Downloading '+name)}catch(e){toast('Download is not available in this preview.')}}

/* ---------- render shared content from OB ---------- */
const P=OB.phase1,C=OB.carbon;
/* in the order the concrete moves through them, with the same four verbs as the About page */
put('#csStrip',[['Amrize','Develop'],['BlendPlants','Make'],['GLY Construction','Place'],['Local 528','Finish']].map(([n,verb])=>{const c=OB.cornerstone.find(o=>o.name===n);return`<li><i class="puff" aria-hidden="true"></i><button class="stone" type="button" aria-pressed="false"><div class="lt${c.sq?' sq':''}"><img src="/${c.logo}" alt="${esc(c.name)}"></div><b>${verb}</b><span>${esc(c.short)}</span></button></li>`}).join(''));
/* Phase I at a glance: compressive strength first, with its chart; the other results as rows. Values are printed as reported, never animated. */
{const row=([k,i])=>`<li class="gl-row"><div class="gl-v"><b aria-describedby="kn${i}">${kv(k.v)}</b></div><div class="gl-d"><div class="l">${esc(k.l)}</div><div class="s" id="kn${i}">${flg(k.s)}${k.go?` <a href="${k.go[0]}">${esc(k.go[1])}</a>`:''}</div></div><div class="gl-t">${tag(k.t)}</div></li>`,
 all=P.kpis.map((k,i)=>[k,i]),st=all.filter(([,i])=>i===1),rest=all.filter(([,i])=>i!==1);
 put('#homeKpis',st.map(([k,i])=>`<div class="gl-st"><div class="gl-sx"><div class="gl-vs"><b aria-describedby="kn${i}">${kv(k.v)}</b></div><div class="l">${esc(k.l)}</div><div class="s" id="kn${i}">${flg(k.s)}${k.go?` <a href="${k.go[0]}">${esc(k.go[1])}</a>`:""}</div>${tag(k.t)}</div></div>`).join('')+`<ul class="gl-rows" aria-label="Other Phase I results">${rest.map(row).join('')}</ul>`)}
{const c=$('#rzChart'),s=$('.gl-st');if(c&&s&&!s.contains(c))s.append(c)}
{const Q=[['Constructability','Can crews place and finish it consistently?','Working time, finishing effort, joint timing and rework.'],['Performance','Does it meet the project requirements?','Strength at specified ages, durability and serviceability.'],['Economics','What does it cost to install?','Materials, delivery, crew hours, equipment, protection and production rate.'],['Carbon','What emissions are associated with the completed work?','Binder, concrete and installed pavement with declared boundaries.']];
 const card=(q,i)=>`<div class="n">Question ${i+1}</div><h3>${q[0]}</h3><div class="qq">${q[1]}</div><p>${q[2]}</p>`,qh=Q.map((q,i)=>`<div class="qc">${card(q,i)}</div>`).join('');
 /* on the home page each question has a film (questions-scene/scene.js) */
 const film=[['place','A trowel-finished concrete slab in a wooden form, with the extra concrete pushed off one end','We look at time, effort and rework, not only the result'],['load','A concrete slab on two supports carries three heavy weights','A project meets its requirements or it does not'],['cost','Six blocks stacked on a steel platform: materials, delivery, crew hours, equipment, protection and production rate','No installed-cost data has been collected yet'],['count','Three glass boundaries, one inside the other, for the binder, the concrete and the installed pavement, each filled with small balls','We say which boundary each figure uses. The balls are not amounts']];
 put('#q4Home',Q.map((q,i)=>`<li class="fq-i${i?'':' on'}" data-film="${film[i][0]}"><h3><button class="fq-q" type="button" aria-pressed="${!i}"><i>${q[0]}</i><b>${q[1]}</b></button></h3><p class="fq-d">${q[2]}</p><figure><div class="fq-pic"><img src="/questions-scene/drawn-${film[i][0]}.webp" width="960" height="672" loading="lazy" alt="Illustration: ${film[i][1]}">${i===1?'<button class="fq-what" type="button" hidden>What if it misses?</button>':''}${i===3?'<div class="fq-key"><span class="on">Binder</span><span class="on">Concrete</span><span class="on">Installed pavement</span></div>':''}</div><figcaption><p><span>${film[i][2]}</span><small>Illustration</small></p><button class="fq-play" type="button" hidden><svg width="14" height="14" viewBox="0 -1 14 15" aria-hidden="true"><path fill="currentColor"/></svg></button></figcaption></figure></li>`).join(''));put('#q4Con',qh)}
put('#reportedObs',P.observations.map(o=>`<div><b>${esc(o[0])}</b>${esc(o[1])}</div>`).join(''));
const measures=[
 ['1','Constructability','How well it works','Scored from Phase II','Phase I is the descriptive baseline. Local 528 and GLY scoring starts in Phase II.',true],
 ['2','Performance','Whether it meets requirements','3,110* / 4,050* psi','Reported at 28 and 59 days; no laboratory report on file yet for 59 days. 430 psi flexural from one 14-day beam; 0.022%* free shrinkage at 56 days.',false],
 ['3','Economics','What it costs to install','Documented in Phase II','Installed cost, production rates and labor will be documented.',true],
 ['4','Carbon','Its documented footprint','After reconciliation','Three-state accounting framework in place. Withdrawn estimate: 77.6%*, pending reconciliation of quantities, fiber use and benchmark.',true]];
const mHtml=measures.map(m=>`<div class="ms${m[5]?' pend':''}"><div class="n">Measure ${m[0]}</div><h3>${m[1]}</h3><div class="q">${m[2]}</div><div class="v">${flg(m[3])}</div><div class="c">${flg(m[4])}</div></div>`).join('');
put('#measuresCon',mHtml);
const REC_IDS={'Binder':'mixture','Fiber in the pavement':'fiber','Fresh slump':'fresh-tests'}; // rows the home page search links to
/* the record in five parts that fold; each part's line shows its main results */
const recRow=(r,i)=>`<tr${REC_IDS[r[0]]?` id="${REC_IDS[r[0]]}"`:''}><td>${esc(r[0])}</td><td class="val" aria-describedby="rn${i}">${r[1].split('\n').map(flg).join('<br>')}</td><td>${tag(r[2])}</td><td id="rn${i}">${flg(r[3])}</td></tr>`;
{const at=n=>P.record.findIndex(r=>r[0]===n),v=n=>flg(P.record[at(n)][1].split('\n')[0]);
const parts=[['Placement and production','Pavement area',()=>`${v('Pavement area')} · ${v('Production volume')}`],
 ['Mixture and fiber','Binder',()=>`${v('Binder')} · no chemical admixtures, as reported`],
 ['Fresh concrete and finishing','Fresh slump',()=>`Air ${v('Air content')} · broom finish at ${v('Broom finishing').toLowerCase()}`],
 ['Strength','Compressive strength, 7 days',()=>`${v('Compressive strength, 28 days')} at 28 days · ${v('Compressive strength, 59 days')} at 59 days`],
 ['Shrinkage, cracking and constructability','Linear shrinkage',()=>`${v('Linear shrinkage')} · visible cracks reported: ${v('Visible cracks reported')}`]];
put('#recParts',parts.map((p,k)=>{const a=at(p[1]),z=k+1<parts.length?at(parts[k+1][1]):P.record.length;
 return `<details class="rfold"${p[0]==='Strength'?' open':''}><summary><h3>${p[0]}</h3><span>${p[2]()}</span><small>${z-a} records</small></summary><div class="scroll"><table class="rtable"><caption class="sr">${p[0]}</caption><thead><tr><th>Measure</th><th>Result</th><th>Evidence</th><th>Source and notes</th></tr></thead><tbody>${P.record.slice(a,z).map((r,j)=>recRow(r,a+j)).join('')}</tbody></table></div></details>`}).join(''))}
put('#corrections',`<details class="rfold"><summary><h3>Corrections, conflicts and withdrawn figures</h3><span>Withdrawn: 4,505 psi and the ${flg(C.withdrawn[0])} carbon reduction</span><small>${P.corrections.length} entries</small></summary>${P.corrections.map(c=>`<div class="corr"><b><span class="wd">${esc(c[0])}</span>${flg(c[1])}</b> ${flg(c[2])}</div>`).join('')}</details>`);
/* timeline */
{const max=190,pc=m=>(m/max*100).toFixed(2)+'%';
 let h='<div class="ticks" aria-hidden="true">'+[0,30,60,90,120,150,180].map(m=>`<span style="left:${pc(m)}">${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}</span>`).join('')+'</div><div class="ax"></div>';
 h+=P.timeline.map(([l,a,b,k])=>{const left=a/max*100,w=Math.max((b-a)/max*100,.6);const right=left+w>62;return `<div class="row"><i class="${k}" style="left:${left.toFixed(2)}%;width:${w.toFixed(2)}%"></i><em style="${right?`right:${(100-left+1).toFixed(2)}%`:`left:${(left+w+1).toFixed(2)}%`}">${esc(l)}</em></div>`}).join('');
 put('#timeline',h)}
/* carbon */
put('#carbonHead',`<div class="corr" style="margin-top:16px"><b><span class="wd">Withdrawn estimate</span>${flg(C.withdrawn[0])} reduction.</b> ${esc(C.withdrawn[1])}</div><p style="margin-top:18px">${esc(C.method)}</p><div class="corr" style="margin-top:16px"><b>${flg(C.range.text)}</b>${esc(C.range.note)}</div><div class="corr" style="margin-top:16px"><b>${esc(C.status)}</b></div><details class="more"><summary>What we’ll confirm before publishing a comparison</summary><ul class="sm" style="padding-left:20px;margin:8px 0 0">${C.reconcile.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></details><p class="xs mut" style="margin-top:12px">${esc(C.benchmark)}. ${esc(C.notLCA)} Cement GWP factor (A1–A3) ${tag('epd')} EPD 607, 93.4 kg CO₂e/t for its declared product; match to the delivered binder is still open.</p>`);
/* library + quick view */
if($('#libTable')){const tb=$('#libTable tbody');let f='all';
 const draw=()=>{tb.innerHTML=OB.library.filter(r=>OB.releases[r[4]][0]==='pub').map(r=>{const rel=OB.releases[r[4]];return `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td><span class="rel ${rel[0]}">${rel[1]}</span> <button class="sbtn qvb" data-qv="${esc(r[0])}" type="button" aria-haspopup="dialog">Quick view</button></td></tr>`}).join('');
  tb.querySelectorAll('[data-qv]').forEach(b=>b.onclick=()=>quickView(b.dataset.qv,b))};
 const opts=[['all','All'],['pub','Public'],['rev','In review'],['res','Restricted'],['pen','Pending']];
 $('#libFilter').hidden=true;$('#libFilter').innerHTML=opts.map(([k,l])=>`<button class="chip" type="button" data-f="${k}" aria-pressed="${k==='all'}">${l}</button>`).join('');
 $$('#libFilter .chip').forEach(b=>b.onclick=()=>{f=b.dataset.f;$$('#libFilter .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});draw()}
const dlg=$('#qv');let qvFrom=null;
function quickView(id,from){const r=OB.library.find(x=>x[0]===id),v=OB.libView[id]||{};if(!r)return;qvFrom=from;const rel=OB.releases[r[4]];
 let body=`<p class="qv-sum">${esc(v.sum||'')}</p>`;
 if(v.facts&&v.facts.length)body+=`<dl class="qv-facts">${v.facts.map(([k,val,t])=>`<div><dt>${esc(k)}</dt><dd>${flg(val)}${t?' '+tag(t):''}</dd></div>`).join('')}</dl>`;
 if(v.dataset){
  body+=`<dl class="qv-facts">${P.kpis.map(k=>`<div><dt>${esc(k.l)}</dt><dd>${kv(k.v).replace(/<\/b><b>/g,' · ')} ${tag(k.t)}</dd></div>`).join('')}<div><dt>Carbon</dt><dd>${esc(C.status)} ${tag('open')}</dd></div><div><dt>Records</dt><dd>${P.record.length} Phase I measures · ${OB.library.length} library records · ${OB.revisions.length} revisions</dd></div></dl>`}
 if(v.photos)body+=`<div class="qv-ph">${[['pe-screeding.jpg','Placement and workmanship'],['pe-blendplant.jpg','On-site manufacturing'],['pe-finished.jpg','Curing under blankets']].map(([s,c])=>`<figure><img src="/img/${s}" alt="${c}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join('')}</div>`;
 body+=`<div class="qv-note"><span class="rel ${rel[0]}">${rel[1]}</span> ${esc(v.note||'')}</div>`;
 $('#qvBody').innerHTML=`<div class="qv-id">${esc(r[0])}</div><h2 id="qvTitle">${esc(r[1])}</h2><div class="qv-meta">${esc(r[2])} · ${esc(r[3])}</div>`+body;
 $('#qvActs').innerHTML=(r[4]==='pub'?`<button class="btn dark" type="button" id="qvDl">Download JSON</button>`:'')+(v.go?`<a class="btn line" href="${v.go[0]}" id="qvGo">${esc(v.go[1])}</a>`:'')+`<button class="btn line" type="button" id="qvClose2">Close</button>`;
 const d=$('#qvDl');d&&(d.onclick=dlData);const g=$('#qvGo');g&&(g.onclick=()=>closeQV(false));$('#qvClose2').onclick=()=>closeQV();
 if(dlg.showModal){dlg.showModal()}else dlg.setAttribute('open','');$('#qvX').focus()}
function closeQV(ret=true){if(dlg.open)dlg.close?dlg.close():dlg.removeAttribute('open');if(ret&&qvFrom&&document.body.contains(qvFrom))qvFrom.focus()}
$('#qvX').onclick=()=>closeQV();dlg.addEventListener('click',e=>{if(e.target===dlg)closeQV()});dlg.addEventListener('cancel',e=>{e.preventDefault();closeQV()});
function dlData(){give(`${OB.dataset.id}-rev${OB.dataset.revision}.json`,JSON.stringify(OB,null,2),'application/json')}
window.OBdl=dlData;
{const b=$('#dlData');if(b)b.onclick=dlData}
put('#dsMeta',`<b>${esc(OB.dataset.id)}</b> · revision ${esc(OB.dataset.revision)} · ${esc(OB.dataset.date)}<br><span class="mut">${esc(OB.dataset.owner)}</span>`);
put('#legend',['prim','epd','tp','rep','calc','obs','open'].map(k=>`<div>${tag(k)} ${esc(OB.tags[k][2])}</div>`).join(''));
{const row=r=>`<tr><td class="val">${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`;put('#revTable tbody',OB.revisions.slice(0,3).map(row).join(''));put('#revOld tbody',OB.revisions.slice(3).map(row).join(''));put('#revMore',`Show ${OB.revisions.length-3} earlier revisions`)}
put('#partBig',OB.cornerstone.map(c=>`<div class="part"><div class="lt big${c.sq?' sq':''}"><img src="/${c.logo}" alt="${esc(c.name)} logo"></div><b>${esc(c.name)}</b><p style="font-size:16px;color:var(--ink)">${esc(c.role)}</p></div>`).join(''));
put('#contrib',OB.contributors.map(([n,r])=>`<div>${esc(n)}${r?`<span>${esc(r)}</span>`:''}</div>`).join(''));

/* ---------- speaking inquiry: opens the visitor's email app, addressed to SPEAK_TO ---------- */
const SPEAK_TO=()=>OBaddr('g');
$$('[data-topic]').forEach(a=>a.addEventListener('click',()=>{const v=a.dataset.topic;setTimeout(()=>{$('#s-topic').value=v},0)}));
/* audience picker: shows one panel at a time and notes the choice on the inquiry form */
if($('#audience')){const chips=$$('.aud-chips .chip'),panels=$$('.aud-p');
 $('.aud-chips').hidden=false;panels.forEach(p=>p.hidden=true);
 chips.forEach((c,i)=>c.addEventListener('click',()=>{const on=c.getAttribute('aria-pressed')!=='true';
  chips.forEach((x,k)=>x.setAttribute('aria-pressed',on&&k===i));panels.forEach((p,k)=>p.hidden=!(on&&k===i));
  $('#s-aud').value=on?panels[i].dataset.aud:''}))}
const spkLines=()=>{const f=id=>$('#'+id).value.trim();const sel=$('#s-topic');const topic=sel.value?sel.options[sel.selectedIndex].text:'';
 return {subject:'Speaking inquiry: '+(f('s-org')||f('s-name')),lines:['Name: '+f('s-name'),'Organization: '+(f('s-org')||'—'),'Email: '+f('s-email'),'Event date: '+(f('s-date')||'—'),'Location: '+(f('s-loc')||'—'),'Audience: '+($('#s-aud').value||'—'),'Audience size: '+($('#s-size').value||'—'),'Format: '+($('#s-fmt').value||'—'),'Preferred topic: '+(topic||'—'),'','Message:',f('s-msg')]}};
if($('#spkForm')){
$('#spkForm').addEventListener('submit',e=>{e.preventDefault();const out=$('#spkOut');
 if(!OBform.check([['s-name',v=>v?'':'Please add your name.'],['s-email',OBform.emailErr],['s-msg',v=>v?'':'Please add a short message about your event.']],out))return;
 const d=spkLines();OBform.submit(e.target,SPEAK_TO(),d.subject,d.lines,out)});
$('#spkCopy').addEventListener('click',()=>{const d=spkLines();OBform.copyDraft(SPEAK_TO(),d.subject,d.lines,$('#spkOut'))});
}

/* ---------- device preview: tablet and phone render the live site in a sized frame ---------- */
(function(){
 if(window.name==='obpreview'){document.documentElement.classList.add('inpreview');return}
 const DEV={tablet:{w:820,h:1180,label:'Tablet · 820 × 1180'},phone:{w:390,h:844,label:'Phone · 390 × 844'}};
 const ov=$('#devPrev'),fr=$('#devFrame'),sc=$('#devScreen'),ifr=$('#devIframe');let cur='desktop',last=null;
 function fit(){if(cur==='desktop')return;const d=DEV[cur];const top=$('.devtop').offsetHeight;const pad=cur==='phone'?24:28;
  const s=Math.min(1,(innerWidth-40-pad)/d.w,(innerHeight-top-40-pad)/d.h);
  ifr.style.width=d.w+'px';ifr.style.height=d.h+'px';ifr.style.transform='scale('+s+')';sc.style.width=d.w*s+'px';sc.style.height=d.h*s+'px'}
 function set(dev){cur=dev;$$('[data-dev]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dev===dev)));
  if(dev==='desktop'){ov.hidden=true;document.body.style.overflow='';if(last)last.focus();return}
  if(ov.hidden)last=document.activeElement;
  const d=DEV[dev];$('#devLbl').textContent=d.label;fr.className='devframe '+dev;
  if(ifr.src!==location.href)ifr.src=location.href;
  ov.hidden=false;document.body.style.overflow='hidden';fit();$('#devX').focus()}
 $$('[data-dev]').forEach(b=>b.addEventListener('click',()=>set(b.dataset.dev)));
 $('#devX').addEventListener('click',()=>set('desktop'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden)set('desktop')});
 addEventListener('resize',fit);
})();

{const nv=document.querySelector('.nav');const onS=()=>nv&&nv.classList.toggle('scrolled',window.scrollY>8);window.addEventListener('scroll',onS,{passive:true});onS()}

/* scenes above a linked section can grow just after load, so keep it in place until the visitor moves or 3 s pass */
{const el=location.hash.length>1&&document.getElementById(location.hash.slice(1));
 if(el&&(performance.getEntriesByType('navigation')[0]||{type:'navigate'}).type==='navigate'){const ro=new ResizeObserver(()=>el.scrollIntoView({block:'start',behavior:'instant'})),ev=['wheel','touchstart','keydown','pointerdown'];
  const drop=()=>{ro.disconnect();clearTimeout(t);ev.forEach(n=>removeEventListener(n,drop))},t=setTimeout(drop,3000);
  ev.forEach(n=>addEventListener(n,drop,{passive:true}));ro.observe(document.getElementById('main'))}}

/* ---------- Field Record demo in the phone (wide screens; phones open it full screen) ---------- */
if($('#frPhone')){const ph=$('#frPhone'),links=$$('#frList a'),wide=matchMedia('(min-width:821px)');let fr=null,want='clock';
 const mark=()=>links.forEach(a=>{if(wide.matches&&a.dataset.fr===want)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
 const load=()=>{if(fr||!wide.matches)return;fr=document.createElement('iframe');fr.title='OpenBatch Field Record, working demo with sample data';fr.src='/field-app/?embed=1#/'+want;
  fr.addEventListener('load',()=>{fr.classList.add('on');try{const w=fr.contentWindow;w.addEventListener('hashchange',()=>{const t=w.location.hash.replace(/^#\/?/,'').split('?')[0];if(links.some(a=>a.dataset.fr===t)){want=t;mark()}})}catch(_){}});
  ph.querySelector('.fr-scr').appendChild(fr);mark()};
 mark();
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))load()},{rootMargin:'300px'});io.observe(ph);
 wide.addEventListener('change',()=>{if(wide.matches){io.unobserve(ph);io.observe(ph)}mark()});
 links.forEach(a=>a.addEventListener('click',e=>{if(!wide.matches||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();want=a.dataset.fr;if(!fr)load();else{try{{const l=fr.contentWindow.location;l.replace(l.href.split('#')[0]+'#/'+want)}}catch(_){fr.src='/field-app/?embed=1#/'+want}}mark()}))}

/* ---------- printable one-page overview ---------- */
{const OVERVIEW=`<div class="povw"><h1 style="font-size:20pt;margin:0 0 4pt">OpenBatch</h1><p style="margin:0 0 10pt"><b>Open science. Batch concrete anywhere.</b> · openbatch.app</p>
<p>OpenBatch brings crews, producers, engineers and researchers together to test emerging concrete technologies on working jobsites. We publish what worked, what fell short and what still needs testing.</p>
<h2 style="font-size:13pt;margin:12pt 0 4pt">Four questions we ask on every project</h2><table><tr><th>Constructability</th><td>Can crews place and finish it consistently?</td></tr><tr><th>Performance</th><td>Does it meet the project requirements?</td></tr><tr><th>Economics</th><td>What does it cost to install?</td></tr><tr><th>Carbon</th><td>What emissions are associated with the completed work?</td></tr></table>
<h2 style="font-size:13pt;margin:12pt 0 4pt">Point Edwards Place, Phase I · Woodway, Washington</h2><p>On October 2, 2026, the team mixed concrete beside the pour and placed 1,860 ft² of roadway pavement, nominal 5 in. Reported compressive strength: 1,470 psi at 7 days, 3,110 psi* at 28 days and 4,050 psi* at 59 days, against a 4,000 psi study target. Flexural strength: 430 psi at 14 days, one beam. Linear shrinkage: 0.022%* at 56 days, fiber-free prisms. Visible cracks reported: 0*.</p>
<h2 style="font-size:13pt;margin:12pt 0 4pt">Evidence limits</h2><p>* Under review. The lab’s cylinder report stays private until MTC approves publication; no laboratory report is on file yet for the 59-day result. Shrinkage readings and conditioning details are pending; the inspection date and area for the crack observation need confirmation. Withdrawn estimate: a 77.6% carbon reduction from an earlier 30 yd³ model; no current reduction has been established. Corrected: an earlier 4,505 psi figure was a transcription error.</p>
<h2 style="font-size:13pt;margin:12pt 0 4pt">Contact</h2><p>openbatch.app · Get Involved page: General and Technical inquiries</p></div>`;
 const pa=document.getElementById('printArea'),clear=()=>{delete pa.dataset.custom;pa.innerHTML=''};
 addEventListener('beforeprint',()=>{if(!pa.dataset.custom)pa.innerHTML=OVERVIEW});addEventListener('afterprint',clear);
 document.addEventListener('click',e=>{if(!e.target.closest('[data-print-ovw]'))return;clear();window.print()})}
{const nv=document.querySelector('.nav');const setH=()=>nv&&document.documentElement.style.setProperty('--navh',nv.offsetHeight+'px');setH();addEventListener('resize',setH)}
/* ---------- nav drawer ---------- */
const btn=$('#menuBtn'),dr=$('#drawer');
/* the open drawer fills only the space left under the header and scrolls inside it */
const fitDrawer=()=>{dr.style.maxHeight='';if(dr.classList.contains('open'))dr.style.maxHeight=Math.max(120,window.innerHeight-dr.getBoundingClientRect().top)+'px'};
btn.addEventListener('click',()=>{const o=dr.classList.toggle('open');btn.setAttribute('aria-expanded',o);dr.scrollTop=0;fitDrawer()});
window.addEventListener('resize',fitDrawer);window.addEventListener('scroll',fitDrawer,{passive:true});
dr.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{dr.classList.remove('open');btn.setAttribute('aria-expanded','false')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dr.classList.contains('open')){dr.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus()}});
/* Escape closes an open menu panel until the pointer or the Tab key leaves it */
{const dd=$$('.nav .dd');document.addEventListener('keydown',e=>{if(e.key==='Escape')dd.forEach(d=>{if(d.matches(':hover,:focus-within')){if(d.contains(document.activeElement))d.firstElementChild.focus();d.classList.add('shut')}})});
 dd.forEach(d=>{d.addEventListener('mouseleave',()=>d.classList.remove('shut'));d.addEventListener('focusout',e=>{if(!d.contains(e.relatedTarget))d.classList.remove('shut')})})}
/* a table that scrolls sideways can be reached and moved with the keyboard */
{const boxes=$$('.scroll').filter(b=>b.querySelector('table')),fit=()=>boxes.forEach(b=>{const on=b.scrollWidth>b.clientWidth+1;
  for(const [k,v] of [['tabindex','0'],['role','region'],['aria-label','Table, scrolls sideways']])on?b.setAttribute(k,v):b.removeAttribute(k)});
 if(document.documentElement.clientWidth){fit();addEventListener('resize',fit)}}
/* skip link: move focus to the main content without changing the address */
{const sk=document.querySelector('.skip');sk&&sk.addEventListener('click',e=>{e.preventDefault();const m=document.getElementById('main');m.focus();m.scrollIntoView({block:'start'})})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dr.classList.contains('open')){dr.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus()}});

/* ---------- inquiry forms: sent through the service in src/_data/inquiry.json; with no key there, each form builds an email draft instead ---------- */
/* contact addresses are kept in pieces so the full address is never in the page source */
const OBaddr=k=>{const u={g:[98,117,105,108,100],t:[116,101,99,104,110,105,99,97,108]}[k];return String.fromCharCode(...u,64)+['openbatch','app'].join('.')};
window.OBform=(()=>{
 const emailErr=v=>{if(!v)return 'Please add your email address.';const m=/^[^@\s]+@([^@\s]+)$/.exec(v);if(!m)return 'Enter a complete email address, like name@example.com.';
  if(!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i.test(m[1].replace(/\.$/,'')))return 'Check the part after the @. It should look like example.com.';return ''};
 function fieldErr(inp,msg){let e=inp.parentElement.querySelector('.ferr');if(!e){e=document.createElement('span');e.className='ferr';e.id=inp.id+'-err';inp.insertAdjacentElement('afterend',e)}
  e.textContent=msg||'';inp.setAttribute('aria-invalid',msg?'true':'false');if(msg)inp.setAttribute('aria-describedby',e.id);else inp.removeAttribute('aria-describedby')}
 function say(out,msg,err){out.innerHTML='';const d=document.createElement('div');d.className='out-msg'+(err?' err':'');d.textContent=msg;out.appendChild(d);return d}
 function check(rules,out){let first=null;rules.forEach(([id,fn])=>{const inp=document.getElementById(id);const m=fn(inp.value.trim());fieldErr(inp,m);if(m&&!first)first=inp});
  if(first){say(out,'Please fix the highlighted field'+(rules.filter(([id])=>document.getElementById(id).getAttribute('aria-invalid')==='true').length>1?'s':'')+'. Your entries are kept.',true);first.focus();return false}return true}
 const text=(to,subject,lines)=>['To: '+to,'Subject: '+subject,'',...lines].join('\n');
 async function copy(t){let ok=false;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(t);ok=true}}catch(e){}
  if(!ok){try{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='0';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){ok=false}}
  return ok}
 function manual(out,t){const ta=document.createElement('textarea');ta.className='copybox';ta.readOnly=true;ta.value=t;ta.setAttribute('aria-label','Inquiry text to copy');out.appendChild(ta);ta.focus();ta.select()}
 async function copyDraft(to,subject,lines,out,what='inquiry'){const t=text(to,subject,lines);if(await copy(t))say(out,what[0].toUpperCase()+what.slice(1)+' copied. Paste it into a new email to '+to+'.');else{say(out,'Copying isn’t available here. Select the text below and copy it, then paste it into an email to '+to+'.',true);manual(out,t)}}
 function open(to,subject,lines,out,cp='Copy inquiry'){const url='mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\r\n'));
  say(out,'Your email app should open with a draft to '+to+'. Review it and press Send there. If nothing opened, or you use webmail, choose '+cp+' and paste it into an email to '+to+'.');
  if(url.length>1800){const d=out.firstChild;d.textContent+=' Your message is long, so some email apps may shorten the draft. '+cp+' keeps the full text.'}
  OBform.last=url;location.href=url}
 /* sends the inquiry without leaving the page. Entries are cleared only after the service confirms; otherwise they stay and email is offered. */
 async function submit(form,to,subject,lines,out){const key=form.dataset.key,what=form.dataset.what||'inquiry';if(!key){open(to,subject,lines,out,form.dataset.copy);return}
  if(form.getAttribute('aria-busy')==='true')return;
  const cut=lines.indexOf('Message:'),data={access_key:key,subject,from_name:'OpenBatch website',botcheck:form.elements.botcheck.checked};
  lines.slice(0,cut).forEach(l=>{const i=l.indexOf(': ');if(i<0)return;const k=l.slice(0,i),v=l.slice(i+2);if(v!=='—')data[k==='Name'||k==='Email'?k.toLowerCase():k]=v});
  data.message=lines.slice(cut+1).join('\n');
  const btn=form.querySelector('[type=submit]'),label=btn.textContent;form.setAttribute('aria-busy','true');btn.disabled=true;btn.textContent='Sending…';say(out,'Sending your '+what+'…');
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),20000);let ok=false,busy=false;
  try{const r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:stop.signal});busy=r.status===429;ok=r.ok&&(await r.json()).success===true}catch(e){}
  clearTimeout(timer);form.removeAttribute('aria-busy');btn.disabled=false;btn.textContent=label;
  if(ok){form.reset();const d=say(out,form.dataset.sent||'Thank you. Your inquiry was sent, and we’ll reply to '+data.email+'.');d.tabIndex=-1;d.focus();return}
  const d=say(out,(busy?'The form is busy right now, so your '+what+' was not sent.':'We couldn’t confirm that your '+what+' was sent.')+' Your entries are kept. Try again, or send it from your own email.',true);
  const b=document.createElement('button');b.type='button';b.className='sbtn';b.textContent='Open email draft';b.addEventListener('click',()=>open(to,subject,lines,out,form.dataset.copy));d.append(document.createElement('br'),b)}
 /* email buttons: each address is put together only when a visitor clicks */
 const toast=document.getElementById('mailToast');let tt;
 const note=(m,keep)=>{toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),keep?9000:3200)};
 document.addEventListener('click',async e=>{const m=e.target.closest('[data-mail]'),c=e.target.closest('[data-copymail]');if(!m&&!c)return;
  const a=OBaddr(m?m.dataset.mail:c.dataset.copymail);
  if(m){const u='mailto:'+a+(m.dataset.subj?'?subject='+encodeURIComponent(m.dataset.subj):'');OBform.lastMail=u;note('Opening your email app. If nothing opens, '+(m.dataset.subj?'use Copy address on the Get Involved page.':'choose Copy address.'));location.href=u;return}
  if(await copy(a))note('Email address copied');else note('Copying isn’t available here. The address is '+a,true)});
 /* for a page's own script: sends or copies to the general inbox without handling the address */
 const general=(how,form,subject,lines,out)=>how==='copy'?copyDraft(OBaddr('g'),subject,lines,out,form.dataset.what):submit(form,OBaddr('g'),subject,lines,out);
 return {emailErr,check,open,submit,copyDraft,general}})();

const CAT=()=>{const s=$('#f-cat');return s.value?s.options[s.selectedIndex].text:''};
const joinLines=()=>{const f=id=>$('#'+id).value.trim();const tp=f('f-topic');return {subject:CAT()+(tp?' · '+tp:'')+': '+f('f-name')+(f('f-org')?' ('+f('f-org')+')':''),lines:['Inquiry: '+CAT(),...(tp?['Research topic: '+$('#f-topic').options[$('#f-topic').selectedIndex].text]:[]),'Name: '+f('f-name'),'Organization: '+(f('f-org')||'—'),'Email: '+f('f-email'),'Location: '+(f('f-loc')||'—'),'','Message:',f('f-msg')]}};
/* research inquiries go to the Technical inbox once it exists; until then everything goes to General */
const TECH_INBOX_READY=false;
const joinTo=()=>TECH_INBOX_READY&&(['data','technology'].includes($('#f-cat').value)||$('#f-topic').value)?OBaddr('t'):OBaddr('g');
if($('#joinForm')){
{const tsel=$('#f-topic');const R=OB.research;if(tsel.options.length<2)tsel.insertAdjacentHTML('beforeend',[...R.opportunities.map(o=>[o.id,o.title]),...R.questions.map(q=>[q.id,q.title])].map(([i,t])=>`<option value="${i}">${i} · ${t.replace(/[<>&"]/g,'')}</option>`).join(''))}
$('#joinForm').addEventListener('submit',e=>{e.preventDefault();const out=$('#formOut');
 if(!OBform.check([['f-cat',v=>v?'':'Please choose what you’d like to do.'],['f-name',v=>v?'':'Please add your name.'],['f-email',OBform.emailErr],['f-msg',v=>v?'':'Please add a short message.']],out))return;
 if($('#f-cat').value==='speaker'){}
 const d=joinLines();OBform.submit(e.target,joinTo(),d.subject,d.lines,out)});
$('#joinCopy').addEventListener('click',()=>{const d=joinLines();OBform.copyDraft(joinTo(),d.subject,d.lines,$('#formOut'))});
$('#f-cat').addEventListener('change',e=>{const out=$('#formOut');if(e.target.value==='speaker'){out.innerHTML='<div class="out-msg">For speaking requests, the <a href="/speaking/#invite">speaker invitation form</a> collects the event details. You can also continue here.</div>'}else if(out.querySelector('a[href="/speaking/#invite"]'))out.innerHTML=''});
/* a field shows only for the choices it helps with (data-for). A study that came with the link always shows. */
const fitForm=()=>{const v=$('#f-cat').value;$$('#joinForm [data-for]').forEach(l=>{const f=l.querySelector('select,input'),on=l.dataset.for.split(' ').includes(v)||(f.id==='f-topic'&&!!f.value&&!v);l.hidden=!on;if(!on)f.value=''})};
$('#f-cat').addEventListener('change',fitForm);$('#joinForm').addEventListener('reset',()=>setTimeout(fitForm));
/* some choices get a short prompt for what to write */
$('#f-cat').addEventListener('change',e=>{$('#f-msg').placeholder={grants:'What you’ve worked on, the part you’d like to help with, and about how much time you have',materials:'What the material is, where it’s made, what it would do in concrete and which test reports exist','epd-help':'The product, who is asking for the EPD, and whether you need to find, read or prepare one',scm:'What the material is, where it’s made, which lab tests you have, how much you could supply and what you want to learn from a pour','scm-host':'What you’re placing, where and when, how much concrete, and who decides on the mix'}[e.target.value]||''});
/* a choice on this page fills in the form below without reloading, so nothing already typed is lost */
document.querySelectorAll('a[data-cat]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;const s=$('#f-cat');if(![...s.options].some(o=>o.value===a.dataset.cat))return;e.preventDefault();s.value=a.dataset.cat;s.dispatchEvent(new Event('change'));$('#joinForm').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});s.focus({preventScroll:true})}));
/* preselect the inquiry category from links like /get-involved/?for=phase2#join, and the study from &ref=OB-RQ-001 */
const ask=new URLSearchParams(location.search),sel=$('#f-cat'),ts=$('#f-topic');
if([...sel.options].some(o=>o.value&&o.value===ask.get('for'))){sel.value=ask.get('for');sel.dispatchEvent(new Event('change'))}
if([...ts.options].some(o=>o.value&&o.value===ask.get('ref')))ts.value=ask.get('ref');
/* an idea picked on /widgets/ starts the message; it is kept in this tab only, never in the address */
try{const w=sessionStorage.getItem('obIdea'),m=$('#f-msg');if(w&&ask.get('for')==='general'){sessionStorage.removeItem('obIdea');if(!m.value)m.value='Widget idea: '+w+'\n\nHow we work it out now: '}}catch{}
if(BUILT)fitForm();/* not during the build, so the page without JavaScript shows every field */
}
window.OBkit={$,$$,esc,toast,give};
}

/* ---------- the introduction film: a large play button over the browser's own player ---------- */
document.querySelectorAll('.film').forEach(f=>{const v=f.querySelector('video'),b=f.querySelector('.film-play');if(!v||!b)return;b.hidden=false;v.controls=false;
b.addEventListener('click',()=>{v.play().catch(()=>{});v.focus()});v.addEventListener('play',()=>{b.hidden=true;v.controls=true;document.querySelectorAll('.film video').forEach(o=>o!==v&&o.pause())});v.addEventListener('ended',()=>{b.hidden=false})});

/* ---------- "On this page" bar: marks the section being read. Idea from the in-page navigation in the U.S. Web Design System (public domain). ---------- */
{const bar=document.querySelector('.jump .in');if(bar&&'IntersectionObserver'in window){
const links=[...bar.querySelectorAll('a')],at=new Map(links.map(a=>[document.getElementById(a.hash.slice(1)),a])),seen=new Set();let now=null;
const io=new IntersectionObserver(es=>{es.forEach(e=>seen[e.isIntersecting?'add':'delete'](e.target));
 const a=at.get([...at.keys()].find(s=>seen.has(s)))||null;if(a===now)return;if(now)now.removeAttribute('aria-current');now=a;if(!a)return;
 a.setAttribute('aria-current','location');bar.scrollLeft=a.offsetLeft-bar.offsetLeft-24},{rootMargin:'-30% 0px -69% 0px'});
at.forEach((a,s)=>s&&io.observe(s))}}
/* a link to something inside a folded part opens it first; printing opens every part */
{const show=h=>{const e=h.length>1&&document.getElementById(h.slice(1));let d=e&&e.closest('main details'),shut=false;for(;d;d=d.parentElement.closest('details'))if(!d.open)d.open=shut=true;if(shut)e.scrollIntoView()};
const first=location.hash;show(first);if(first)addEventListener('load',()=>{const e=document.getElementById(first.slice(1));if(e&&e.closest('main details'))e.scrollIntoView()},{once:true});addEventListener('hashchange',()=>show(location.hash));
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(a&&a.pathname===location.pathname)setTimeout(show,0,a.hash)});
let shut=[];addEventListener('beforeprint',()=>{shut=[...document.querySelectorAll('main details:not([open])')];shut.forEach(d=>{d.open=true})});addEventListener('afterprint',()=>shut.forEach(d=>{d.open=false}))}
/* the section's row of pills starts with this page's pill in sight, and fades where there is more to the side */
{const r=document.querySelector('.rsub .in'),a=r&&r.querySelector('[aria-current]');if(a){r.scrollLeft=a.offsetLeft-r.offsetLeft-(r.clientWidth-a.offsetWidth)/2;const ends=()=>{r.classList.toggle('l',r.scrollLeft>4);r.classList.toggle('r',r.scrollLeft+r.clientWidth<r.scrollWidth-4)};ends();r.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends)}}
/* the footer lists don't fold on computers, so their headings aren't stops for the Tab key there */
{const f=document.querySelector('.fmenu'),wide=window.matchMedia('(min-width:641px)'),stops=()=>f.querySelectorAll('summary').forEach(s=>wide.matches&&f.dataset.lists!=='always'?s.tabIndex=-1:s.removeAttribute('tabindex'));
if(f){stops();wide.addEventListener('change',stops)}}
