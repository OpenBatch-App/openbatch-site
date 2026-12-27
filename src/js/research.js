/* ---------- Research Programs views ---------- */
{
const R=OB.research,RES=OB.phase1.results;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const flg=x=>esc(x).replace(/\*/g,'<sup class="fl" aria-hidden="true">*</sup><span class="sr"> (under review)</span>');
const LIB=()=>window.OBLIB||[];const lib=id=>LIB().find(r=>r.id===id);
const libHref=id=>'/research/library/'+encodeURIComponent(id)+'/';
const M=id=>RES.find(r=>r.id===id);
const n=v=>Number(v).toLocaleString('en-US');
/* one formatter for every place a measurement is shown */
function fmt(id){const r=M(id);if(!r)return 'Not recorded';const s=r.status==='under review'?'*':'';
 if(r.measure.startsWith('Compressive'))return `${n(r.value)} psi${s} at ${r.age_days} days`;
 if(r.id==='volume')return `${r.value_min}–${r.value_max} yd³${s} reported`;
 if(r.id==='shrinkage')return `${r.value}%${s}`;
 if(r.id==='cracks')return `${r.value} visible cracks reported${s}`;
 return `${r.value} ${r.unit}${s}`}
const fill=t=>String(t).replace(/\{([\w-]+)\}/g,(_,k)=>fmt(k));
const Q=R.questions,byQ=Object.fromEntries(Q.map(q=>[q.id,q]));
const T=Object.fromEntries(R.topics.map(t=>[t[0],t]));
const reviewed=d=>d?esc(d):'Date unconfirmed';
const qHref=id=>'/research/questions/'+id+'/';
const stageTag=k=>`<span class="rstage">${esc(R.stages[k]||k)}</span>`;
const verTag=k=>`<span class="rver ${k}">${flg(R.verification[k]||k)}</span>`;
const crumb=a=>`<nav class="rcrumb" aria-label="Breadcrumb"><ol>${a.map(([h,l],i)=>i<a.length-1?`<li><a href="${h}">${esc(l)}</a></li>`:`<li aria-current="page">${esc(l)}</li>`).join('')}</ol></nav>`;
const SUB=[['/research/','Overview','overview'],['/research/programs/','Programs','programs'],['/research/questions/','OpenQuestions','questions'],['/research/binders/','Binders','binders'],['/research/library/','OpenLibrary','library'],['/research/publications/','Publications','publications']];
const subnav=cur=>`<nav class="rsub" aria-label="Research sections"><div class="in">${SUB.map(([h,l,k])=>`<a href="${h}"${k===cur?' aria-current="page"':''}>${l}</a>`).join('')}</div></nav>`;
window.OBRPsub=subnav;
const legend=`<p class="flegend"><span class="fl" aria-hidden="true">*</span>Under review. The note beside each figure explains what we’re checking.</p>`;
const libLink=id=>{const r=lib(id);return r?`<li><a href="${libHref(id)}">${esc(r.t)}</a> <span class="xs mut">${esc(id)} · ${esc((window.OBavail?window.OBavail(r)[1]:''))}</span></li>`:''};
const qLink=id=>byQ[id]?`<li><a href="${qHref(id)}">${esc(byQ[id].title)}</a> <span class="xs mut">${id}</span></li>`:'';
/* reverse links: which questions each library record informs */
const informs=id=>Q.filter(q=>(q.related||[]).includes(id)||(id==='OB-DS-PE1'&&q.measurementRefs));
window.OBRP={informs,qHref,fmt};

/* ---- dashboard ---- */
const parseQ=s=>Object.fromEntries(new URLSearchParams(s||''));
function dashHTML(scope,f){
 const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${k}"${v===k?' selected':''}>${esc(l)}</option>`).join('');
 return `<div class="dash" id="rpDash" data-scope="${scope}">
  <div class="dtools">
   <label class="dsearch">Search the questions<input type="search" id="dQ" value="${esc(f.q||'')}" autocomplete="off"></label>
   <label>Topic<select id="dTopic"><option value="">All topics</option>${R.topics.map(t=>`<option value="${t[0]}"${f.topic===t[0]?' selected':''}>${esc(t[1])}</option>`).join('')}</select></label>
   <label>Stage<select id="dStage"><option value="">All stages</option>${opt(R.stages,f.stage)}</select></label>
   <label>Project<select id="dProj"><option value="">All projects</option>${opt(R.projects,f.project)}</select></label>
   <label>Binder<select id="dBind"><option value="">All binders</option>${R.binders.map(b=>`<option value="${b.id}"${f.binder===b.id?' selected':''}>${esc(b.title)}</option>`).join('')}</select></label>
  </div>
  <div class="dstat"><p id="dCount" role="status" aria-live="polite"></p><button class="sbtn" type="button" id="dClear" hidden>Clear filters</button></div>
  ${legend}
  <table class="rtable dtab"><thead><tr><th scope="col">Research question</th><th scope="col">Current finding or plan</th><th scope="col">Stage</th><th scope="col">Evidence status</th><th scope="col">Last reviewed</th><th scope="col"><span class="sr">Details</span></th></tr></thead><tbody id="dBody"></tbody></table>
 </div>`}
function drawDash(){const box=$('#rpDash');if(!box)return;
 const f={q:$('#dQ').value.trim(),topic:$('#dTopic').value,stage:$('#dStage').value,project:$('#dProj').value,binder:$('#dBind').value};
 const q=f.q.toLowerCase();
 const rows=Q.filter(x=>(!f.topic||x.topics.includes(f.topic))&&(!f.stage||x.stage===f.stage)&&(!f.project||x.project===f.project)&&(!f.binder||x.binderIds.includes(f.binder))&&(!q||[x.id,x.title,fill(x.display),x.answer,x.check,...x.topics.map(t=>T[t][1])].join(' ').toLowerCase().includes(q)));
 $('#dBody').innerHTML=rows.length?rows.map(x=>`<tr><td data-l="Question"><span class="xs mut">${x.id}</span><br><a href="${qHref(x.id)}"><b>${esc(x.title)}</b></a><br><span class="xs mut">${x.topics.map(t=>esc(T[t][1])).join(' · ')}</span></td><td data-l="Current finding or plan">${flg(fill(x.display))}<div class="xs mut dnote">${flg(x.check)}</div></td><td data-l="Stage">${stageTag(x.stage)}</td><td data-l="Evidence status">${verTag(x.verification)}<div class="xs mut">${esc(R.evidence[x.evidence])}</div></td><td data-l="Last reviewed">${reviewed(x.lastReviewed)}</td><td data-l=""><a class="dgo" href="${qHref(x.id)}">View details<span class="sr">: ${esc(x.title)}</span></a></td></tr>`).join(''):`<tr><td colspan="6" class="dnone">No questions match these filters. <button class="sbtn" type="button" data-dclear>Clear filters</button></td></tr>`;
 const active=Object.values(f).some(Boolean);
 $('#dCount').textContent=`${rows.length} of ${Q.length} research questions shown`;$('#dClear').hidden=!active;
 /* keep filter state in the address so Back and refresh restore it */
 const qs=new URLSearchParams(Object.entries(f).filter(([,v])=>v)).toString(),want=qs?'?'+qs:'';
 if(want!==location.search)history.replaceState(null,'',location.pathname+want+location.hash);
 $$('.rtopic').forEach(d=>d.classList.toggle('sel',d.dataset.t===f.topic))}
function wireDash(){if(!$('#rpDash'))return;
 /* filters can come from the address, as in /research/questions/?topic=cold */
 {const f=parseQ(location.search);[['#dQ','q'],['#dTopic','topic'],['#dStage','stage'],['#dProj','project'],['#dBind','binder']].forEach(([s,k])=>{if(f[k])$(s).value=f[k]})}
 $('#dQ').addEventListener('input',drawDash);['#dTopic','#dStage','#dProj','#dBind'].forEach(s=>$(s).addEventListener('change',drawDash));
 const clr=()=>{$('#dQ').value='';['#dTopic','#dStage','#dProj','#dBind'].forEach(s=>$(s).value='');drawDash();$('#dQ').focus()};
 $('#dClear').onclick=clr;$('#rpDash').addEventListener('click',e=>{if(e.target.closest('[data-dclear]'))clr()});drawDash()}

/* ---- strength chart for OB-RQ-002, drawn from the dataset ---- */
function strengthChart(){const pts=['strength-day-7','strength-day-14-b','strength-day-28','strength-day-59'].map(M).filter(Boolean);
 const W=560,H=300,L0=62,R0=24,T0=24,B0=46,xmax=63,ymax=5000;const X=d=>L0+(W-L0-R0)*d/xmax,Y=v=>T0+(H-T0-B0)*(1-v/ymax);
 const grid=[0,1000,2000,3000,4000,5000].map(v=>`<path d="M${L0} ${Y(v)}H${W-R0}" stroke="var(--line)"/><text x="${L0-8}" y="${Y(v)+4}" text-anchor="end">${n(v)}</text>`).join('');
 const xt=[0,7,14,28,59].map(d=>`<text x="${X(d)}" y="${H-B0+18}" text-anchor="middle">${d}</text>`).join('');
 const line=pts.map((p,i)=>(i?'L':'M')+X(p.age_days)+' '+Y(p.value)).join(' ');
 const dots=pts.map(p=>`<circle cx="${X(p.age_days)}" cy="${Y(p.value)}" r="5.5" fill="var(--forest)"/><text x="${X(p.age_days)}" y="${Y(p.value)-12}" text-anchor="middle" font-weight="700" fill="var(--ink)">${n(p.value)}${p.status==='under review'?'*':''}</text>`).join('');
 return `<figure class="rqchart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="rqcT rqcD"><title id="rqcT">Reported compressive strength by actual test age</title><desc id="rqcD">${pts.map(p=>n(p.value)+' psi at '+p.age_days+' days').join(', ')}. Study target 4,000 psi.</desc>
  <g font-size="12" fill="var(--mut)" font-family="Noto Sans,Arial,sans-serif">${grid}${xt}<text x="${(W+L0)/2}" y="${H-8}" text-anchor="middle">Actual test age, days</text><text transform="translate(16 ${(H-B0+T0)/2}) rotate(-90)" text-anchor="middle">psi</text></g>
  <path d="M${L0} ${Y(4000)}H${W-R0}" stroke="var(--amb)" stroke-dasharray="6 5" stroke-width="2"/><text x="${L0+6}" y="${Y(4000)-7}" font-size="12" fill="var(--amb)" font-family="Noto Sans,Arial,sans-serif">4,000 psi study target (reference)</text>
  <path class="cline" d="${line}" fill="none" stroke="var(--forest)" stroke-width="3"/><g font-size="13" font-family="Noto Sans,Arial,sans-serif">${dots}</g></svg>
  <figcaption class="sm mut">Straight lines join reported tests and imply no values between them. * Under review: the lab’s report stays private until MTC approves publication, and no laboratory report is on file yet for 59 days.</figcaption></figure>
  <div class="scroll"><table class="rtable"><caption class="sr">Strength data behind the chart</caption><thead><tr><th scope="col">Age (days)</th><th scope="col">Reported strength</th><th scope="col">Status</th><th scope="col">Source and note</th></tr></thead><tbody>${RES.filter(r=>r.measure==='Compressive strength').map(r=>`<tr><td>${r.age_days}</td><td>${n(r.value)} psi${r.status==='under review'?'<sup class="fl" aria-hidden="true">*</sup>':''}</td><td>${esc(r.status)}</td><td>${esc(r.source)}. ${esc(r.note)}.</td></tr>`).join('')}</tbody></table></div>
  <p class="sm"><a href="${libHref('VIS-27R')}">Graphic 27R</a> · <a href="${libHref('OB-DS-PE1')}">Project dataset (JSON)</a></p>`}

/* ---- views ---- */
const prog=R.programs[0];
function vPrograms(){
 return `${subnav('programs')}<section class="hero rhero"><div class="pad"><div class="in">${crumb([['/research/','Research'],['','Programs']])}
  <div class="eyebrow">Research Programs</div><h1 id="rpH" tabindex="-1">Discover. Validate. Share.</h1>
  <p class="lede">OpenBatch starts with a question crews and engineers encounter on a job. We review the research, document what happens during placement and share the results, including the questions still open.</p></div></div></section>
 <section class="band"><div class="in"><ol class="dvs">
  <li><b>Discover</b><p>Find published research, material profiles and gaps in the evidence.</p><a href="/research/library/">OpenLibrary →</a></li>
  <li><b>Validate</b><p>Follow a question through laboratory trials and field placements.</p><a href="/field/">Point Edwards →</a></li>
  <li><b>Share</b><p>Read the findings, examine the methods or contribute data.</p><a href="/research/publications/">Publications</a> · <a href="/research/opportunities/">Opportunities →</a></li></ol>
  <article class="pfeat"><img src="/${prog.photo[0]}" alt="${esc(prog.photo[1])}" loading="lazy"><div><span class="rstage">${esc(prog.status)}</span><h2>${esc(prog.title)}</h2><p>${esc(prog.short)} ${Q.length} research questions, one binder profile and one proposed study.</p><p class="xs mut">${esc(prog.photo[2])}</p><a class="btn dark" href="/research/programs/${prog.id}/">Explore program</a></div></article>
  <h2 style="margin-top:44px">Related research themes</h2><p class="sm mut">Each theme opens the matching questions. A theme gets its own program page only when it has a documented scope, a responsible lead and substantive material.</p>
  <div class="themes">${R.themes.map(([t,tp,d])=>`<a class="rcard" href="/research/questions/?topic=${tp[0]}"><h3>${esc(t)}</h3><p>${esc(d)}</p><span class="rmeta">${Q.filter(q=>q.topics.some(x=>tp.includes(x))).length} questions</span></a>`).join('')}</div>
 </div></section>`}
function vProgram(anchor){const f={};
 return `${subnav('programs')}<section class="hero rhero"><div class="pad"><div class="in">${crumb([['/research/','Research'],['/research/programs/','Programs'],['',prog.title]])}
  <div class="fhero"><div><span class="rstage on-dark">${esc(prog.status)}</span><h1 id="rpH" tabindex="-1" style="margin-top:12px">${esc(prog.title)}</h1><p class="lede">${esc(prog.intro)}</p><p class="xs" style="opacity:.8">${esc(prog.statusNote)}</p>
   <div class="cta"><a class="btn lime" href="/research/programs/${prog.id}/#dashboard">Explore the questions</a><a class="btn line" href="/field/">View Point Edwards</a></div></div>
   <figure class="rphoto"><img src="/${prog.photo[0]}" alt="${esc(prog.photo[1])}"><figcaption>${esc(prog.photo[2])}</figcaption></figure></div></div></div></section>
 <section class="band"><div class="in"><h2>What we have learned</h2>${legend}
  <p class="strsum">The team placed 1,860 ft² of roadway pavement in Woodway, Washington, on October 2, 2026. Reported compressive strength was <b>${flg(fmt('strength-day-28'))}</b> and <b>${flg(fmt('strength-day-59'))}</b> against a 4,000 psi study target. The next question is how a revised mixture will perform through winter delivery, finishing and curing.</p>
  <p class="sm mut">* Under review. Both results were reported for fiber-free cylinders. The original compressive strength report remains to be confirmed. A later break does not establish acceptance at an earlier age.</p>
  <p class="sm"><b>Current decision:</b> Phase I is the baseline. Phase II is planned as a cold-weather trial; its criteria will be confirmed before they are published.</p></div></section>
 <section class="band" style="background:var(--sf2)" id="dashboard" aria-labelledby="h-dash"><div class="in"><h2 id="h-dash">Research questions</h2><p class="sm mut">Every question in research order. No composite score or progress estimate: each question shows its own stage and evidence.</p>${dashHTML('program',f)}</div></section>
 <section class="band" aria-labelledby="h-areas"><div class="in"><h2 id="h-areas">Research areas</h2><p class="sm mut">Choose an area to filter the questions above and the sources below it.</p>
  <div class="areas">${R.topics.map(([k,t,q,ev])=>{const qs=Q.filter(x=>x.topics.includes(k));const src=[...new Set(qs.flatMap(x=>x.related||[]))].filter(lib);
   return `<details class="rtopic" data-t="${k}"><summary><b>${esc(t)}</b><span class="xs mut">${qs.length} question${qs.length===1?'':'s'}</span></summary><p><b>${esc(q)}</b></p><p class="sm">Evidence to link: ${esc(ev)}.</p>${qs.length?`<ul class="sm">${qs.map(x=>qLink(x.id)).join('')}</ul>`:''}${src.length?`<p class="xs mut" style="margin-bottom:4px">Sources</p><ul class="sm">${src.map(libLink).join('')}</ul>`:''}${qs.length?`<button class="sbtn" type="button" data-filt="${k}">Show these questions in the table</button>`:''}</details>`}).join('')}</div></div></section>
 <section class="band" style="background:var(--sf2)" aria-labelledby="h-relev"><div class="in"><h2 id="h-relev">Related evidence</h2><div class="themes">
  <a class="rcard" href="/research/binders/sulfated-slag/"><span class="li">Binder profile</span><h3>${esc(R.binders[0].title)}</h3><p>Identity, chemistry, strength by actual age and open questions.</p></a>
  <a class="rcard" href="/field/"><span class="li">Field record</span><h3>Point Edwards Place, Phase I</h3><p>Every Phase I value with its evidence label.</p></a>
  ${lib('OB-TI-001')?`<a class="rcard" href="${libHref('OB-TI-001')}"><span class="li">Article</span><h3>${esc(lib('OB-TI-001').t)}</h3><p>${esc(lib('OB-TI-001').ap)}</p></a>`:''}
  ${lib('OB-TN-001')?`<a class="rcard" href="${libHref('OB-TN-001')}"><span class="li">Technical note</span><h3>${esc(lib('OB-TN-001').t)}</h3><p>${esc(lib('OB-TN-001').ap)}</p></a>`:''}</div></div></section>
 <section class="band" aria-labelledby="h-part"><div class="in two"><div><h2 id="h-part">Participate</h2><p><b>${esc(R.opportunities[0].id)} · ${esc(R.opportunities[0].title)}</b></p><p class="sm">${esc(R.opportunities[0].statusNote)}</p><div class="cta"><a class="btn dark" href="/research/opportunities/OB-RO-001/">Read the proposed study</a><a class="btn line" href="/get-involved/?for=data&ref=OB-RO-001#join">Discuss this study</a></div></div>
  <div class="panel"><h3>Record history</h3>${prog.history.map(([d,t,s])=>`<p class="sm"><b>${esc(d)}</b> ${esc(t)} <span class="mut">Basis: ${esc(s)}.</span></p>`).join('')}<p class="sm">Technical review: ${reviewed(prog.reviewed)}.</p><p class="sm">Found an error? <a href="/get-involved/?for=data#join">Report a correction</a> and name the question ID.</p></div></div></section>`}
function vQuestions(){const f={};
 return `${subnav('questions')}<section class="hero rhero"><div class="pad"><div class="in">${crumb([['/research/','Research'],['','OpenQuestions']])}<div class="eyebrow">Research status</div><h1 id="rpH" tabindex="-1">OpenQuestions</h1><p class="lede">Every open research question, with its current finding or plan, its stage and the state of the evidence.</p></div></div></section>
 <section class="band"><div class="in">${dashHTML('all',f)}</div></section>`}
function vQuestion(id){const x=byQ[id];
 if(!x){return `${subnav('questions')}<section class="band"><div class="in">${crumb([['/research/','Research'],['/research/questions/','OpenQuestions'],['','Not found']])}<h1 id="rpH" tabindex="-1">Question not found</h1><p>No research question has the ID “${esc(id)}”. <a href="/research/questions/">See all questions</a>.</p></div></section>`}
 const op=x.opportunity&&R.opportunities.find(o=>o.id===x.opportunity);
 const blk=(h,b)=>`<section class="qsec"><h2>${h}</h2>${b}</section>`;
 return `${subnav('questions')}<section class="band qhead"><div class="in">${crumb([['/research/','Research'],['/research/programs/'+x.program+'/',prog.title],['',x.id]])}
  <div class="qv-id">${x.id} · ${x.topics.map(t=>esc(T[t][1])).join(' · ')}</div><h1 id="rpH" tabindex="-1">${esc(x.title)}</h1>
  <p class="qans">${flg(x.answer)}</p>
  <dl class="qmeta"><div><dt>Stage</dt><dd>${stageTag(x.stage)}</dd></div><div><dt>Evidence status</dt><dd>${verTag(x.verification)} · ${esc(R.evidence[x.evidence])}</dd></div><div><dt>Current finding or plan</dt><dd>${flg(fill(x.display))}</dd></div><div><dt>Last reviewed</dt><dd>${reviewed(x.lastReviewed)}</dd></div></dl>
  ${/\*/.test(fill(x.display)+x.answer+fill(x.observed))?legend:''}
  <div class="cta"><button class="btn line" type="button" data-rpprint>Print this question</button></div></div></section>
 <section class="band" style="padding-top:8px"><div class="in qbody">
  ${blk('Why it matters',`<p>${esc(x.why)}</p>`)}
  ${blk('Published evidence',`<p>${esc(x.published)}</p>`)}
  ${blk('What Point Edwards observed',`<p>${flg(fill(x.observed))}</p>${x.chart?strengthChart():''}<p class="sm"><a href="${x.field[0]}">${esc(x.field[1])} →</a></p>`)}
  ${blk('How the next test could answer it',`<p>${esc(x.next)}</p><p class="sm"><b>What needs checking:</b> ${flg(x.check)}</p>`)}
  ${blk('Limitations',`<p>${esc(x.limits)}</p>`)}
  ${blk('Related sources',(x.related||[]).filter(lib).length?`<ul>${x.related.map(libLink).join('')}</ul>`:'<p>No source records linked yet.</p>')}
  ${blk('Revision history',(x.history&&x.history.length)?x.history.map(h=>`<p class="sm"><b>${esc(h[0])}</b> ${esc(h[1])}</p>`).join(''):`<p class="sm">Question record created 2026-12-20 from dataset OB-DS-PE1 revision 1.5. Technical review: ${reviewed(x.lastReviewed)}.</p>`)}
  ${blk('Contribute evidence',`<p>Have data, a method or field experience that bears on this question? Describe it without confidential mix designs.</p><div class="cta">${op?`<a class="btn dark" href="/research/opportunities/${op.id}/">See proposed study ${op.id}</a>`:''}<a class="btn ${op?'line':'dark'}" href="/get-involved/?for=data&ref=${x.id}#join">Contribute evidence</a></div>`)}
  <p class="sm"><a href="/research/programs/${x.program}/#dashboard">← All questions in ${esc(prog.title)}</a></p>
 </div></section>`}
function vBinders(){const b=R.binders[0];
 return `${subnav('binders')}<section class="hero rhero"><div class="pad"><div class="in">${crumb([['/research/','Research'],['','Binders']])}<div class="eyebrow">Binder Technology Library</div><h1 id="rpH" tabindex="-1">Binder profiles</h1><p class="lede">Each profile separates the supplier’s designation, the confirmed composition and the general research term, and links every value to its source.</p></div></div></section>
 <section class="band"><div class="in"><div class="themes"><a class="rcard" href="/research/binders/${b.id}/"><span class="li">${esc(b.kind)} · ${esc(b.status)}</span><h3>${esc(b.title)}</h3><p>${esc(b.aliases[0])}.</p><span class="rmeta">${b.questions.length} linked questions</span></a></div>
  <h2 style="margin-top:40px">Compare binders</h2><p class="sm">A side-by-side comparison opens once two reviewed profiles exist. Values will be matched on age, test method, curing, specimen type, exposure and carbon unit; rows measured differently will be labeled “Different test conditions.” No rankings across incompatible records.</p>
  <h2 style="margin-top:40px">Backlog</h2><p class="sm mut">Listed so researchers know what is planned. These have not been researched and have no profile pages yet.</p>
  <ul class="backlog">${R.binderBacklog.map(([t,k])=>`<li><b>${esc(t)}</b><span class="xs mut">${esc(k)} · not yet researched</span></li>`).join('')}</ul></div></section>`}
function vBinder(id){const b=R.binders.find(x=>x.id===id);if(!b)return vBinders();
 const grp=(h,ids)=>`<h3>${h}</h3><ul class="sm">${ids.map(libLink).join('')||'<li>None linked yet.</li>'}</ul>`;
 return `${subnav('binders')}<section class="band qhead"><div class="in">${crumb([['/research/','Research'],['/research/binders/','Binders'],['',b.title]])}
  <div class="qv-id">${esc(b.kind)} · ${esc(b.status)}</div><h1 id="rpH" tabindex="-1">${esc(b.title)}</h1><p class="qans">${esc(b.identity)}</p>
  <h2 style="font-size:20px">Identity and aliases</h2><ul>${b.aliases.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>${legend}</div></section>
 <section class="band" style="padding-top:8px"><div class="in"><div class="bgrid">${b.sections.map(([h,t,k])=>`<section class="bsec ${k}"><h2>${esc(h)}</h2><p>${flg(fill(t))}</p></section>`).join('')}</div>
  <div class="two" style="margin-top:32px"><div>${grp('Supplier documents',b.supplier)}${grp('Independent measurements',b.independent)}${grp('Project records',b.project)}${grp('References',b.references)}</div>
  <div class="panel"><h3>Questions about this binder</h3><ul class="sm">${b.questions.map(qLink).join('')}</ul><p class="sm"><a href="/research/questions/?binder=${b.id}">All questions for this binder →</a></p></div></div></div></section>`}
function vOpps(){
 return `${subnav('opportunities')}<section class="hero rhero"><div class="pad"><div class="in">${crumb([['/research/','Research'],['','Opportunities']])}<div class="eyebrow">Research Opportunities</div><h1 id="rpH" tabindex="-1">Research opportunities</h1><p class="lede">Studies where outside expertise could help. Only approved calls are shown as open; there are no open calls right now.</p></div></div></section>
 <section class="band"><div class="in"><div class="themes">${R.opportunities.map(o=>`<a class="rcard" href="/research/opportunities/${o.id}/"><span class="li">${o.id} · ${esc(o.statusLabel)}</span><h3>${esc(o.title)}</h3><p>${esc(o.question)}</p></a>`).join('')}</div>
  <p class="sm" style="margin-top:24px">Have a technology or a study of your own in mind? <a href="/get-involved/?for=technology#join">Submit a technology</a>.</p></div></section>`}
function vOpp(id){const o=R.opportunities.find(x=>x.id===id);if(!o)return vOpps();const open=o.status==='recruiting';
 return `${subnav('opportunities')}<section class="band qhead"><div class="in">${crumb([['/research/','Research'],['/research/opportunities/','Opportunities'],['',o.id]])}
  <div class="qv-id">${o.id} · ${esc(o.statusLabel)}</div><h1 id="rpH" tabindex="-1">${esc(o.title)}</h1><p class="qans">${esc(o.statusNote)}</p></div></section>
 <section class="band" style="padding-top:8px"><div class="in qbody">
  <section class="qsec"><h2>Question</h2><p>${esc(o.question)}</p></section>
  <section class="qsec"><h2>Purpose</h2><p>${esc(o.purpose)}</p></section>
  <section class="qsec"><h2>Who can help</h2><ul>${o.who.map(([a,b])=>`<li><b>${esc(a)}</b> ${esc(b)}</li>`).join('')}</ul><p class="sm mut">${esc(o.whoNote)}</p></section>
  <section class="qsec"><h2>Related questions and sources</h2><ul>${o.questions.map(qLink).join('')}${o.sources.map(libLink).join('')}</ul></section>
  <section class="qsec"><h2>Contact</h2><p>The inquiry form opens with this study already selected. Please don’t include confidential mix designs.</p><div class="cta"><a class="btn dark" href="/get-involved/?for=data&ref=${o.id}#join">${open?'Participate in this research':'Discuss this study'}</a><a class="btn line" href="/get-involved/?for=technology#join">Submit a technology</a></div></section>
 </div></section>`}
function vPubs(){
 const status=r=>window.OBavail?window.OBavail(r)[1]:'',planned=r=>/not written yet/.test(status(r)),all=LIB();
 const notes=all.filter(r=>r.c==='tn'||r.c==='meth'||r.id==='OB-DS-PE1'),articles=all.filter(r=>r.c==='ti'),later=articles.filter(planned);
 const card=r=>{const qs=informs(r.id);return `<a class="rcard" href="${libHref(r.id)}"><span class="li">${esc(r.id)} · ${esc(r.kd||r.kind)}</span><h3>${esc(r.t)}</h3><p>${esc(r.ab.length>150?r.ab.slice(0,150).replace(/\s+\S*$/,'')+'…':r.ab)}</p><span class="rmeta">${esc(status(r))}${qs.length?' · informs '+qs.length+' question'+(qs.length>1?'s':''):''}</span></a>`};
 return `${subnav('publications')}<section class="hero rhero"><div class="pad"><div class="in">${crumb([['/research/','Research'],['','Publications']])}<h1 id="rpH" tabindex="-1">Publications</h1><p class="lede">Technical Notes hold the formal evidence: methods, reports and data. Technical Insights are short articles in plain language.</p></div></div></section>
 <section class="band" id="notes"><div class="in"><h2>Technical Notes, methods and data</h2><div class="themes" style="margin-top:22px">${notes.map(card).join('')}</div>
  <h3 style="margin-top:36px">What a Technical Note contains</h3><p class="sm">Scope, material identity, methods, sampling and curing, individual results and variability, deviations, interpretation, limitations, dataset, revision and reviewer. A listing here does not mean the report may be distributed.</p></div></section>
 <section class="band" id="insights" style="background:var(--sf2)"><div class="in"><h2>Technical Insights</h2><p class="lede">${articles.length-later.length?'One article has a summary to read now. The rest are planned.':'These articles are planned.'}</p><div class="themes" style="margin-top:22px">${articles.filter(r=>!planned(r)).map(card).join('')}</div>
  <details class="more"><summary>${later.length} planned articles</summary><p class="sm mut">Nothing below has been written or published, and no author is credited until confirmed. Titles without an ID are waiting for one, because some suggested IDs are already used on this site.</p><div class="themes">${later.map(card).join('')}</div>
  <div class="scroll" style="margin-top:28px"><table class="rtable"><thead><tr><th scope="col">ID</th><th scope="col">Working title</th><th scope="col">Topic</th><th scope="col">Related questions</th></tr></thead><tbody>${R.editorial.map(([id,t,tp,qs,f])=>`<tr><td>${id?esc(id):'<span class="mut">To be assigned</span>'}</td><td>${esc(t)}${f?' <span class="xs mut">· '+esc(f)+'</span>':''}</td><td>${esc(tp)}</td><td>${qs.map(q=>`<a href="${qHref(q)}">${q}</a>`).join(', ')||'—'}</td></tr>`).join('')}</tbody></table></div></details></div></section>`}

/* ---- render and route ---- */
/* the page says which view it is: <div id="rpView" data-view="questions/OB-RQ-002"> */
function render(){const box=$('#rpView');if(!box)return;
 const [v,id]=box.dataset.view.split('/');
 if(!box.firstElementChild)box.innerHTML=v==='programs'?(id?vProgram():vPrograms()):v==='questions'?(id?vQuestion(id):vQuestions()):v==='binders'?(id?vBinder(id):vBinders()):v==='opportunities'?(id?vOpp(id):vOpps()):vPubs();
 wireDash();
 $$('#rpView [data-filt]').forEach(b=>b.onclick=()=>{$('#dTopic').value=b.dataset.filt;drawDash();$('#dashboard').scrollIntoView({block:'start'});$('#h-dash').focus({preventScroll:true})})}
document.addEventListener('click',e=>{if(!e.target.closest('[data-rpprint]'))return;const pa=document.getElementById('printArea');pa.dataset.custom='1';
 const v=$('#rpView').cloneNode(true);v.querySelectorAll('.rsub,.cta,nav.rcrumb').forEach(x=>x.remove());pa.innerHTML='<p style="font-size:10pt">OpenBatch · Research Programs · '+esc(location.pathname)+'</p>'+v.innerHTML;window.print()});

/* ---- links from other pages ---- */
const strip=(sel,ids)=>{const el=document.querySelector(sel+' .in');if(el&&!el.querySelector('.rqlink'))el.insertAdjacentHTML('beforeend',`<p class="rqlink"><span>Research question${ids.length>1?'s':''}:</span> ${ids.map(i=>`<a href="${qHref(i)}">${esc(byQ[i].title)} <span class="xs">${i}</span></a>`).join(' ')}</p>`)};
strip('#specimens',['OB-RQ-002','OB-RQ-010']);strip('#worktime',['OB-RQ-004']);strip('#monitoring',['OB-RQ-009']);strip('#carbon',['OB-RQ-008']);strip('#phase2',['OB-RQ-004','OB-RQ-006','OB-RQ-003']);
if(!$('.rsub')){const rh=document.querySelector('[data-page="research"] .hero');rh&&rh.insertAdjacentHTML('afterend',subnav('overview'));const lp=document.querySelector('[data-page="library"]');lp&&lp.insertAdjacentHTML('afterbegin',subnav('library'))}
render();
}

