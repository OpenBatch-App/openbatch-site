{
const {$,$$,esc,toast,give}=OBkit;
/* =====================================================================
   FIELD SCORECARD (OB-FCI-001 v0.1) — same calculation rules as the field app
   ===================================================================== */
const CATS=[
 {id:'consistency',name:'Batch consistency',hint:'Water / slump / uniformity'},{id:'place',name:'Placeability',hint:'Spread / consolidate'},
 {id:'screed',name:'Screedability',hint:'Grade / passes'},{id:'bleed',name:'Bleeding and timing',hint:'Waiting / interference'},
 {id:'window',name:'Working window',hint:'Usable placing and finishing time'},{id:'finish',name:'Finishability',hint:'Closure / drag / fibers'},
 {id:'joints',name:'Jointing and surface quality',hint:'Edges / texture / cuts'},{id:'labor',name:'Crew productivity',hint:'Labor / delays / rework'}];
const ANCHORS={5:'Substantially better than reference',4:'Somewhat better',3:'Comparable; normal effort',2:'More challenging; extra effort or delay',1:'Unacceptable for the intended workflow'};
const display1=x=>x==null||!isFinite(x)?null:(Math.round(x*10+1e-9)/10).toFixed(1);
const blank=v=>v==null||String(v).trim()==='';
function assess(ratings,ref){const o={rated:0,applicable:0,na:0,missing:[],reasonsMissing:[],complete:false,fci:null,why:[]};let s=0;
 for(const c of CATS){const r=ratings[c.id]||{};if(r.status==='na'){o.na++;if(blank(r.reason))o.reasonsMissing.push(c.id);continue}o.applicable++;
  if(r.status==='rated'&&r.value>=1&&r.value<=5){o.rated++;s+=r.value;if(r.value!==3&&blank(r.reason))o.reasonsMissing.push(c.id)}else o.missing.push(c.id)}
 if(blank(ref))o.why.push('No named reference mix: no FCI');if(o.missing.length)o.why.push(o.missing.length+' applicable categor'+(o.missing.length>1?'ies':'y')+' not rated');if(o.rated<6)o.why.push('Fewer than 6 ratings');
 o.complete=!blank(ref)&&!o.missing.length&&o.rated>=6;if(o.complete){o.fci=s/o.rated}o.coverage=o.rated+'/'+o.applicable;return o}
function gateStatus(g){const req=g.filter(x=>x.status!=='na');const f=req.filter(x=>x.status==='not_met').length,p=req.filter(x=>x.status==='pending').length;return {f,p,state:f?'failed':p?'pending':req.length?'met':'none'}}
const EV=[['water','Water addition (batch clock starts)','batch'],['discharge','Discharge start','batch'],['place','Placement start (placement clock starts)','place'],['screed','Screeding','place'],['bleed','Visible bleeding ends','place'],['float','Floating','place'],['edge','Edging','place'],['trowel','Troweling','place'],['broom1','Broom finish start','place'],['broom2','Broom finish complete','place']];
const GATES=['Air content requirement','Slump requirement','Required texture / finish','Grade / flatness','Edges and joints','Strength (laboratory)'];
const LS='ob.site.fci.';
const lsGet=(k,d)=>{try{const v=localStorage.getItem(LS+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v));return true}catch(e){return false}};
const newRec=()=>({id:'FCI-'+new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+Math.random().toString(36).slice(2,6),protocol:'OB-FCI-001-v0.1',
 project:'',placement:'',batch:'',reference:'',date:new Date().toISOString().slice(0,10),evaluator:'',role:'',org:'',
 ratings:{},events:{},meas:{slump:'',air:'',ctemp:'',atemp:''},water:'',consistency:'',labor:{crew:'',total:'',wait:'',rework:'',passes:'',area:''},
 gates:GATES.map(g=>({req:g,status:'pending'})),notes:'',photos:[],saved:null});
let R=lsGet('current',null)||newRec();
const ROLES=['Lead cement mason','Second experienced evaluator','Contractor (labor / quality)','Plant technician','Project engineer','Observer'];
const host=$('#fci');
const inp=(id,label,val,type='text',extra='')=>`<label>${label}<input id="${id}" type="${type}" value="${esc(val)}" ${extra}></label>`;
function mins(a,b){if(!a||!b)return null;const [h1,m1]=a.split(':').map(Number),[h2,m2]=b.split(':').map(Number);let d=(h2*60+m2)-(h1*60+m1);if(d<-720)d+=1440;return d}
const hm=m=>m==null?'':(m<0?'−':'')+Math.floor(Math.abs(m)/60)+':'+String(Math.abs(m)%60).padStart(2,'0');
function build(){
 host.innerHTML=`<div>
 <fieldset><legend>Identification</legend><div class="fgrid2">
  ${inp('f_project','Project',R.project)}${inp('f_placement','Placement / panel',R.placement)}${inp('f_batch','Batch ID',R.batch)}${inp('f_reference','Reference mix ID (required for an FCI)',R.reference)}${inp('f_date','Date',R.date,'date')}</div></fieldset>
 <fieldset><legend>Evaluator</legend><div class="fgrid3">${inp('f_evaluator','Name or initials',R.evaluator,'text','autocomplete="name"')}
  <label>Role<select id="f_role"><option value="">Choose…</option>${ROLES.map(r=>`<option ${R.role===r?'selected':''}>${r}</option>`).join('')}</select></label>${inp('f_org','Organization',R.org,'text','autocomplete="organization"')}</div>
  <p class="xs mut" style="margin:8px 0 0">Rate independently, right after finishing, against the named reference only.</p></fieldset>
 <fieldset><legend>Constructability ratings</legend><div id="cats"></div></fieldset>
 <fieldset><legend>Working window and clocks</legend><p class="xs mut" style="margin:0 0 6px">Tap “Now” at each step, or type a time. Batch events count from water addition; placement events from placement start.</p><div id="evs"></div></fieldset>
 <fieldset><legend>Fresh concrete and materials</legend><div class="fgrid2">${inp('m_slump','Slump (in)',R.meas.slump,'number','inputmode="decimal" step="any"')}${inp('m_air','Air content (%)',R.meas.air,'number','inputmode="decimal" step="any"')}${inp('m_ctemp','Concrete temperature (°F)',R.meas.ctemp,'number','inputmode="decimal" step="any"')}${inp('m_atemp','Ambient temperature (°F)',R.meas.atemp,'number','inputmode="decimal" step="any"')}</div>
  <div class="fgrid2" style="margin-top:12px"><label>Water adjustments<textarea id="f_water">${esc(R.water)}</textarea></label><label>Material consistency<textarea id="f_consistency">${esc(R.consistency)}</textarea></label></div></fieldset>
 <fieldset><legend>Labor</legend><div class="fgrid3">${inp('l_crew','Crew size',R.labor.crew,'number','inputmode="numeric"')}${inp('l_total','Total person-hours',R.labor.total,'number','inputmode="decimal" step="any"')}${inp('l_wait','Waiting person-hours',R.labor.wait,'number','inputmode="decimal" step="any"')}${inp('l_rework','Rework person-hours',R.labor.rework,'number','inputmode="decimal" step="any"')}${inp('l_passes','Additional finishing passes',R.labor.passes,'number','inputmode="numeric"')}${inp('l_area','Accepted area (ft²)',R.labor.area,'number','inputmode="decimal" step="any"')}</div><div id="laborOut" class="sm" style="margin-top:10px"></div></fieldset>
 <fieldset><legend>Project quality requirements</legend><p class="xs mut" style="margin:0 0 8px">Set by the project, independent of the rating. A rating never overrides these.</p><div id="gates"></div></fieldset>
 <fieldset><legend>Photographs and notes</legend><label>Add photographs<input id="f_photos" type="file" accept="image/*" capture="environment" multiple></label><div class="thumbs" id="thumbs"></div>
  <label style="margin-top:12px">Field notes<textarea id="f_notes">${esc(R.notes)}</textarea></label></fieldset>
 </div>
 <div class="side"><div class="score" aria-live="polite" id="score"></div><div id="gatebar"></div>
  <div class="acts"><button class="btn dark" type="button" id="a_save">Save</button><button class="btn line" type="button" id="a_new">New</button><button class="btn line" type="button" id="a_print">Print report</button><button class="btn line" type="button" id="a_csv">Export CSV</button><button class="btn line" type="button" id="a_json" style="grid-column:1/-1">Export JSON</button></div>
  <div class="panel drafts"><b>Saved on this device</b><div id="draftList"></div></div></div>`;
 drawCats();drawEvs();drawGates();drawThumbs();bind();update()}
function drawCats(){$('#cats').innerHTML=CATS.map(c=>{const r=R.ratings[c.id]||{};const b=(st,v,l,x)=>{const on=r.status===st&&(st!=='rated'||r.value===v);return `<button type="button" class="${x||''}" data-c="${c.id}" data-s="${st}" data-v="${v??''}" aria-pressed="${on}" title="${v?esc(ANCHORS[v]):''}">${l}</button>`};
 const needReason=(r.status==='na')||(r.status==='rated'&&r.value!==3);
 return `<div class="cat" id="cat_${c.id}"><div class="hd"><b>${c.name}</b><span class="xs mut">${c.hint}</span></div><div class="rate" role="group" aria-label="${c.name}">${[1,2,3,4,5].map(n=>b('rated',n,n)).join('')}${b('not_observed',null,'NR','x')}${b('na',null,'N/A','x')}</div>
 ${r.status==='rated'?`<div class="xs"><b>${r.value}:</b> ${ANCHORS[r.value]}</div>`:''}
 ${r.status?`<label style="margin-top:6px">${r.status==='na'?'Why not applicable? (required)':needReason?'Observation supporting this rating (required)':'Note (optional)'}<textarea data-reason="${c.id}">${esc(r.reason||'')}</textarea></label>`:''}</div>`}).join('');
 $$('#cats .rate button').forEach(bt=>bt.onclick=()=>{const id=bt.dataset.c,st=bt.dataset.s,v=bt.dataset.v?+bt.dataset.v:null;const r=R.ratings[id]||{};
  R.ratings[id]=(r.status===st&&r.value===v)?{reason:r.reason}:{...r,status:st,value:v};drawCats();update();const nb=$(`#cat_${id} .rate button[aria-pressed=true]`)||$(`#cat_${id} .rate button`);nb&&nb.focus()});
 $$('#cats [data-reason]').forEach(t=>t.oninput=()=>{R.ratings[t.dataset.reason].reason=t.value;update(false)})}
function drawEvs(){const bt=R.events.water,pt=R.events.place;
 $('#evs').innerHTML=EV.map(([k,l,o])=>{const v=R.events[k]||'';const org=o==='batch'?bt:pt;const el=v&&org?mins(org,v):null;
 return `<div class="evrow"><span>${l}</span><input type="time" aria-label="${l} time" data-ev="${k}" value="${v}"><button type="button" data-now="${k}">Now</button><span class="el" title="Elapsed">${el!=null?hm(el):''}</span></div>`}).join('');
 $$('#evs [data-ev]').forEach(i=>i.onchange=()=>{R.events[i.dataset.ev]=i.value;drawEvs();update()});
 $$('#evs [data-now]').forEach(b=>b.onclick=()=>{const d=new Date();R.events[b.dataset.now]=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');drawEvs();update();$(`#evs [data-now="${b.dataset.now}"]`).focus()})}
function drawGates(){$('#gates').innerHTML=R.gates.map((g,i)=>`<div class="evrow" style="grid-template-columns:minmax(0,1fr) minmax(130px,auto)"><span>${esc(g.req)}</span><select data-g="${i}" aria-label="${esc(g.req)} status">${[['pending','Pending'],['met','Met'],['not_met','Not met'],['na','Not applicable']].map(([k,l])=>`<option value="${k}" ${g.status===k?'selected':''}>${l}</option>`).join('')}</select></div>`).join('');
 $$('#gates [data-g]').forEach(s=>s.onchange=()=>{R.gates[+s.dataset.g].status=s.value;update()})}
function drawThumbs(){$('#thumbs').innerHTML=R.photos.map((p,i)=>`<figure style="margin:0;position:relative"><img src="${p.data}" alt="Field photograph ${i+1}"><button type="button" class="sbtn" data-rm="${i}" style="min-height:28px;font-size:12px;display:block;margin-top:2px">Remove</button></figure>`).join('');
 $$('#thumbs [data-rm]').forEach(b=>b.onclick=()=>{R.photos.splice(+b.dataset.rm,1);drawThumbs();update()})}
function bind(){const map={f_project:'project',f_placement:'placement',f_batch:'batch',f_reference:'reference',f_date:'date',f_evaluator:'evaluator',f_role:'role',f_org:'org',f_water:'water',f_consistency:'consistency',f_notes:'notes'};
 Object.entries(map).forEach(([id,k])=>{const el=$('#'+id);el.addEventListener('input',()=>{R[k]=el.value;update(false)});el.addEventListener('change',()=>{R[k]=el.value;update(false)})});
 [['m_slump','slump'],['m_air','air'],['m_ctemp','ctemp'],['m_atemp','atemp']].forEach(([id,k])=>$('#'+id).oninput=e=>{R.meas[k]=e.target.value;update(false)});
 [['l_crew','crew'],['l_total','total'],['l_wait','wait'],['l_rework','rework'],['l_passes','passes'],['l_area','area']].forEach(([id,k])=>$('#'+id).oninput=e=>{R.labor[k]=e.target.value;update(false)});
 $('#f_photos').onchange=async e=>{for(const file of [...e.target.files].slice(0,6-R.photos.length)){try{R.photos.push({name:file.name,data:await shrink(file)})}catch(err){}}e.target.value='';if(R.photos.length>=6)toast('Up to 6 photographs per scorecard.');drawThumbs();update()};
 $('#a_save').onclick=()=>save(true);$('#a_new').onclick=()=>{save(false);R=newRec();build();toast('New scorecard started. The previous one is saved.');$('#f_project').focus()};
 $('#a_csv').onclick=()=>give(R.id+'.csv',toCSV(),'text/csv');$('#a_json').onclick=()=>give(R.id+'.json',JSON.stringify(exportObj(),null,2),'application/json');
 $('#a_print').onclick=printReport}
function shrink(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,480/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.7))};im.onerror=rej;im.src=fr.result};fr.onerror=rej;fr.readAsDataURL(file)})}
function laborCalc(){const n=v=>v===''||v==null?null:+v;const t=n(R.labor.total),a=n(R.labor.area),w=n(R.labor.wait),rw=n(R.labor.rework);const err=[];
 if(t!=null&&w!=null&&w>t)err.push('Waiting hours exceed total');if(t!=null&&rw!=null&&rw>t)err.push('Rework hours exceed total');if(t!=null&&w!=null&&rw!=null&&w+rw>t)err.push('Waiting + rework exceed total');
 return {err,ph100:t>0&&a>0&&!err.length?100*t/a:null}}
function update(redraw=true){const a=assess(R.ratings,R.reference),g=gateStatus(R.gates),L=laborCalc();
 $('#score').innerHTML=`<div class="xs" style="color:#D3DED9">Field Constructability Index</div>${a.complete?`<div class="big">${display1(a.fci)}<span style="font-size:18px;color:#D3DED9"> / 5</span></div>`:`<div class="big" style="font-size:30px;color:#fff">No final FCI</div>`}
 <div class="sm" style="margin-top:6px">Coverage ${a.coverage}${a.na?` · ${a.na} N/A excluded`:''}</div>${!a.complete?`<ul class="why">${a.why.map(w=>`<li>${w}</li>`).join('')}</ul>`:''}${a.reasonsMissing.length?`<div class="xs" style="color:var(--lime);margin-top:6px">${a.reasonsMissing.length} rating reason(s) still needed</div>`:''}`;
 $('#gatebar').innerHTML=g.state==='failed'?`<div class="gatebar">${g.f} project requirement${g.f>1?'s':''} not met. The FCI cannot override this.</div>`:g.state==='pending'?`<div class="gatebar pend">${g.p} project requirement${g.p>1?'s':''} pending. Acceptance stays with authorized project personnel.</div>`:g.state==='met'?`<div class="gatebar met">All applicable project requirements recorded as met.</div>`:'';
 $('#laborOut').innerHTML=L.err.length?`<span style="color:var(--amb);font-weight:600">${L.err.join('; ')}</span>`:L.ph100!=null?`<b>${L.ph100.toFixed(2)}</b> person-hours per 100 ft² accepted`:'<span class="mut">Labor per 100 ft² appears when total hours and accepted area are entered.</span>';
 $$('#cats .cat').forEach(el=>el.classList.toggle('need',a.reasonsMissing.includes(el.id.slice(4))));
 lsSet('current',R);drawDrafts()}
function save(say){R.saved=new Date().toISOString();const all=lsGet('drafts',{});all[R.id]=R;const ok=lsSet('drafts',all)&&lsSet('current',R);drawDrafts();if(say)toast(ok?'Saved on this device.':'Could not save: device storage is full or blocked. Export JSON to keep it.')}
function drawDrafts(){const all=Object.values(lsGet('drafts',{})).sort((a,b)=>String(b.saved).localeCompare(String(a.saved)));const el=$('#draftList');if(!el)return;
 el.innerHTML=all.length?all.slice(0,12).map(d=>`<div><button type="button" data-open="${d.id}">${esc(d.project||'Untitled')} · ${esc(d.placement||d.id)}</button> <span class="xs mut">${d.saved?new Date(d.saved).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):''}</span></div>`).join(''):'<div class="xs mut" style="margin-top:4px">None saved yet.</div>';
 el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{R=lsGet('drafts',{})[b.dataset.open];build();toast('Opened.')})}
function exportObj(){const a=assess(R.ratings,R.reference),g=gateStatus(R.gates),L=laborCalc();const ev={};EV.forEach(([k,l,o])=>{const v=R.events[k];const org=o==='batch'?R.events.water:R.events.place;ev[k]={label:l,clock:o,time:v||null,elapsedMin:v&&org?mins(org,v):null}});
 return {...R,events:ev,assessment:{complete:a.complete,fci:a.complete?+display1(a.fci):null,coverage:a.coverage,notApplicable:a.na,reasons:a.why},gateState:g.state,laborPer100ft2:L.ph100,exportedAt:new Date().toISOString(),note:'Not an approval; project acceptance stays with authorized personnel.'}}
function toCSV(){const o=exportObj();const q=x=>{const s=x==null?'':String(x);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};const rows=[['section','field','value','note']];
 ['id','protocol','project','placement','batch','reference','date','evaluator','role','org'].forEach(k=>rows.push(['id',k,o[k],'']));
 CATS.forEach(c=>{const r=R.ratings[c.id]||{};rows.push(['rating',c.name,r.status==='rated'?r.value:r.status==='na'?'N/A':r.status==='not_observed'?'NR':'',r.reason||''])});
 rows.push(['result','FCI',o.assessment.fci??'no final FCI',o.assessment.reasons.join('; ')],['result','coverage',o.assessment.coverage,'']);
 Object.entries(o.events).forEach(([k,e])=>rows.push(['clock',e.label,e.time||'',e.elapsedMin!=null?e.elapsedMin+' min from '+e.clock+' clock':'']));
 Object.entries(R.meas).forEach(([k,v])=>rows.push(['fresh',k,v,'']));rows.push(['materials','water adjustments',R.water,''],['materials','consistency',R.consistency,'']);
 Object.entries(R.labor).forEach(([k,v])=>rows.push(['labor',k,v,'']));rows.push(['labor','person-hours per 100 ft2',o.laborPer100ft2==null?'':o.laborPer100ft2.toFixed(2),'']);
 R.gates.forEach(g=>rows.push(['requirement',g.req,g.status,'']));rows.push(['notes','field notes',R.notes,''],['photos','count',R.photos.length,'images in JSON export']);
 return rows.map(r=>r.map(q).join(',')).join('\n')}
function printReport(){const o=exportObj();const row=(a,b)=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`;
 $('#printArea').dataset.custom='1';$('#printArea').innerHTML=`<h1 style="font-size:20pt;margin:0">OpenBatch · Field Constructability Assessment</h1><p>${esc(o.protocol)} · record ${esc(o.id)} · printed ${new Date().toLocaleString()}</p>
 <table>${row('Project',o.project)}${row('Placement',o.placement)}${row('Batch',o.batch)}${row('Reference mix',o.reference)}${row('Date',o.date)}${row('Evaluator',[o.evaluator,o.role,o.org].filter(Boolean).join(', '))}</table>
 <h2 style="font-size:14pt">Result</h2><p><b>${o.assessment.complete?'FCI '+o.assessment.fci.toFixed(1)+' / 5':'No final FCI'}</b> · coverage ${o.assessment.coverage}${o.assessment.reasons.length?' · '+esc(o.assessment.reasons.join('; ')):''}</p><p>Project requirements: ${esc(o.gateState)}. A rating never overrides a failed or pending requirement.</p>
 <h2 style="font-size:14pt">Ratings</h2><table>${CATS.map(c=>{const r=R.ratings[c.id]||{};return `<tr><th>${c.name}</th><td>${r.status==='rated'?r.value:r.status==='na'?'N/A':r.status==='not_observed'?'NR':'—'}</td><td>${esc(r.reason||'')}</td></tr>`}).join('')}</table>
 <h2 style="font-size:14pt">Clocks</h2><table>${Object.values(o.events).map(e=>`<tr><th>${esc(e.label)}</th><td>${e.time||'—'}</td><td>${e.elapsedMin!=null?hm(e.elapsedMin):''}</td></tr>`).join('')}</table>
 <h2 style="font-size:14pt">Fresh concrete, labor and requirements</h2><table>${row('Slump (in)',R.meas.slump)}${row('Air (%)',R.meas.air)}${row('Concrete temp (°F)',R.meas.ctemp)}${row('Ambient temp (°F)',R.meas.atemp)}${row('Water adjustments',R.water)}${row('Material consistency',R.consistency)}${row('Crew / total / waiting / rework person-hours',[R.labor.crew,R.labor.total,R.labor.wait,R.labor.rework].join(' / '))}${row('Additional finishing passes',R.labor.passes)}${row('Accepted area (ft²)',R.labor.area)}${row('Person-hours per 100 ft²',o.laborPer100ft2==null?'':o.laborPer100ft2.toFixed(2))}${R.gates.map(g=>row(g.req,g.status)).join('')}</table>
 <h2 style="font-size:14pt">Notes</h2><p>${esc(R.notes)}</p>${R.photos.map(p=>`<img src="${p.data}" style="width:30%;margin:4px">`).join('')}`;
 try{window.print()}catch(e){toast('Printing is not available in this preview. Export JSON or CSV instead.')}}
build();
}
