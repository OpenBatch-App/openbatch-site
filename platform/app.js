/* OpenBatch Platform · public build P1.1
   Self-hosted at openbatch.app/platform/. No provider runtime, no live external connections.
   Every figure is read from ../data/ob-ds-pe1.json (OB-DS-PE1), the dataset the website also publishes.
   Internal strategy, economics, fleet, advisor and risk content are not part of this build. */
(function(){
'use strict';
const {useState,useMemo,useEffect,useRef}=React;
const html=htm.bind(React.createElement);
const BUILD='P1.2';
const DATA_URL='../data/ob-ds-pe1.json';
const SITE='../';

/* =====================================================================
   LAYER 1 — CONSTANTS, UNITS, FORMATTING (pure)
   ===================================================================== */
const YD3_M3=0.764555,FT2_M2=0.09290304,LB_KG=0.45359237,PSI_MPA=0.00689476,FT3_YD3=27,WATER_PCF=62.4;
const f=(n,d=0)=>(n==null||!isFinite(n))?'—':Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(n,d=1)=>(n==null||!isFinite(n))?'—':f(n*100,d)+'%';
const UN={
 vol:(v,m)=>m?{v:v*YD3_M3,u:'m³',d:2}:{v,u:'yd³',d:2},
 str:(v,m)=>m?{v:v*PSI_MPA,u:'MPa',d:1}:{v,u:'psi',d:0},
 tF:(v,m)=>m?{v:(v-32)*5/9,u:'°C',d:1}:{v,u:'°F',d:0},
 len:(v,m)=>m?{v:v*25.4,u:'mm',d:0}:{v,u:'in',d:2},
 mass:(v,m)=>m?{v:v*LB_KG,u:'kg',d:1}:{v,u:'lb',d:1},
 area:(v,m)=>m?{v:v*FT2_M2,u:'m²',d:0}:{v,u:'ft²',d:0},
 lbyd:(v,m)=>m?{v:v*0.593276,u:'kg/m³',d:0}:{v,u:'lb/yd³',d:0},
 dens:(v,m)=>m?{v:v*16.0185,u:'kg/m³',d:0}:{v,u:'lb/ft³',d:1}};
const uf=(o,d)=>f(o.v,d??o.d)+' '+o.u;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get(k,d){try{const v=localStorage.getItem('obp.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('obp.'+k,JSON.stringify(v))}catch(e){}}};
function useLS(k,d){const [v,setV]=useState(()=>ls.get(k,d));useEffect(()=>ls.set(k,v),[k,v]);return [v,setV]}
const toCSV=rows=>{if(!rows.length)return '';const ks=Object.keys(rows[0]);const q=x=>{const s=x==null?'':typeof x==='object'?JSON.stringify(x):String(x);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};return [ks.join(','),...rows.map(r=>ks.map(k=>q(r[k])).join(','))].join('\n')};
const parseCSV=t=>{const rows=[];let row=[],cur='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'&&t[i+1]==='"'){cur+='"';i++}else if(c==='"')q=false;else cur+=c}else if(c==='"')q=true;else if(c===','){row.push(cur);cur=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=c}if(cur||row.length){row.push(cur);rows.push(row)}const h=rows.shift()||[];return rows.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(h.map((k,i)=>[k.trim(),r[i]])))};
function download(name,text,type){try{const b=new Blob([text],{type:type||'text/plain'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},500);return true}catch(e){return false}}

/* =====================================================================
   LAYER 2 — DATASET MODEL (built once from OB-DS-PE1; nothing hard-coded)
   ===================================================================== */
/* status → badge class and label. Status is the verification state; evidence is the kind of source. */
const STATUS={'reported':['reported','Reported'],'measured':['primary','Measured'],'calculated':['calculated','Calculated'],'under review':['review','Under review'],'withdrawn':['withdrawn','Withdrawn'],'conflicting':['conflict','Conflicting'],'planned':['planned','Planned'],'awaiting data':['pending','Awaiting data']};
const EVID={'primary report':'primary','third-party, reported':'reported','reported':'reported','crew-reported':'observation','calculated':'calculated','withdrawn':'withdrawn','conflicting reports':'conflict','conflicting':'conflict'};
const PROV={primary:'Primary report',epd:'Verified EPD (declared product)',reported:'Reported',calculated:'Calculated',estimated:'Estimated',simulated:'Simulated',observation:'Crew or contractor observation',sample:'Illustrative sample',pending:'No data yet',review:'Under review',withdrawn:'Withdrawn',conflict:'Conflicting',planned:'Planned',proposed:'Proposed'};
const UR_NOTE='Under review';

function buildModel(ds){
 if(!ds||!ds.phase1||!Array.isArray(ds.phase1.results)||!ds.platform)throw new Error('The dataset file is missing required sections.');
 const P=ds.platform;
 const all=[...ds.phase1.results.map(r=>({...r,origin:'site'})),...(P.measurements||[]).map(r=>({...r,origin:'platform'}))];
 const M={};all.forEach(r=>{M[r.id]={...r,...(P.meta[r.id]||{})}});
 const lib={};(ds.libraryRecords||[]).forEach(r=>lib[r.id]=r);
 const reviews=(P.reviews||[]).map(r=>({...r}));
 const counts={};reviews.forEach(r=>counts[r.status]=(counts[r.status]||0)+1);
 const open=reviews.filter(r=>['Under review','Conflicting'].includes(r.status));
 const rq={};((ds.research||{}).questions||[]).forEach(q=>rq[q.id]=q);
 return {ds,P,M,all,lib,reviews,counts,open,rq,rev:ds.build&&ds.build.revision||ds.dataset.revision,cm:P.carbonModel};
}
/* a measurement must exist; a missing one is shown as missing, never replaced by a sample number */
function mget(D,id){return D.M[id]||{id,missing:true,measure:id,value:null,unit:'',status:'awaiting data',note:'Record not found in the dataset'}}
const isOld=m=>!!m&&m.status==='withdrawn';
const needsMark=m=>m&&(m.status==='under review'||m.status==='conflicting');
function mval(m,metric,d){
 if(!m||m.missing)return '—';
 if(m.value_min!=null&&m.value_max!=null){const a=conv(m.value_min,m.unit,metric),b=conv(m.value_max,m.unit,metric);return f(a.v,d??a.d)+'–'+f(b.v,d??b.d)+' '+a.u}
 if(m.value==null)return '—';
 if(m.unit==='count'&&m.value===0)return 'None'; /* a team report, not a measured zero */
 const c=conv(m.value,m.unit,metric);return f(c.v,d??c.d)+(c.u?' '+c.u:'');
}
function conv(v,u,metric){
 if(u==='psi')return UN.str(v,metric);
 if(u==='in')return UN.len(v,metric);
 if(u==='°F')return UN.tF(v,metric);
 if(u==='ft²')return {...UN.area(v,metric),d:0};
 if(u==='yd³')return {...UN.vol(v,metric),d:metric?1:(Number.isInteger(v)?0:1)};
 if(u==='%')return {v,u:'%',d:v<0.1?3:1};
 if(u==='count')return {v,u:'',d:0};
 if(u==='min'||u==='min elapsed')return {v,u:'min',d:0};
 return {v,u,d:0};
}
const hm=mins=>Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0')+' min';

/* carbon engine (unchanged arithmetic from the prototype; inputs come from the dataset model) */
function carbonCalc(items,basis){
 const g=id=>+((items.find(e=>e.id===id)||{}).value)||0;
 const s1=g('cement'),s2=g('mixed'),place=g('buggy'),fib=g('fiber'),cur=g('blanket'),conv=g('conv');
 const other=s2-s1, s3=s2+place+fib+cur;
 const vM=basis.volumeYd3*YD3_M3, aM=basis.areaFt2*FT2_M2;
 const warn=[];
 if(other<0)warn.push('Mixed-concrete subtotal is smaller than the cement contribution. State 2 must include State 1; check for omission.');
 const per=x=>({yd3:x/basis.volumeYd3,m3:x/vM,ft2:x/basis.areaFt2,m2:x/aM});
 return {s1,s2,s3,other,place,fib,cur,conv,red:conv>0?1-s3/conv:NaN,avoided:conv-s3,p1:per(s1),p2:per(s2),p3:per(s3),pc:per(conv),warn,cementMassT:basis.cementLbYd3*basis.volumeYd3*LB_KG/1000};
}
/* Scenario total. Cement scales with volume, cement content and the GWP factor; the other mixed-concrete
   inputs scale with volume only; placement, fiber and curing are fixed project quantities. At the model
   basis with multiplier 1 it returns the recorded State 3 total. */
function carbonScenario(items,basis,{vol,cem,k}){
 const c=carbonCalc(items,basis), v=vol/basis.volumeYd3;
 const s1=c.s1*v*(cem/basis.cementLbYd3)*k, other=c.other*v, fixed=c.place+c.fib+c.cur;
 return {s1,other,fixed,s2:s1+other,s3:s1+other+fixed};
}
function epdSensitivity(c,mults){return mults.map(k=>{const t=c.s3-c.s1+c.s1*k;return {k,total:t,red:1-t/c.conv}})}
function breakEvenEPD(c,target){return ((1-target)*c.conv-(c.s3-c.s1))/c.s1}

/* Mix design: trial calculations only. Unit costs were removed from the public build. */
const MIXK=[['opc','Portland cement'],['ssc','Point Edwards binder ("Super Slag" in the laboratory record)'],['slag','Slag cement (GGBFS)'],['fa','Fly ash / other SCM']];
const MIX_OLD={name:'Illustrative SSC pavement mix (v1.0)',basis:'illustrative',binder:658,opc:0,ssc:100,slag:0,fa:0,coarse:1780,fine:1360,mcC:1.5,absC:1.0,mcF:5.0,absF:1.2,wcm:0.35,fiber:5.2,air:2.0,admix:0,vol:28,
 sg:{opc:3.15,ssc:3.15,slag:2.90,fa:2.30,coarse:2.65,fine:2.62,fiber:0.91,admix:1.10},
 ef:{opc:0.92,ssc:0.0934,slag:0.10,fa:0.01,coarse:0.0045,fine:0.0040,water:0.0003,fiber:2.6,admix:1.5},
 clk:{opc:0.92,ssc:null,slag:0,fa:0}};
const MIX0={...MIX_OLD,name:'Point Edwards final laboratory batch (nominal ×36)',basis:'lab',binder:800,coarse:1395.12,fine:1392.56,mcC:0,absC:0,mcF:0,absF:0,wcm:0.3327,fiber:0,air:0,
 sg:{...MIX_OLD.sg,ssc:3.15,coarse:2.76,fine:2.65}};
const MIXREF={...MIX_OLD,name:'Conventional OPC reference (illustrative)',basis:'illustrative',binder:564,opc:100,ssc:0,wcm:0.45,coarse:1800,fine:1400,fiber:0,air:2.0,sg:{...MIX_OLD.sg,coarse:2.65,fine:2.62}};
function mixProblems(m,r){
 const p=[],n=v=>typeof v==='number'&&isFinite(v),parts=[m.opc,m.ssc,m.slag,m.fa];
 if(!(m.binder>0))p.push('Total cementitious must be above 0');
 if(!parts.every(v=>n(v)&&v>=0)||!(parts.reduce((a,b)=>a+b,0)>0))p.push('Binder proportions must be 0 or more and add up to more than 0');
 if(!(m.wcm>0&&m.wcm<=1.5))p.push('w/cm must be above 0 and no more than 1.5');
 if(![m.coarse,m.fine,m.fiber,m.admix].every(v=>n(v)&&v>=0))p.push('Aggregate, fiber and admixture can’t be negative');
 if(!(m.air>=0&&m.air<=25))p.push('Air content must be from 0 to 25%');
 if(![m.mcC,m.absC,m.mcF,m.absF].every(v=>n(v)&&v>=0&&v<=30))p.push('Moisture and absorption must be from 0 to 30%');
 if(!Object.values(m.sg).every(v=>v>0))p.push('Specific gravity must be above 0');
 if(!Object.values(m.clk).every(v=>v==null||v>=0&&v<=1))p.push('Clinker fraction must be from 0 to 1');
 if(!(m.vol>0))p.push('Concrete volume must be above 0');
 if(!p.length&&r.batchW<0)p.push('The aggregates carry more water than the mix calls for');
 return p;
}
function calcMix(m){
 const tot=(m.opc+m.ssc+m.slag+m.fa)||1, B={};
 MIXK.forEach(([k])=>B[k]=m.binder*m[k]/tot);
 const water=m.wcm*m.binder;
 const wetC=m.coarse*(1+m.mcC/100)/(1+m.absC/100), wetF=m.fine*(1+m.mcF/100)/(1+m.absF/100);
 const freeC=wetC-m.coarse, freeF=wetF-m.fine, batchW=water-freeC-freeF;
 const admixLb=m.admix*m.binder/100*0.0651*m.sg.admix;
 const vv=(lb,sg)=>lb/(sg*WATER_PCF);
 let solid=water/WATER_PCF+vv(m.coarse,m.sg.coarse)+vv(m.fine,m.sg.fine)+vv(m.fiber,m.sg.fiber)+vv(admixLb,m.sg.admix);
 MIXK.forEach(([k])=>solid+=vv(B[k],m.sg[k]));
 const yieldFt3=solid/(1-m.air/100), mass=m.binder+water+m.coarse+m.fine+m.fiber+admixLb, density=mass/yieldFt3, s=FT3_YD3/yieldFt3;
 const items=[...MIXK.map(([k,l])=>({k,l,lb:B[k]})),{k:'water',l:'Water (free, SSD basis)',lb:water},{k:'coarse',l:'Coarse aggregate (SSD)',lb:m.coarse},{k:'fine',l:'Sand (SSD)',lb:m.fine},{k:'fiber',l:'Macrosynthetic fiber',lb:m.fiber},{k:'admix',l:'Admixture',lb:admixLb}].filter(i=>i.lb>0);
 items.forEach(i=>{i.perYd=i.lb*s;i.co2=i.perYd*LB_KG*(m.ef[i.k]||0);i.proj=i.perYd*m.vol});
 const co2Yd=items.reduce((a,i)=>a+i.co2,0);
 const clinker=MIXK.reduce((a,[k])=>a+B[k]*(m.clk[k]||0),0), clinkerRef=m.binder*m.clk.opc, clkUnknown=MIXK.some(([k])=>B[k]>0&&m.clk[k]==null);
 const batch=[...MIXK.map(([k,l])=>({l,lb:B[k]*s})).filter(x=>x.lb>0),{l:'Batch water (moisture-corrected)',lb:batchW*s},{l:'Coarse aggregate (wet, as batched)',lb:wetC*s},{l:'Sand (wet, as batched)',lb:wetF*s},...(m.fiber?[{l:'Macrosynthetic fiber',lb:m.fiber*s}]:[]),...(admixLb?[{l:'Admixture',lb:admixLb*s}]:[])];
 const effW=water+0; /* design free water on SSD basis */
 const missing=[];
 if(m.basis==='lab'){missing.push('Laboratory yield','Aggregate moisture basis','Measured air content','Admixture identities and dosage')}
 if(!m.mcC&&!m.mcF)missing.push('Field aggregate moisture (set to 0 here)');
 if(!m.air)missing.push('Design air content (0% assumed)');
 return {B,water,effW,wetC,wetF,freeC,freeF,batchW,effUncorr:(water+freeC+freeF)/m.binder,yieldFt3,relYield:yieldFt3/FT3_YD3,density,mass,items,batch,co2Yd,co2M3:co2Yd/YD3_M3,co2Proj:co2Yd*m.vol,pcRed:clkUnknown?NaN:clinkerRef>0?1-clinker/clinkerRef:0,clkUnknown,missing};
}

/* =====================================================================
   LAYER 3 — UI PRIMITIVES
   ===================================================================== */
const Ctx=React.createContext(null);
const useD=()=>React.useContext(Ctx);
const Badge=({p,children})=>html`<span className=${'bdg b-'+p} title=${PROV[p]||p}>${children||PROV[p]||p}</span>`;
const StBadge=({s})=>{const x=STATUS[s]||['pending',s];return html`<${Badge} p=${x[0]}>${x[1]}</${Badge}>`};
const EvBadge=({e})=>e?html`<${Badge} p=${EVID[e]||'reported'}>${e.charAt(0).toUpperCase()+e.slice(1)}</${Badge}>`:null;
/* asterisk survives screen readers and print: visible star plus hidden words; the note sits beside the figure */
const UR=()=>html`<span className="ur" aria-hidden="true">*</span><span className="vh"> (under review)</span>`;
const URLegend=()=>html`<span className="urleg"><span className="ur" aria-hidden="true">*</span> Under review. The note beside each figure says what is being checked.</span>`;
const go_=p=>{location.hash=p};
const RevLink=({id,children})=>id?html`<a className="rv" href=${'#recon/'+id} title=${"Open review item "+id}>${children||id}<span aria-hidden="true">›</span></a>`:null;
const SiteLink=({to,children,cls})=>html`<a className=${cls||''} href=${SITE+to}>${children}</a>`;
const LibLink=({id,children})=>{const D=useD();const r=D&&D.lib[id];return r?html`<a href=${SITE+'research/library/'+encodeURIComponent(id)+'/'} title=${r.t}>${children||id}</a>`:html`<span className="mono" title="Not yet listed in the Research Library">${children||id}</span>`};
/* A measured figure with its asterisk (when under review) and its note directly beneath */
function Fig({id,metric,d,note=true,big}){
 const D=useD();const m=mget(D,id);
 return html`<span className="figv"><span className=${big?'tn':'tn'}>${mval(m,metric,d)}</span>${needsMark(m)?html`<${UR}/>`:null}${note&&m.note?html`<div className="urnote">${needsMark(m)?html`<b>* </b>`:null}${m.missing?html`<b>Missing: </b>`:null}${m.note}</div>`:null}</span>`;
}
function KPI({label,value,unit,p,lead,lead2,children}){return html`<div className=${'kpi'+(lead?' lead':'')+(lead2?' lead2':'')}><div className="l">${label}</div><div className="v">${value}${unit?html`<small>${unit}</small>`:null}</div><div className="kf">${p?[].concat(p).map(x=>html`<${Badge} key=${x} p=${x}/>`):null}${children}</div></div>`}
/* KPI built from a measurement id */
function MKPI({id,label,metric,lead,lead2,extra}){
 const D=useD();const m=mget(D,id);
 return html`<div className=${'kpi'+(lead?' lead':'')+(lead2?' lead2':'')}><div className="l">${label||m.measure}${m.age_days?' · '+m.age_days+' days':''}</div>
  <div className="v">${mval(m,metric)}${needsMark(m)?html`<${UR}/>`:null}</div>
  <div className="urnote grow">${needsMark(m)?html`<b>* </b>`:null}${m.note}</div>
  <div className="kf"><${StBadge} s=${m.status}/>${m.review?html`<${RevLink} id=${m.review}/>`:null}${extra}</div></div>`}
function Num({label,value,onChange,unit,step=1,min,max,id}){return html`<div className="fld"><label htmlFor=${id}>${label}</label><div className="inp"><input id=${id} type="number" inputMode="decimal" value=${value} step=${step} min=${min} max=${max} onChange=${e=>onChange(e.target.value===''?0:+e.target.value)}/>${unit?html`<span>${unit}</span>`:null}</div></div>`}
function Seg({opts,v,set,label}){return html`<div className="seg" role="group" aria-label=${label}>${opts.map(([k,l])=>html`<button key=${String(k)} className=${v===k?'on':''} aria-pressed=${v===k} onClick=${()=>set(k)}>${l}</button>`)}</div>`}
function Card({title,sub,right,children,style,cls,id}){return html`<section className=${'card'+(cls?' '+cls:'')} style=${style} id=${id}>${title||right?html`<div className="ch"><div>${title?html`<h3>${title}</h3>`:null}${sub?html`<div className="sm mut">${sub}</div>`:null}</div>${right}</div>`:null}${children}</section>`}
function Head({title,lede,right,h1id}){return html`<div className="head"><div><h1 tabIndex="-1" id=${h1id||'pageh'}>${title}</h1>${lede?html`<p className="mut">${lede}</p>`:null}</div>${right}</div>`}
function useSize(){const r=useRef(null);const [s,setS]=useState({w:600,h:280});useEffect(()=>{if(!r.current)return;const ro=new ResizeObserver(es=>{const c=es[0].contentRect;setS({w:Math.max(220,c.width),h:Math.max(160,c.height)})});ro.observe(r.current);return()=>ro.disconnect()},[]);return [r,s]}
/* a table wider than its card becomes a Tab stop, so the arrow keys can scroll it */
function Scroll({children,style}){const r=useRef(null);useEffect(()=>{const e=r.current,fit=()=>{if(e.scrollWidth>e.clientWidth+1){e.tabIndex=0;e.setAttribute('role','group');e.setAttribute('aria-label','Table, scrolls sideways')}else ['tabindex','role','aria-label'].forEach(a=>e.removeAttribute(a))};fit();const o=new ResizeObserver(fit);o.observe(e);e.firstElementChild&&o.observe(e.firstElementChild);return()=>o.disconnect()},[]);return html`<div ref=${r} className="scroll" style=${style}>${children}</div>`}
function Copy({text,label='Copy'}){const [m,setM]=useState('');return html`<button className="btn sec sm" onClick=${async()=>{try{await navigator.clipboard.writeText(text);setM('Copied')}catch(e){setM('Select the text and copy manually')}setTimeout(()=>setM(''),2200)}}>${m||label}</button>`}
function DL({name,text,type,label}){const [m,setM]=useState('');return html`<button type="button" className="btn sm" onClick=${()=>{setM(download(name,text,type)?'Downloaded':'Download blocked; use Copy');setTimeout(()=>setM(''),2400)}}>${m||label||'Download'}</button>`}
const Legend=()=>html`<div className="legend">${['primary','epd','reported','calculated','observation','review','conflict','withdrawn','simulated','sample'].map(p=>html`<${Badge} key=${p} p=${p}/>`)}</div>`;
const StChip=({s})=>html`<span className=${'st-chip st-'+String(s).replace(/\s+/g,'-')}>${s}</span>`;

/* =====================================================================
   LAYER 4 — CHARTS
   ===================================================================== */
const STRENGTH_TARGET=4000; /* study target as stated on the website; citation pending (RV-16) */
function strengthPoints(D){
 return D.all.map(r=>D.M[r.id]).filter(m=>/^Compressive strength$/.test(m.measure)&&m.status!=='withdrawn'&&isFinite(m.value)&&m.age_days>0);
}
/* Stems run from zero to each reported value. Points are never joined: no curve is fitted. */
function StrengthChart({metric}){
 const D=useD();
 const [ref,{w,h}]=useSize();const [hot,setHot]=useState(null);
 const pts=strengthPoints(D);
 const solid=pts.filter(p=>p.evidence!=='conflicting reports'), conflict=pts.filter(p=>p.evidence==='conflicting reports');
 const maxA=Math.max(60,...pts.map(p=>p.age_days))+6;
 const L=50,R=14,T=26,B=44,X=a=>L+a/maxA*(w-L-R),Y=v=>T+(5000-v)/5000*(h-T-B);
 const cv=v=>metric?f(v*PSI_MPA,1):f(v),u=metric?'MPa':'psi';
 const label=solid.map(p=>f(p.value)+' psi at '+p.age_days+' days'+(needsMark(p)?' (under review)':'')).join(', ');
 const hp=solid.find(p=>p.id===hot);
 return html`<div><div className="fig" ref=${ref}><svg role="group" aria-label=${'Reported compressive strength of fiber-free cylinders: '+label+(conflict.length?'. Differing reports are listed in the table and are not plotted':'')+'. Dashed line: 4,000 psi study target. Points are not joined.'}>
  ${[0,1000,2000,3000,4000,5000].map(v=>html`<g key=${v}><line x1=${L} x2=${w-R} y1=${Y(v)} y2=${Y(v)} stroke=${v?'var(--line)':'var(--con)'}/><text x=${L-9} y=${Y(v)+4} textAnchor="end">${cv(v)}</text></g>`)}
  <text x=${L-9} y=${T-12} textAnchor="end">${u}</text>
  <line x1=${L} x2=${w-R} y1=${Y(STRENGTH_TARGET)} y2=${Y(STRENGTH_TARGET)} stroke="var(--gr)" strokeWidth="1.5" strokeDasharray="6 4"/>
  <text x=${L+8} y=${Y(STRENGTH_TARGET)-9} className="tx-ink">Study target ${metric?'27.6 MPa':'4,000 psi'}</text>
  ${conflict.length?html`<text x=${X(14)} y=${Y(600)} textAnchor="middle" style=${{fill:'var(--warn)'}}>Differing reports: see table</text>`:null}
  ${solid.map(p=>{const x=X(p.age_days),y=Y(p.value),on=hot===p.id;return html`<g key=${p.id} className="pt" tabIndex="0" role="img" aria-label=${mval(p,metric)+' at '+p.age_days+' days, '+p.status} onPointerEnter=${()=>setHot(p.id)} onPointerLeave=${()=>setHot(null)} onFocus=${()=>setHot(p.id)} onBlur=${()=>setHot(null)}>
   <rect x=${x-16} y=${T} width="32" height=${h-T-B+26} fill="transparent"/>
   <line x1=${x} x2=${x} y1=${Y(0)} y2=${y} stroke="var(--em)" strokeWidth=${on?4:2} strokeOpacity=".32"/>
   <circle cx=${x} cy=${y} r="7" fill=${needsMark(p)?'var(--sf)':'var(--em)'} stroke="var(--em)" strokeWidth="3"/>
   <text x=${x} y=${y-16} textAnchor="middle" className="tx-val">${cv(p.value)}${needsMark(p)?html`<tspan className="tx-ur">*</tspan>`:null}</text>
   <text x=${x} y=${h-B+19} textAnchor="middle" className=${on?'tx-ink':''}>${p.age_days}</text></g>`})}
  <text x=${(L+w-R)/2} y=${h-5} textAnchor="middle">Actual test age, days</text>
 </svg>${hp?html`<div className="tip" style=${{left:Math.min(Math.max(X(hp.age_days),130),w-130),top:Math.min(Y(hp.value)+16,h-120)}}><b>${mval(hp,metric)}${needsMark(hp)?'*':''}</b> at ${hp.age_days} days<div>${(STATUS[hp.status]||[0,hp.status])[1]}. ${hp.note}</div></div>`:null}</div>
 <div className="key"><span><i className="k-dot"/>Reported</span><span><i className="k-ring"/>Reported, under review<span className="ur">*</span></span></div></div>`}
function StrengthTable({metric,compact}){
 const D=useD();const pts=strengthPoints(D).sort((a,b)=>a.age_days-b.age_days||a.value-b.value);
 return html`<${Scroll}><table><caption className="vh">Reported compressive strength by actual test age</caption><thead><tr><th>Age</th><th className="r">Reported</th><th>Status</th>${compact?null:html`<th>Specimens</th><th>Source</th>`}</tr></thead><tbody>${pts.map(p=>html`<tr key=${p.id}><td className="nw">${p.age_days} days</td><td className="r"><b>${mval(p,metric)}</b>${needsMark(p)?html`<${UR}/>`:null}</td><td><${StBadge} s=${p.status}/> <${RevLink} id=${p.review}/></td>${compact?null:html`<td className="sm">${p.specimen||'—'}</td><td className="sm"><${LibLink} id=${p.sourceId}/></td>`}</tr>`)}</tbody></table></${Scroll}>`}

/* Finishing sequence: elapsed minutes after placement began, from the site's timeline */
function FinishTimeline(){
 const D=useD();const tl=D.ds.phase1.timeline||[];const end=180,cl=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
 return html`<div className="tl"><ul>${tl.map((t,i)=>{const pt=t[1]===t[2];return html`<li key=${i}><span className="tl-l">${t[0]}</span><span className="tl-t" aria-hidden="true"><i className=${pt?'pt':/lt/.test(t[3])?'lt':''} style=${{left:t[1]/end*100+'%',width:pt?null:(t[2]-t[1])/end*100+'%'}}/></span><span className="tl-v tn">${pt?cl(t[1]):cl(t[1])+'–'+cl(t[2])}</span></li>`})}</ul>
  <div className="tl-ax" aria-hidden="true"><span/><div>${[0,60,120,180].map(t=>html`<span key=${t} style=${{left:t/end*100+'%'}}>${cl(t)}</span>`)}</div><span/></div></div>`}

/* =====================================================================
   LAYER 5 — MODULES
   ===================================================================== */
/* One row per test age: value, state of the record and the note that explains the asterisk */
function StrengthRail({metric}){
 const D=useD();const pts=strengthPoints(D).sort((a,b)=>b.age_days-a.age_days);
 return html`<ul className="rail">${pts.map(p=>html`<li key=${p.id}><div className="rail-a">${p.age_days} days</div><div><div className="rail-v">${mval(p,metric)}${needsMark(p)?html`<${UR}/>`:null}</div><div className="urnote">${needsMark(p)?html`<b>* </b>`:null}${p.note}</div><div className="kf"><${StBadge} s=${p.status}/><${RevLink} id=${p.review}/></div></div></li>`)}</ul>`}
/* The December model as one bar. It shows what the model counts, never a reduction. */
function CarbonBar(){
 const D=useD();const c=carbonCalc(D.cm.items,D.cm.basis);
 const parts=[['Cement',c.s1,'var(--c1)'],['Aggregates, sand, water, transport, batching',c.other,'var(--c2)'],['Placement, fiber and curing',c.place+c.fib+c.cur,'var(--c3)',1]];
 return html`<div><div className="big">${f(c.s3,1)}<${UR}/> <small>kg CO₂e, placed pavement</small></div>
  <div className="cbar" aria-hidden="true">${parts.map(([l,v,col])=>html`<i key=${l} style=${{flexGrow:v,background:col}}/>`)}</div>
  <ul className="clist">${parts.map(([l,v,col,m])=>html`<li key=${l}><i style=${{background:col}}/><span>${l}</span><b className="tn">${f(v,1)}${m?html`<${UR}/>`:null}</b></li>`)}</ul></div>`}
const ST_ORDER=['Under review','Conflicting','Corrected','Clarified','Revised','Withdrawn'];
function Overview({metric}){
 const D=useD();const R=D.reviews;
 const phases=[{k:'Phase I',s:'Placed October 2, 2026',t:'Field baseline: on-site batching, placement and finishing.',st:'now'},{k:'Phase II',s:'Planned',t:'Cold-weather program around conventional ready-mix delivery, placement, finishing and protected curing. Formulation proposed, not approved.'},{k:'Phase III',s:'Planned',t:'Alternative binders in separate trials. Strength target: 4,000 psi at 28 days. Exact products are to be confirmed.'}];
 const qs=(D.P.rqLinks||[]).map(l=>({...l,q:D.rq[l.rq]})).filter(x=>x.q);
 const s28=mget(D,'strength-day-28'),s59=mget(D,'strength-day-59'),target=metric?'27.6 MPa (4,000 psi)':'4,000 psi';
 const sts=[...ST_ORDER,...Object.keys(D.counts).filter(k=>!ST_ORDER.includes(k))].filter(k=>D.counts[k]);
 const fact=(id,l)=>{const m=mget(D,id);return html`<div><dt>${l}</dt><dd>${mval(m,metric)}${needsMark(m)?html`<${UR}/>`:null}</dd><dd className="n">${needsMark(m)?html`<b>* </b>`:null}${m.note}</dd></div>`};
 return html`<div className="ov">
  <section className="hero">
   <div className="hero-t">
    <p className="hero-k">Phase I field results</p>
    <h1 tabIndex="-1" id="pageh">Point Edwards Place</h1>
    <p className="hero-s">Crews mixed, placed and finished this pavement on site. Reported compressive strength was <b>${mval(s28,metric)}${needsMark(s28)?html`<${UR}/>`:null}</b> at 28 days and <b>${mval(s59,metric)}${needsMark(s59)?html`<${UR}/>`:null}</b> at 59 days against a ${target} study target. The carbon comparison remains under review.</p>
    <p className="hero-n"><b>*</b> The lab’s cylinder report stays private until MTC approves publication; no laboratory report is on file yet for 59 days. The reported tests used fiber-free cylinders.</p>
    <div className="actions"><a className="btn lg" href="#lab">Explore field results</a><a className="btn sec lg" href="#recon">See what’s under review</a></div>
   </div>
   <figure><img src=${SITE+'img/pe-screeding.jpg'} alt="Cement masons in high-visibility vests screeding and edging the fresh Phase I pavement beside a hedge" width="1333" height="1000"/><figcaption>Screeding and edging, October 2, 2026 <small>Photo: David Landrey / OpenBatch</small></figcaption></figure>
   <dl className="facts">
    <div><dt>Location</dt><dd>Woodway, WA</dd><dd className="n">Placed October 2, 2026</dd></div>
    ${fact('area','Pavement area')}
    ${fact('volume','Production volume')}
    <div><dt>Production</dt><dd>100% on site</dd><dd className="n">Mobile plant; no chemical admixtures added during field batching</dd></div>
   </dl>
  </section>

  <${Card} cls="lg" title="Compressive strength by actual test age" sub="Fiber-free cylinders, reported as MTC series 8843. Points are not joined into a curve, and no crossing date is estimated." right=${html`<a className="more" href="#lab/strength">Strength detail</a>`}>
   <div className="split"><${StrengthChart} metric=${metric}/><${StrengthRail} metric=${metric}/></div>
   <p className="cfoot">An earlier 4,505 psi figure was a transcription error and is withdrawn. It appears only in the <a href="#recon/RV-05">correction history</a>.</p>
  </${Card}>

  <div className="kpis k4">
   <${MKPI} id="flexural-day-14" label="Flexural strength (ASTM C78)" metric=${metric}/>
   <${MKPI} id="shrinkage" label="Linear shrinkage" metric=${metric}/>
   <${MKPI} id="cracks" label="Visible cracks reported" metric=${metric}/>
   <${MKPI} id="air" label="Air content" metric=${metric}/>
  </div>

  <div className="grid g2">
   <${Card} cls="lg" title="Placement day" sub="Crew-reported elapsed time from the start of placement (h:mm), not time of day. Lighter bars run up to the time shown." right=${html`<a className="more" href="#lab/fresh">Fresh and finishing</a>`}><${FinishTimeline}/></${Card}>
   <${Card} cls="lg" title="Carbon inventory" sub=${'December model on a '+f(D.cm.basis.volumeYd3)+' yd³ basis. No current carbon reduction is claimed.'} right=${html`<a className="more" href="#carbon">Carbon accounting</a>`}><${CarbonBar}/>
    <p className="cfoot"><b className="ur">*</b> Under review: volume, fiber carbon factor and reference system are being reconciled. <${RevLink} id="RV-02"/></p></${Card}>
  </div>

  <div className="grid g2">
   <${Card} cls="lg" title="Placement record" sub="Fresh properties and set times as recorded. Figures with an asterisk are being checked in the linked review item.">
    <table className="spec"><caption className="vh">Phase I placement record</caption><tbody>${[['slump-summary','Slump, project summary'],['slump-mtc','Slump, MTC field sample'],['temp-summary','Concrete temperature, summary'],['temp-mtc','Concrete temperature, MTC'],['vicat-initial','Initial set, paste (Vicat)'],['vicat-final','Final set, paste (Vicat)']].map(([id,l])=>{const m=mget(D,id),v=/vicat/.test(id);return html`<tr key=${id}><th scope="row">${l}${v?html`<div className="sm mut">Laboratory time, not from placement</div>`:null}</th><td className="r"><b>${v&&!m.missing?hm(m.value):mval(m,metric)}</b>${needsMark(m)?html`<${UR}/>`:null}</td><td className="r">${m.review?html`<${RevLink} id=${m.review}/>`:html`<${StBadge} s=${m.status}/>`}</td></tr>`})}</tbody></table>
   </${Card}>
   <${Card} cls="lg" title="How settled is the record?" sub=${D.open.length+' of '+R.length+' tracked items are still open. Counted from the current records.'} right=${html`<a className="more" href="#recon">All review items</a>`}>
    <div className="cbar thin" aria-hidden="true">${sts.map(s=>html`<i key=${s} className=${'sb-'+s.replace(/\s+/g,'-')} style=${{flexGrow:D.counts[s]}}/>`)}</div>
    <ul className="stl">${sts.map(s=>html`<li key=${s}><i className=${'sb-'+s.replace(/\s+/g,'-')}/>${s} <b className="tn">${D.counts[s]}</b></li>`)}</ul>
    <h4 className="lh">Highest priority</h4>
    <ul className="rows">${R.filter(r=>r.sev==='high').map(r=>html`<li key=${r.id}><a href=${'#recon/'+r.id}><span className="rid">${r.id}</span><span>${r.t}</span><span className="chev" aria-hidden="true">›</span></a></li>`)}</ul>
   </${Card}>
  </div>

  <${Card} cls="lg" title="What the research asks next" sub="Research questions on the website that these records inform. Deicer scaling has no Phase I data yet; it is a proposed study." right=${html`<a className="more" href="#programs">All ${((D.ds.research||{}).questions||[]).length} questions</a>`}>
    <ul className="rows q">${qs.map(x=>html`<li key=${x.rq}><a href=${SITE+'research/questions/'+x.rq+'/'}><span className="rid">${x.label}</span><span>${x.q.title}</span><span className="stage">${((D.ds.research.stages||{})[x.q.stage])||x.q.stage}</span><span className="chev" aria-hidden="true">›</span></a></li>`)}</ul>
  </${Card}>

  <${Card} cls="lg" title="Research pathway" sub="Phase I conditions were selected deliberately to establish a baseline for later phases; it is not a head-to-head trial.">
   <ol className="phz">${phases.map(p=>html`<li key=${p.k} className=${p.st||''}><b>${p.k}</b><span>${p.s}</span><p>${p.t}</p></li>`)}</ol>
  </${Card}>
  <${Card} cls="quiet" title="How to read this platform"><${URLegend}/><${Legend}/><p className="sm mut">Simulated features and illustrative samples are labeled before you use them. Drafts you enter are saved on this device only and are never sent to OpenBatch.</p></${Card}>
 </div>`}

/* ---------- Field Results & Lab ---------- */
const ROADMAP=[
 [1,'Supplied binder and lot characterization','Actual slag, clinker and sulfate ratios, phases, glass content and fineness explain Phase I behavior and lot-to-lot drift','Lot and supplier records → oxides, sulfur, phases, fineness, reactivity; control: Phase I lot','C114, C204, C109, C191, C1702; XRF, XRD/TGA, laser diffraction','Confirms the delivered binder before mix changes'],
 [2,'Premix and supersack moisture and storage stability','Moisture near the bottom of a bag reflects migration, condensation or residual moisture that shifts w/c','Package type, sample depth, storage age → moisture, discharge, set, strength','C566, C387, C109/C39; fresh to 365 d','Full premix vs binder-only with local aggregate'],
 [3,'Shrinkage and dimensional stability reproduction','Low shrinkage reflects low autogenous and drying contraction, early ettringite, or both','Binder, w/c, curing, fiber → length change, restrained cracking, mass loss','C157, C1581; 28, 56, 90+ d','Tests the shrinkage observation with matched prisms'],
 [4,'Cold-weather and accelerator screening','A compatible accelerator raises early strength without hurting set or shrinkage','40, 50, 60, 73°F × accelerator type and dose; control: no admixture','C191, C1702, C109 → C403, C39 at 1–90 d','Cold-weather placement window'],
 [5,'Fiber residual flexural performance','Macrofiber with low shrinkage improves post-crack capacity','Fiber type and dose → first-peak and residual flexural strength','C78, C1609, C143, C138, C232','Pavement design inputs'],
 [6,'Freeze-thaw, scaling and durability','Low w/c and slag pore refinement help; air, carbonation and scaling need verification','Air, w/c, curing → durability factor, scaling, resistivity','C666, C672, C1876','Exterior exposure in Pacific Northwest winters'],
 [7,'Alternative SCM and multi-binder screening','Calcined clay, natural pozzolans or limestone can supplement slag','Replacement type and level, activator and sulfate balance','C114, C204, C109, C191, C157, C39','Supply and regional scalability']];
const TRIAL_COLS=[['id','Batch ID'],['date','Date'],['binder','Binder'],['wcm','w/cm'],['slump','Slump (in)'],['air','Air (%)'],['temp','Concrete temp (°F)'],['s7','7 d (psi)'],['s28','28 d (psi)'],['notes','Notes']];

function MeasureTable({metric,filter}){
 const D=useD();
 const rows=D.all.map(r=>D.M[r.id]).filter(filter||(()=>true));
 return html`<${Scroll}><table><caption className="vh">Phase I measurements with status, specimen and source</caption><thead><tr><th>Measurement</th><th className="r">Value</th><th>Age</th><th>Status</th><th>Evidence</th><th>Specimen · curing</th><th>Source · access</th></tr></thead><tbody>${rows.map(m=>html`<tr key=${m.id} id=${'m-'+m.id}>
  <td><b>${m.measure}</b><div className="sm mut mono">${m.id}</div></td>
  <td className="r nw"><b>${mval(m,metric)}</b>${needsMark(m)?html`<${UR}/>`:null}${m.note?html`<div className="urnote" style=${{textAlign:'left',minWidth:160}}>${needsMark(m)?html`<b>* </b>`:null}${m.note}</div>`:null}</td>
  <td className="nw sm">${m.age_days==null?'—':m.age_days===0?'Fresh':m.age_days+' d'}</td>
  <td><${StBadge} s=${m.status}/>${m.review?html`<div style=${{marginTop:4}}><${RevLink} id=${m.review}/></div>`:null}</td>
  <td><${EvBadge} e=${m.evidence}/></td>
  <td className="sm" style=${{minWidth:150}}>${m.specimen||'—'}${m.curing?html`<div className="mut">Curing: ${m.curing}</div>`:null}</td>
  <td className="sm" style=${{minWidth:150}}>${m.source}${m.sourceId?html`<div><${LibLink} id=${m.sourceId}/></div>`:null}${m.access?html`<div className="mut">${m.access}</div>`:null}</td>
 </tr>`)}</tbody></table></${Scroll}>`}

function ShrinkCalc({metric}){
 const D=useD();const sh=mget(D,'shrinkage'),cmp=mget(D,'shrinkage-comparator');
 const [st,setSt]=useState(sh.value||0.022),[L,setL]=useState(40);
 const rows=[[5,''],[12.5,'About 30 × slab thickness, a common joint-spacing rule for 5 in slabs'],[20,''],[50,''],[L,'Custom']];
 return html`<${Card} title=${f(st,3)+'% shrinkage is '+f(st*1e4)+' µε: about '+f(20*12*st/100,3)+' in over a 20 ft length if unrestrained'} sub="Contraction = length × strain. This is an unrestrained geometric calculation, not a field-cracking prediction. ASTM C157 measures length change; ASTM C1581 compares cracking behavior under restrained shrinkage in laboratory specimens." right=${html`<${Badge} p="calculated"/>`}>
  <div className="note sm">Reported value: <b>${mval(sh,metric)}</b>${needsMark(sh)?html`<${UR}/>`:null} (${sh.note}). A ${mval(cmp,metric)}${needsMark(cmp)?html`<${UR}/>`:null} comparator is provisional: ${cmp.note||'its source and test conditions are not matched'}. The two are not presented as a field crack reduction.</div>
  <div className="grid g2" style=${{marginTop:10}}><div className="fgrid" style=${{alignContent:'start'}}><${Num} id="sh-s" label="Linear shrinkage" value=${st} onChange=${setSt} unit="%" step="0.001"/><${Num} id="sh-l" label="Custom length" value=${L} onChange=${setL} unit="ft"/></div>
  <${Scroll}><table><thead><tr><th className="r">Length</th><th className="r">Contraction</th><th>Note</th></tr></thead><tbody>${rows.map(([l,n],i)=>{const inch=l*12*st/100;return html`<tr key=${i}><td className="r">${metric?f(l*0.3048,2)+' m':f(l,1)+' ft'}</td><td className="r">${metric?f(inch*25.4,2)+' mm':f(inch,4)+' in'}</td><td className="sm mut">${n}</td></tr>`})}</tbody></table></${Scroll}></div>
 </${Card}>`}

function QCTools(){
 const [mw,setMw]=useState({agg:2787.68,binder:800,wc:0.333});
 const ms=[0,0.5,1,2,3,5].map(M=>{const w=mw.agg*M/100;return {M,w,gal:w/8.34,eff:mw.wc+w/mw.binder}});
 const mx=Math.max(...ms.map(x=>x.eff));
 return html`<${Card} title="Illustrative sensitivity to additional free water from aggregates" sub=${'Additional free water is calculated from the stated aggregate mass and percentage; each 1% adds '+f(mw.agg/100/mw.binder,3)+' to w/cm here. This illustration does not model total aggregate moisture or absorption.'} right=${html`<${Badge} p="calculated"/>`}>
  <div className="fgrid"><${Num} id="qw-a" label="Aggregate mass for this illustration" value=${mw.agg} onChange=${v=>setMw({...mw,agg:v})} unit="lb" step="50"/><${Num} id="qw-b" label="Total cementitious mass" value=${mw.binder} onChange=${v=>setMw({...mw,binder:v||1})} unit="lb" step="10"/><${Num} id="qw-w" label="Base w/cm" value=${mw.wc} onChange=${v=>setMw({...mw,wc:v})} step="0.01"/></div>
  <${Scroll} style=${{marginTop:8}}><table><thead><tr><th className="r">Additional free water (% of stated aggregate mass)</th><th className="r">Added water</th><th>Illustrative effective w/cm</th></tr></thead><tbody>${ms.map(x=>html`<tr key=${x.M}><td className="r">${f(x.M,1)}%</td><td className="r">${f(x.w,1)} lb · ${f(x.gal,2)} gal</td><td style=${{minWidth:150}}><div className="row" style=${{gap:8,flexWrap:'nowrap'}}><div style=${{flex:1}}><div className="bar" style=${{width:(x.eff/mx*100)+'%',height:10,background:x.eff-mw.wc>0.03?'var(--bad)':'var(--em)'}}/></div><b className="tn">${f(x.eff,3)}</b></div></td></tr>`)}</tbody></table></${Scroll}>
  <p className="sm mut">Defaults use the nominal laboratory batch basis. Field moisture corrections for Phase I are not on record (RV-14).</p>
 </${Card}>`}

function TrialLog(){
 const [rows,setRows]=useLS('trials',[]);
 const blank=Object.fromEntries(TRIAL_COLS.map(([k])=>[k,'']));
 const [fm,setFm]=useState(blank);const [msg,setMsg]=useState('');
 const add=e=>{e.preventDefault();if(!fm.id.trim()){setMsg('A batch ID is required.');return}setRows([{...fm,src:'Entered on this device',verified:false},...rows]);setFm(blank);setMsg('Draft saved on this device.')};
 const imp=e=>{const fl=e.target.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{const t=parseCSV(String(rd.result));setRows([...t.map(r=>({...blank,...r,src:'Imported file: '+fl.name,verified:false})),...rows]);setMsg(t.length+' rows imported as unverified drafts.')};rd.readAsText(fl);e.target.value=''};
 return html`<div className="grid">
  <div className="note sm"><b>Save draft on this device.</b> Bench-trial entries stay in this browser. They are not sent to OpenBatch, are not reviewed, and never appear in the public dataset. Imported rows are marked unverified.</div>
  <${Card} title="Add a bench trial draft">
   <form onSubmit=${add}><div className="fgrid">${TRIAL_COLS.map(([k,l])=>html`<div key=${k} className="fld"><label htmlFor=${'tr-'+k}>${l}</label><input id=${'tr-'+k} type="text" value=${fm[k]} onChange=${e=>setFm({...fm,[k]:e.target.value})}/></div>`)}</div>
   <div className="row" style=${{marginTop:10}}><button className="btn" type="submit">Save draft on this device</button><label className="btn sec sm" htmlFor="tr-imp">Import CSV</label><input id="tr-imp" type="file" accept=".csv,text/csv" className="vh" onChange=${imp}/>${rows.length?html`<${DL} name="openbatch-trial-drafts.csv" text=${toCSV(rows)} type="text/csv" label="Export drafts"/><button type="button" className="btn sec sm" onClick=${()=>{setRows([]);setMsg('Drafts cleared from this device.')}}>Clear drafts</button>`:null}<span className="sm mut" role="status">${msg}</span></div></form>
  </${Card}>
  <${Card} title=${rows.length+' draft'+(rows.length===1?'':'s')+' on this device'}>${rows.length?html`<${Scroll}><table><thead><tr>${TRIAL_COLS.map(([k,l])=>html`<th key=${k}>${l}</th>`)}<th>Status</th></tr></thead><tbody>${rows.map((r,i)=>html`<tr key=${i}>${TRIAL_COLS.map(([k])=>html`<td key=${k} className="sm">${r[k]}</td>`)}<td><${Badge} p="pending">Unverified</${Badge}><div className="sm mut">${r.src}</div></td></tr>`)}</tbody></table></${Scroll}>`:html`<p className="sm mut">No drafts yet.</p>`}</${Card}>
 </div>`}

const LAB_TABS=[['results','Results'],['strength','Strength'],['fresh','Fresh & finishing'],['hardened','Flexural & shrinkage'],['obs','Field observations'],['phase2','Phase II plan'],['testing','Proposed testing'],['trials','Bench trial drafts']];
function Lab({metric,sub}){
 const D=useD();const tabs=LAB_TABS;const [key,rec]=String(sub||'').split('/');
 const tab=tabs.some(t=>t[0]===key)?key:'results';
 /* #lab/results/<record> opens the table at that row */
 useEffect(()=>{if(!rec)return;const t=setTimeout(()=>{const el=document.getElementById('m-'+rec);if(!el)return;el.scrollIntoView({block:'center'});el.classList.add('found');el.tabIndex=-1;el.focus({preventScroll:true})},60);return()=>{clearTimeout(t);const el=document.getElementById('m-'+rec);el&&el.classList.remove('found')}},[sub]);
 const P2=D.P.phase2||{items:[]};
 const old=D.all.filter(isOld).length,[showOld,setShowOld]=useState(false),withOld=showOld||isOld(D.M[rec]);
 const qs=(D.P.rqLinks||[]).filter(l=>l.module==='lab').map(l=>({...l,q:D.rq[l.rq]})).filter(x=>x.q);
 return html`<div className="grid">
  <${Head} title="Field Results & Lab" lede="Phase I test results with actual test age, specimen, fiber status, curing and report access. Every figure comes from the shared dataset; items under review link to the reconciliation record." right=${html`<${URLegend}/>`}/>
  <div className="tabs" role="tablist" aria-label="Field results sections">${tabs.map(([k,l])=>html`<a key=${k} role="tab" aria-selected=${tab===k} className=${tab===k?'on':''} href=${'#lab/'+k}>${l}</a>`)}</div>
  ${tab==='results'?html`<${Card} title="Phase I measurements" sub=${'Dataset '+D.ds.dataset.id+' · revision '+D.rev+' · '+(D.all.length-old)+' current records'+(withOld?' and '+old+' withdrawn':'')} right=${html`<div className="row"><button type="button" className="btn sec sm" aria-pressed=${withOld} onClick=${()=>{if(withOld&&isOld(D.M[rec]))location.hash='#lab/results';setShowOld(!withOld)}}>${withOld?'Hide':'Show'} withdrawn values (${old})</button><a className="btn sec sm" href="#reports">Download data</a></div>`}><${MeasureTable} metric=${metric} filter=${m=>withOld||!isOld(m)}/></${Card}>
   <${Card} title="Research questions these results inform"><div className="qlist">${qs.map(x=>html`<div key=${x.rq} className="qrow"><div><b className="sm">${x.label}</b><div>${x.q.title}</div><div className="sm mut">${x.rq}${x.refs.length?'':' · no Phase I data yet'}</div></div><a className="btn sec sm" href=${SITE+'research/questions/'+x.rq+'/'}>Open question</a></div>`)}</div></${Card}>`:null}
  ${tab==='strength'?html`<div className="grid"><${Card} title="Reported compressive strength by actual test age" sub="Fiber-free cylinders. No curve is fitted and no crossing date is estimated."><${StrengthChart} metric=${metric}/></${Card}><${Card} title="Values by test age"><${StrengthTable} metric=${metric}/><p className="sm mut" style=${{marginTop:8}}>Two earlier figures have been replaced. See the correction history: <a href="#recon/RV-03">RV-03</a> (14 days) and <a href="#recon/RV-05">RV-05</a> (59 days).</p></${Card}></div>`:null}
  ${tab==='fresh'?html`<div className="kpis"><${MKPI} id="slump-summary" label="Slump, project summary" metric=${metric}/><${MKPI} id="slump-mtc" label="Slump, MTC field sample" metric=${metric}/><${MKPI} id="temp-summary" label="Concrete temperature, summary" metric=${metric}/><${MKPI} id="temp-mtc" label="Concrete temperature, MTC" metric=${metric}/><${MKPI} id="air" label="Air content" metric=${metric}/></div>
   <${Card} title="Crew-reported finishing sequence" sub="Reported elapsed times (h:mm) from the start of placement, not time of day."><${FinishTimeline}/>
    <${Scroll} style=${{marginTop:10}}><table><thead><tr><th>Step</th><th>Elapsed from start of placement</th></tr></thead><tbody>${(D.ds.phase1.timeline||[]).map((t,i)=>html`<tr key=${i}><td>${t[0]}</td><td className="tn">${t[1]===t[2]?hm(t[1]):hm(t[1])+' – '+hm(t[2])}</td></tr>`)}</tbody></table></${Scroll}>
    </${Card}>
   <${Card} title="Laboratory paste set (Vicat), reported" sub="A different measurement on a different clock"><div className="kpis"><${MKPI} id="vicat-initial" label="Initial set, paste" metric=${metric}/><${MKPI} id="vicat-final" label="Final set, paste" metric=${metric}/></div>
    <p className="sm mut" style=${{marginTop:8}}>Standard setting time is counted from when water is added to the cement, not from the start of placement, so these times should not be lined up with the crew’s. The laboratory record is still to be confirmed. See <a href="#recon/RV-11">RV-11</a>.</p></${Card}>`:null}
  ${tab==='hardened'?html`<div className="kpis"><${MKPI} id="flexural-day-14" label="Flexural strength" metric=${metric}/><${MKPI} id="shrinkage" label="Linear shrinkage" metric=${metric}/><${MKPI} id="cracks" label="Visible cracks reported" metric=${metric}/></div>
   <div className="note sm">The flexural result is one beam; its fiber content is unconfirmed and the full report is not published until the laboratory approves. The visible-crack count is a team report; the inspection date and area covered are outstanding. Neither figure implies a field crack reduction.</div>
   <${ShrinkCalc} metric=${metric}/><${QCTools}/>`:null}
  ${tab==='obs'?html`<${Card} title="Field observations" sub="Reported by the project team. Observations, not test results."><ul>${(D.ds.phase1.observations||[]).map((o,i)=>html`<li key=${i}><b>${o[0]}</b> ${o[1]} <${Badge} p="observation"/></li>`)}</ul></${Card}>`:null}
  ${tab==='phase2'?html`<${Card} title="Phase II plan" sub=${P2.summary} right=${html`<${Badge} p="planned">Planned · not approved</${Badge}>`}><${Scroll}><table><tbody>${P2.items.map(([k,v,s])=>html`<tr key=${k}><td className="mut" style=${{width:'28%'}}>${k}</td><td>${String(v).split('*').map((p,i,a)=>html`<span key=${i}>${p}${i<a.length-1?html`<${UR}/>`:null}</span>`)}</td><td><${StBadge} s=${s}/></td></tr>`)}</tbody></table></${Scroll}><p className="sm mut" style=${{marginTop:8}}>Open items are tracked in <a href="#recon/RV-12">RV-12</a>.</p></${Card}>`:null}
  ${tab==='testing'?html`<${Card} title="Proposed testing for Phase II and III" sub="Hypotheses with no data yet. Results will be published in the Research Library whatever the outcome." right=${html`<${Badge} p="proposed"/>`}><${Scroll}><table><thead><tr><th className="r">#</th><th>Workstream</th><th>Hypothesis</th><th>Variables · control</th><th>Standards and ages</th><th>Decision it informs</th></tr></thead><tbody>${ROADMAP.map(r=>html`<tr key=${r[0]}><td className="r"><b>${r[0]}</b></td><td style=${{minWidth:160}}><b>${r[1]}</b></td><td className="sm" style=${{minWidth:200}}>${r[2]}</td><td className="sm" style=${{minWidth:170}}>${r[3]}</td><td className="sm" style=${{minWidth:150}}>${r[4]}</td><td className="sm" style=${{minWidth:150}}>${r[5]}</td></tr>`)}</tbody></table></${Scroll}></${Card}>`:null}
  ${tab==='trials'?html`<${TrialLog}/>`:null}
 </div>`}

/* ---------- Carbon ---------- */
function CumulBars({c,metric}){
 const k=metric?'m3':'yd3';
 const rows=[['State 1 · Cement',c.p1[k]],['State 2 · Mixed concrete',c.p2[k]],['State 3 · Placed pavement',c.p3[k]]];
 const max=Math.max(...rows.map(r=>r[1]));
 return html`<div>${rows.map(([l,v],i)=>html`<div key=${l} className="hbar"><span style=${{fontWeight:i===2?600:400}}>${l}</span><div className="track"><div style=${{position:'absolute',left:0,top:2,bottom:2,width:(v/max*100)+'%',background:i===2?'var(--em)':'var(--em2)',borderRadius:2}}/></div><b className="tn nw">${f(v,1)}</b></div>`)}
  <p className="sm mut" style=${{marginTop:6}}>kg CO₂e per ${metric?'m³':'yd³'} on the model basis. Each state includes the one before it. No reference is drawn here, because the reference value and its boundary are under review.</p></div>`}

/* Three cumulative states drawn from the same inputs as the tables. Colour marks the state that adds a part. */
function StateChart({items,basis}){
 const [vol,setVol]=useState(basis.volumeYd3);const [hot,setHot]=useState(null);
 const g=id=>items.find(e=>e.id===id).value;
 const r=carbonScenario(items,basis,{vol,cem:basis.cementLbYd3,k:1}),max=carbonCalc(items,basis).s3;
 const parts=[['Cement',r.s1,1],['Aggregates, sand, water, transport, batching',r.other,2],['Buggy placement',g('buggy'),3],['Fiber reinforcement',g('fiber'),3,1],['Curing blanket',g('blanket'),3]];
 const states=[[1,'Cement',r.s1],[2,'Mixed concrete',r.s2],[3,'Placed pavement',r.s3]];
 const model=vol===basis.volumeYd3;
 return html`<${Card} cls="lg" title="From cement to placed pavement" sub="Whole project, kg CO₂e. Each state contains the one before it." right=${html`<${Seg} label="Concrete volume" opts=${[[26,'26 yd³'],[28,'28 yd³'],[basis.volumeYd3,basis.volumeYd3+' yd³ model']]} v=${vol} set=${setVol}/>`}>
  <div className="sc"><div>
   ${states.map(([n,l,t])=>html`<div key=${n} className="sc-r"><div className="sc-l"><b>State ${n}</b> ${l}</div><div className="sc-b">${parts.filter(p=>p[2]<=n).map(([pl,v,st])=>html`<i key=${pl} className=${hot===pl?'on':hot?'off':''} title=${pl+': '+f(v,1)+' kg CO₂e'} onPointerEnter=${()=>setHot(pl)} onPointerLeave=${()=>setHot(null)} style=${{width:v/max*100+'%',background:'var(--c'+st+')'}}/>`)}</div><div className="sc-t tn">${f(t,1)}<${UR}/></div></div>`)}
   <p className="sm mut">${model?'The recorded December model inventory.':'The model recalculated at '+vol+' yd³, inside the reported production range. Cement and other mixed-concrete inputs scale with volume; placement, fiber and curing stay fixed.'} Not a carbon reduction claim.</p>
  </div>
  <table className="sc-p"><caption className="vh">Parts of the inventory at ${vol} cubic yards</caption><thead><tr><th>What adds to it</th><th>From</th><th className="r">kg CO₂e</th></tr></thead><tbody>${parts.map(([l,v,st,ur])=>html`<tr key=${l} className=${hot===l?'on':''} onPointerEnter=${()=>setHot(l)} onPointerLeave=${()=>setHot(null)}><td><i style=${{background:'var(--c'+st+')'}}/>${l}</td><td className="nw mut">State ${st}</td><td className="r">${f(v,1)}${ur?html`<${UR}/>`:null}</td></tr>`)}</tbody></table></div>
  <p className="cfoot"><b className="ur">*</b> The model uses ${f(g('fiber'))} kg CO₂e for the 126 lb of fiber the project lead reports as used. An earlier worksheet value of ${f(items.find(e=>e.id==='fiber').alt)} kg CO₂e stays on record.</p>
 </${Card}>`}

const CARBON_TABS=[['project','Project inventory'],['inputs','Inputs & conflicts'],['units','Per-unit intensity'],['scenario','Scenario explorer'],['epd607','Cement EPD 607'],['lca','LCA module mapping'],['history','Withdrawal history']];
function Carbon({metric,sub}){
 const D=useD();const cm=D.cm;
 const tabs=CARBON_TABS;
 const tab=tabs.some(t=>t[0]===sub)?sub:'project';
 const items=cm.items;const c=carbonCalc(items,cm.basis);
 const [sc,setSc]=useState({vol:cm.basis.volumeYd3,area:cm.basis.areaFt2,cem:cm.basis.cementLbYd3,fiberAlt:false,k:1});
 const scItems=items.map(e=>e.id==='fiber'&&sc.fiberAlt?{...e,value:e.alt}:e);
 const scOk=sc.vol>0&&sc.area>0&&sc.cem>0&&sc.k>=0;
 const scR=carbonScenario(scItems,cm.basis,sc),scS3=scR.s3,sv=(x,d=1)=>scOk?f(x,d):'—';
 const rng=[26,28].map(vol=>({vol,...carbonScenario(items,cm.basis,{vol,cem:cm.basis.cementLbYd3,k:1})}));
 const unitRows=[['Metric tonne of cement',c.s1/c.cementMassT,'kg CO₂e/t cement','State 1 only'],['Cubic yard of concrete',c.p3.yd3,'kg CO₂e/yd³','State 3'],['Cubic meter of concrete',c.p3.m3,'kg CO₂e/m³','State 3'],['Square foot of pavement',c.p3.ft2,'kg CO₂e/ft²','State 3'],['Square meter of pavement',c.p3.m2,'kg CO₂e/m²','State 3']];
 const CB=D.ds.carbon||{};
 return html`<div className="grid">
  <${Head} title="Carbon Accounting" lede="Three cumulative reporting states: State 2 contains State 1; State 3 contains State 2. The states are a reporting structure, not EN 15804 or ISO 21930 modules, and not a completed comparative life-cycle assessment." right=${html`<${Badge} p="review">Inventory under review</${Badge}>`}/>
  <div className="kpis">
   <div className="kpi lead"><div className="l">Current carbon reduction</div><div className="v">Not set</div><div className="urnote">${CB.status||'Inventory reconciliation in progress. No current carbon reduction is claimed.'}</div><div className="kf"><${RevLink} id="RV-01"/><${RevLink} id="RV-02"/></div></div>
   <${KPI} label="State 1 · Cement (model)" value=${html`${f(c.s1,1)}<${UR}/>`} unit="kg CO₂e" p="review"/>
   <${KPI} label="State 2 · Mixed concrete (model)" value=${html`${f(c.s2,1)}<${UR}/>`} unit="kg CO₂e" p="review"/>
   <${KPI} label="State 3 · Placed pavement (model)" value=${html`${f(c.s3,1)}<${UR}/>`} unit="kg CO₂e" p="review"/>
  </div>
  <div className="note sm"><b>*</b> ${cm.basisNote}</div>
  <div className="tabs" role="tablist" aria-label="Carbon sections">${tabs.map(([k,l])=>html`<a key=${k} role="tab" aria-selected=${tab===k} className=${tab===k?'on':''} href=${'#carbon/'+k}>${l}</a>`)}</div>
  ${tab==='project'?html`<${StateChart} items=${items} basis=${cm.basis}/>
    <${Card} title=${'Placed pavement at 26 and 28 yd³: '+f(rng[0].s3)+' to '+f(rng[1].s3)+' kg CO₂e'} sub="The model inventory recalculated at the reported production range. Not a carbon reduction claim." right=${html`<${Badge} p="review"/>`}>
   <${Scroll}><table><thead><tr><th>Volume</th><th className="r">State 1 · Cement</th><th className="r">State 2 · Mixed concrete</th><th className="r">State 3 · Placed pavement</th></tr></thead><tbody>${rng.map(r=>html`<tr key=${r.vol}><td>${r.vol} yd³</td><td className="r">${f(r.s1,1)}</td><td className="r">${f(r.s2,1)}</td><td className="r"><b>${f(r.s3,1)}</b><${UR}/></td></tr>`)}<tr><td>30 yd³ (December model basis)</td><td className="r">${f(c.s1,1)}</td><td className="r">${f(c.s2,1)}</td><td className="r">${f(c.s3,1)}<${UR}/></td></tr></tbody></table></${Scroll}>
   <p className="sm mut"><b>*</b> ${(CB.range||{}).note}</p>
  </${Card}>
  <${Card} title="Still being reconciled"><ul className="sm">${(CB.reconcile||[]).map((r,i)=>html`<li key=${i}>${r}</li>`)}</ul><p className="sm mut">${CB.method} See <${LibLink} id="VIS-14R">graphic 14R</${LibLink}> in the library.</p><p className="sm mut">${CB.notLCA}</p></${Card}>`:null}
  ${tab==='inputs'?html`<${Card} title="Model inputs as recorded" sub=${cm.label+' · every value retained; conflicting values shown side by side'}>
   <${Scroll}><table><thead><tr><th>Input</th><th>State · module</th><th className="r">Model value</th><th className="r">Other value on record</th><th>Evidence</th><th>Source</th><th>Open question</th></tr></thead><tbody>${items.map(e=>html`<tr key=${e.id}><td><b>${e.label}</b></td><td className="sm">${e.state?'State '+e.state:'Reference'}<div className="mut">${e.lca}</div></td><td className="r tn nw">${f(e.value,2)}${e.alt!=null?html`<${UR}/>`:null}</td><td className="r tn nw">${e.alt!=null?f(e.alt,2):'—'}</td><td><${EvBadge} e=${e.evidence}/></td><td className="sm" style=${{minWidth:200}}>${e.source}<div>${(e.sourceIds||[]).map(s=>html`<span key=${s} style=${{marginRight:6}}><${LibLink} id=${s}/></span>`)}</div></td><td className="sm" style=${{minWidth:160}}>${e.open}</td></tr>`)}</tbody></table></${Scroll}>
   <p className="sm mut">Benchmark: ${CB.benchmark}</p>
  </${Card}>`:null}
  ${tab==='units'?html`<div className="grid g21"><${Card} title="Carbon intensity by reporting unit (model)" sub=${'December model basis: '+f(cm.basis.volumeYd3)+' yd³ · '+f(cm.basis.areaFt2)+' ft². A cubic yard or square foot is a reporting unit and does not by itself show equivalent function. Per-unit values are kept apart from project totals.'}>
   <${Scroll}><table><thead><tr><th>Per</th><th className="r">Phase I model</th><th>Unit</th><th>Scope</th></tr></thead><tbody>${unitRows.map(([l,v,u,s])=>html`<tr key=${l}><td>${l}</td><td className="r">${f(v,v<10?3:1)}<${UR}/></td><td className="mut">${u}</td><td className="mut">${s}</td></tr>`)}</tbody></table></${Scroll}>
   <p className="sm"><b>*</b> On the 30 yd³ and 1,800 ft² model basis. The latest reported values are 26–28 yd³ and 1,860 ft²; see <a href="#recon/RV-02">RV-02</a>.</p></${Card}>
   <${Card} title="Per-unit intensity by state"><${CumulBars} c=${c} metric=${metric}/></${Card}></div>`:null}
  ${tab==='scenario'?html`<div className="grid g21"><${Card} cls="scen" title="Scenario explorer" sub="Change the basis or choose the other value on record to see how the model responds. Scenario outputs are hypothetical, are not results, and are never shown as the project figure." right=${html`<${Badge} p="simulated">Scenario</${Badge}>`}>
   <div className="fgrid">
    <${Num} id="sc-vol" label="Volume basis" value=${sc.vol} onChange=${v=>setSc({...sc,vol:v})} unit="yd³" step="0.5"/>
    <${Num} id="sc-area" label="Pavement area" value=${sc.area} onChange=${v=>setSc({...sc,area:v})} unit="ft²" step="10"/>
    <${Num} id="sc-cem" label="Cement content" value=${sc.cem} onChange=${v=>setSc({...sc,cem:v})} unit="lb/yd³" step="10"/>
    <${Num} id="sc-k" label="Cement-product GWP factor multiplier" value=${sc.k} onChange=${v=>setSc({...sc,k:v})} step="0.05"/>
   </div>
   <div className="row" style=${{marginTop:10}}>
    <label className="row sm" style=${{gap:6}}><input type="checkbox" checked=${sc.fiberAlt} onChange=${e=>setSc({...sc,fiberAlt:e.target.checked})}/> Use ${f(items.find(e=>e.id==='fiber').alt)} kg fiber value</label>
   </div>
   <div className="row" style=${{marginTop:8}}><button className="btn sec sm" onClick=${()=>setSc({...sc,vol:26})}>26 yd³</button><button className="btn sec sm" onClick=${()=>setSc({...sc,vol:28})}>28 yd³</button><button className="btn sec sm" onClick=${()=>setSc({...sc,vol:28.7})}>28.7 yd³ nominal</button><button className="btn sec sm" onClick=${()=>setSc({vol:cm.basis.volumeYd3,area:cm.basis.areaFt2,cem:cm.basis.cementLbYd3,fiberAlt:false,k:1})}>Reset</button></div>
   <p className="sm mut">Volume scales the cement and the other mixed-concrete inputs. Cement content and the GWP factor multiplier change State 1 only; aggregate is not re-proportioned. Placement, fiber and curing stay fixed. Area changes only the per-area value. Reset returns the recorded 30 yd³ inventory.</p>
  </${Card}>
  <${Card} cls="scen" title="Scenario output (hypothetical)" right=${html`<${Badge} p="simulated">Scenario</${Badge}>`}>
   <div className="rgrid">
    <div className="res"><div className="l">State 3 total</div><div className="v">${sv(scS3)} kg</div></div>
    <div className="res"><div className="l">State 1 · Cement</div><div className="v">${sv(scR.s1)} kg</div></div>
    <div className="res"><div className="l">State 2 · Mixed concrete</div><div className="v">${sv(scR.s2)} kg</div></div>
    <div className="res"><div className="l">Per ${metric?'m³':'yd³'}</div><div className="v">${sv(metric?scS3/(sc.vol*YD3_M3):scS3/sc.vol)} kg</div></div>
    <div className="res"><div className="l">Per ${metric?'m²':'ft²'}</div><div className="v">${sv(metric?scS3/(sc.area*FT2_M2):scS3/sc.area,3)} kg</div></div>
   </div>
   <p className="sm mut" style=${{marginTop:8}}>No reference or percentage reduction is shown here. A comparison needs a reconciled inventory, a cited reference with the same boundary and equivalent reinforcement (<a href="#recon/RV-02">RV-02</a>, <a href="#recon/RV-16">RV-16</a>).</p>
  </${Card}></div>`:null}
  ${tab==='epd607'?html`<div className="grid g21"><${Card} title="EPD 607 and the State 1 cement contribution" sub="NewCem slag cement · Amrize Seattle plant (formerly Lafarge)" right=${html`<${Badge} p="epd"/>`}>
   <dl className="kv"><dt>Declared product</dt><dd>NewCem slag cement</dd><dt>Declared unit</dt><dd>1 metric tonne; modules A1–A3</dd><dt>Data / issue / validity</dt><dd>2022 inventory data · issued Dec 2023 · valid to Dec 2028</dd><dt>Verification</dt><dd>Independently verified to ISO 14025:2006, LCA to ISO 14044, ASTM International program operator</dd><dt>PCR</dt><dd>ISO 21930:2017; NSF PCR for Slag Cement v2.0</dd><dt>GWP100 (AR5)</dt><dd><b>93.4 kg CO₂e/t</b></dd><dt>Composition</dt><dd>90% granulated blast-furnace slag; 10% combined gypsum, limestone and cement kiln dust</dd></dl>
   <p className="sm mut" style=${{marginTop:8}}>Source: <${LibLink} id="EPD-607"/></p>
  </${Card}><${Card} title="Reproduction">
   <div className="res"><div className="l">Cement mass (model basis)</div><div className="v">${f(cm.basis.cementLbYd3)} × ${f(cm.basis.volumeYd3)} × 0.45359 / 1000 = ${f(c.cementMassT,3)} t</div></div>
   <div className="res" style=${{marginTop:8}}><div className="l">State 1</div><div className="v">${f(c.cementMassT,3)} t × 93.4 = ${f(c.s1,2)} kg</div></div>
   <h4 style=${{margin:'12px 0 4px'}}>Not established</h4><ul className="sm" style=${{paddingLeft:18,margin:0}}><li>That the delivered binder lot matches the EPD product (<a href="#recon/RV-15">RV-15</a>)</li><li>The field binder mass and actual volume (<a href="#recon/RV-02">RV-02</a>)</li><li>Verification of any comparison</li></ul>
  </${Card}></div>`:null}
  ${tab==='lca'?html`<${Card} title="Inventory items mapped to life-cycle modules" sub="Indicative mapping, to be confirmed against the product category rules used.">
   <${Scroll}><table><thead><tr><th>Inventory item</th><th>Reporting state</th><th>Indicative module</th><th className="r">kg CO₂e (model)</th></tr></thead><tbody>${items.filter(e=>e.state).map(e=>html`<tr key=${e.id}><td>${e.label}</td><td>State ${e.state}</td><td className="sm">${e.lca}</td><td className="r">${f(e.value,2)}${e.alt!=null?html`<${UR}/>`:null}</td></tr>`)}<tr><td>Delivery of finished concrete to site</td><td>—</td><td className="sm">A4 (about zero: produced on site)</td><td className="r">0.00</td></tr></tbody></table></${Scroll}>
   <p className="sm mut">State 2 includes the cement row; do not add them together.</p>
   <p className="sm mut">The zero row covers delivery of finished concrete only. Inbound materials and batching are inside the State 2 subtotal, and placement, fiber and curing are listed separately. Their quantities, factors and allocation remain under review.</p>
  </${Card}>`:null}
  ${tab==='history'?html`<${Card} title="Withdrawal history" sub="Each withdrawn figure is kept with its own basis. They are never combined or averaged, and none is a current result." right=${html`<${Badge} p="withdrawn"/>`}>
   <${Scroll}><table><thead><tr><th>Figure</th><th>Basis</th><th>Status</th><th>Date</th><th>Why withdrawn</th></tr></thead><tbody>${(cm.withdrawn||[]).map(w=>html`<tr key=${w.id}><td><s>${w.label}</s><div className="sm mut mono">${w.id}</div></td><td className="sm">${w.basis}</td><td><${Badge} p="withdrawn">${w.status}</${Badge}></td><td className="nw sm">${w.date}</td><td className="sm">${w.why}</td></tr>`)}<tr><td><s>About 77% banner</s></td><td className="sm">Rounded headline derived from the conditional range above</td><td><${Badge} p="withdrawn">Withdrawn</${Badge}></td><td className="nw sm">2026-12-06</td><td className="sm">Retired with the range it summarized. No savings claim is made.</td></tr></tbody></table></${Scroll}>
   <p className="sm mut">See <a href="#recon/RV-01">RV-01</a>.</p>
  </${Card}>`:null}
 </div>`}

/* ---------- Research Library (same records and IDs as the website library) ---------- */
const LCOLS=[['field','Field projects and case studies'],['tn','Technical Notes'],['ti','Technical Insights'],['chem','Material chemistry and binders'],['con','Constructability, field observation and skilled trades'],['mfg','Manufacturing, process control and QA'],['env','Environmental accounting and whole-life performance'],['ref','Foundational References and Guidelines'],['meth','Research methods, standards and external reading'],['vis','Visual resources and photographs'],['edu','Education, presentations and workshops']];
const LPH=['Point Edwards Phase I','Point Edwards Phase II (planned)','Point Edwards Phase III (planned)','Program-wide'];
const LEV={measured:['primary','Measured'],epd:['epd','Verified EPD (declared product)'],reported:['reported','Project-reported'],calculated:['calculated','Calculated'],illustrative:['sample','Illustrative'],proposed:['proposed','Proposed']};
/* what a visitor can open; mirrors the website's access labels */
function access(r){
 if(r.id==='OB-DS-PE1')return ['dl','Public · download JSON'];
 if(r.vis)return ['view','View graphic on the website'];
 if(r.go&&/^https?:/.test(r.go[0]))return ['dl','External · open source'];
 if(r.st==='external')return ['view','External reference · citation'];
 if(r.st==='public')return ['view','Public · view on the website'];
 if(r.st==='restricted')return ['req','Available on request'];
 if(r.st==='planned')return ['plan','Planned title · not written yet'];
 return ['soon',r.ap||'Coming soon'];
}
function Library({sub}){
 const D=useD();const L=D.ds.libraryRecords||[];
 const [q,setQ]=useState('');const [col,setCol]=useState('');const [ph,setPh]=useState('');const [ev,setEv]=useState('');
 const sel=sub&&D.lib[decodeURIComponent(sub)];
 const ql=q.trim().toLowerCase();
 const rows=L.filter(r=>(access(r)[0]!=='plan'||ql)&&(!col||r.c===col||r.also===col)&&(ph===''||String(r.ph)===ph)&&(!ev||r.ev===ev)&&(!ql||[r.id,r.t,r.ab,r.au].join(' ').toLowerCase().includes(ql)));
 const hidden=L.filter(r=>access(r)[0]==='plan').length;
 const exportRows=rows.map(r=>({id:r.id,title:r.t,kind:r.kind,author:r.au,date:r.d,version:r.v,evidence:r.ev,access:access(r)[1],website:'https://openbatch.app/research/library/'+encodeURIComponent(r.id)+'/'}));
 if(sel){const r=sel;const a=access(r);return html`<div className="grid">
  <a className="back" href="#library">← All library records</a>
  <${Head} title=${r.t} lede=${r.id+' · '+(r.kd||r.kind)+' · '+(LPH[r.ph]||'')}/>
  <div className="grid g21"><${Card} title="Abstract"><p>${a[0]==='plan'?'Planned title. No content has been written yet.':r.ab}</p>
   ${r.src&&r.src.length?html`<h4>Sources</h4><ul className="sm">${r.src.map((s,i)=>html`<li key=${i}>${s}</li>`)}</ul>`:null}
   ${r.hist&&r.hist.length?html`<h4>History</h4><ul className="sm">${r.hist.map((h,i)=>html`<li key=${i}><b>${h[0]}</b> ${h[1]}</li>`)}</ul>`:null}</${Card}>
  <${Card} title="Record"><dl className="kv"><dt>Author</dt><dd>${r.au}</dd><dt>Date</dt><dd>${r.d}</dd><dt>Version</dt><dd>${r.v}</dd><dt>Evidence</dt><dd><${Badge} p=${(LEV[r.ev]||['reported'])[0]}>${(LEV[r.ev]||[0,r.ev])[1]}</${Badge}></dd><dt>Access</dt><dd>${a[1]}</dd><dt>Use</dt><dd>${r.ap||'—'}</dd></dl>
   <p className="sm mut">Reuse terms are set per record. No blanket license applies to the library.</p>
   <div className="row" style=${{marginTop:10}}><a className="btn sm" href=${SITE+'research/library/'+encodeURIComponent(r.id)+'/'}>Open on the website</a>${r.go&&/^https?:/.test(r.go[0])?html`<a className="btn sec sm" href=${r.go[0]} rel="noopener">${r.go[1]}</a>`:null}</div>
   ${r.rel&&r.rel.length?html`<h4 style=${{marginTop:12}}>Related</h4><div className="row" style=${{gap:6}}>${r.rel.map(id=>D.lib[id]?html`<a key=${id} className="chip" href=${'#library/'+encodeURIComponent(id)}>${id}</a>`:html`<span key=${id} className="chip">${id}</span>`)}</div>`:null}
  </${Card}></div></div>`}
 return html`<div className="grid">
  <${Head} title="Research Library" lede=${'The same '+L.length+' records and IDs as the website library. Access is shown for each record; held reports are listed by title only.'} right=${html`<div className="row"><${DL} name="openbatch-library-records.csv" text=${toCSV(exportRows)} type="text/csv" label="Export list (CSV)"/><a className="btn sec sm" href=${SITE+'research/library/'}>Library on the website</a></div>`}/>
  <${Card}>
   <div className="fgrid">
    <div className="fld"><label htmlFor="lb-q">Search</label><input id="lb-q" type="search" value=${q} onChange=${e=>setQ(e.target.value)} placeholder="ID, title, author"/></div>
    <div className="fld"><label htmlFor="lb-c">Collection</label><select id="lb-c" value=${col} onChange=${e=>setCol(e.target.value)}><option value="">All collections</option>${LCOLS.map(([k,l])=>html`<option key=${k} value=${k}>${l}</option>`)}</select></div>
    <div className="fld"><label htmlFor="lb-p">Project</label><select id="lb-p" value=${ph} onChange=${e=>setPh(e.target.value)}><option value="">All</option>${LPH.map((p,i)=>html`<option key=${i} value=${String(i)}>${p}</option>`)}</select></div>
    <div className="fld"><label htmlFor="lb-e">Evidence</label><select id="lb-e" value=${ev} onChange=${e=>setEv(e.target.value)}><option value="">All</option>${Object.entries(LEV).map(([k,v])=>html`<option key=${k} value=${k}>${v[1]}</option>`)}</select></div>
   </div>
   <p className="sm mut" role="status" style=${{marginTop:8}}>${rows.length} record${rows.length===1?'':'s'} shown${!ql&&hidden?' · '+hidden+' planned titles appear when you search':''}</p>
  </${Card}>
  <div className="grid g3">${rows.map(r=>{const a=access(r);return html`<a key=${r.id} className="item" href=${'#library/'+encodeURIComponent(r.id)}><span className="rid">${r.id} · ${r.kd||r.kind}</span><b>${r.t}</b><p className="sm mut">${a[0]==='plan'?'Planned title. No content has been written yet.':(r.ab.length>140?r.ab.slice(0,140).replace(/\s+\S*$/,'')+'…':r.ab)}</p><span className="item-f"><span>${a[1]}</span><${Badge} p=${(LEV[r.ev]||['reported'])[0]}>${(LEV[r.ev]||[0,r.ev])[1]}</${Badge}></span></a>`})}</div>
 </div>`}

/* ---------- Research Programs (entry to the website's program directory) ---------- */
function fillDisplay(D,t,metric){return String(t||'').split(/(\{[^}]+\})/).map((p,i)=>{const m=/^\{(.+)\}$/.exec(p);if(!m)return p;const r=mget(D,m[1]);return html`<b key=${i}>${mval(r,metric)}${needsMark(r)?html`<${UR}/>`:null}</b>`})}
function Programs({metric}){
 const D=useD();const R=D.ds.research||{};const S=R.stages||{},V=R.verification||{};
 const qs=R.questions||[];const progs=R.programs||[];
 const toModule=id=>{const l=(D.P.rqLinks||[]).find(x=>x.rq===id);return l?l.module:null};
 return html`<div className="grid">
  <${Head} title="Research Programs" lede="Research questions, their stage and what the Phase I records show so far. The full program directory lives on the website." right=${html`<a className="btn sm" href=${SITE+'research/programs/'}>Program directory on the website</a>`}/>
  ${progs.map(p=>html`<${Card} key=${p.id} title=${p.title} sub=${p.status} right=${html`<a className="btn sec sm" href=${SITE+'research/programs/'+p.id+'/'}>Open program</a>`}><p>${p.short}</p><p className="sm mut">${p.statusNote}</p></${Card}>`)}
  <${Card} title=${qs.length+' research questions'} sub="Stage and verification as published on the website. Figures come from the shared dataset.">
   <div className="qlist">${qs.map(q=>{const mod=toModule(q.id);return html`<div key=${q.id} className="qrow"><div><span className="sm mut mono">${q.id}</span><div><b>${q.title}</b></div><div className="sm">${fillDisplay(D,q.display,metric)}</div><div className="row" style=${{gap:6,marginTop:4}}><span className="chip">${S[q.stage]||q.stage}</span><span className="chip">${V[q.verification]||q.verification}</span></div></div><div className="row" style=${{gap:6}}>${mod?html`<a className="btn sec sm" href=${'#'+mod}>View data</a>`:null}<a className="btn sec sm" href=${SITE+'research/questions/'+q.id+'/'}>Question</a></div></div>`})}</div>
  </${Card}>
 </div>`}

/* ---------- Mix Design Studio: trial calculations only ---------- */
const MIX_STARTS=[['Lab batch',MIX0],['Illustrative mix',MIX_OLD],['OPC reference',MIXREF]];
function MixStudio({metric}){
 const [m,setMix]=useLS('mix',MIX0);
 const [saved,setSaved]=useLS('mixes',[]);const [msg,setMsg]=useState('');const resRef=useRef(null);
 const r=useMemo(()=>calcMix(m),[m]);
 /* any edited input makes the basis the visitor's own; volume and name do not change the mixture */
 const set=k=>v=>setMix({...m,[k]:v,basis:'user'}), keep=k=>v=>setMix({...m,[k]:v}), setSub=(g,k)=>v=>setMix({...m,basis:'user',[g]:{...m[g],[k]:v}});
 const tot=m.opc+m.ssc+m.slag+m.fa;
 const facK=[['opc','Portland cement'],['ssc','Point Edwards binder'],['slag','GGBFS'],['fa','Fly ash/SCM'],['coarse','Coarse agg.'],['fine','Sand'],['water','Water'],['fiber','Fiber'],['admix','Admixture']];
 const basisName=b=>({lab:'Laboratory batch basis (nominal ×36)',illustrative:'Illustrative inputs'}[b]||'Your inputs'),basisLabel=basisName(m.basis);
 const probs=mixProblems(m,r),good=!probs.length,ok=(x,d)=>good?f(x,d):'—',epd=m.ssc>0;
 const cmp=[m,...saved].map(x=>({x,r:calcMix(x)}));
 const co2=ok(metric?r.co2M3:r.co2Yd,1),vu=metric?'m³':'yd³';
 const maxLb=Math.max(...r.batch.map(b=>b.lb),1);
 const flash=t=>{setMsg(t);setTimeout(()=>setMsg(''),2400)};
 const volU=UN.vol(m.vol,metric);
 return html`<div className="grid">
  <${Head} title="Mix Design Studio" lede="Change an input and the results update as you type. Trial calculations only: a calculated mix is not an approved formulation and is not a strength, durability or structural qualification."/>
  <div className="startbar"><span className="sm mut">Start from</span>${MIX_STARTS.map(([l,x])=>html`<button key=${l} className="btn sec sm" onClick=${()=>{setMix({...x});flash(l+' loaded')}}>${l}</button>`)}<span className="sm mut" role="status">${msg}</span></div>
  <div className="mix">
   <div className="grid mix-in">
    <${Card} title="Binder and water" sub=${'Binder proportions normalize to 100% (currently '+f(tot)+'%)'}>
     <div className="fgrid">
      <${Num} id="m-binder" label="Total cementitious" value=${m.binder} onChange=${set('binder')} unit="lb/yd³" step="5"/>
      <${Num} id="m-wcm" label="w/cm (design, SSD)" value=${m.wcm} onChange=${set('wcm')} step="0.01"/>
     </div>
     <h4 className="lh">Binder proportions</h4>
     <div className="fgrid two">${MIXK.map(([k,l])=>html`<${Num} key=${k} id=${'m-'+k} label=${l} value=${m[k]} onChange=${set(k)} unit="%" step="5"/>`)}</div>
    </${Card}>
    <${Card} title="Aggregates, fiber and air">
     <div className="fgrid">
      <${Num} id="m-coarse" label="Coarse aggregate (SSD)" value=${m.coarse} onChange=${set('coarse')} unit="lb/yd³" step="10"/>
      <${Num} id="m-fine" label="Sand (SSD)" value=${m.fine} onChange=${set('fine')} unit="lb/yd³" step="10"/>
      <${Num} id="m-fiber" label="Macrosynthetic fiber" value=${m.fiber} onChange=${set('fiber')} unit="lb/yd³" step="0.1"/>
      <${Num} id="m-air" label="Air content" value=${m.air} onChange=${set('air')} unit="%" step="0.5"/>
     </div>
    </${Card}>
    <details className="card fold"><summary><span><b>Aggregate moisture</b><small>Coarse ${f(m.mcC,1)}%, sand ${f(m.mcF,1)}%</small></span></summary>
     <div className="fgrid two">
      <${Num} id="m-mcC" label="Coarse moisture" value=${m.mcC} onChange=${set('mcC')} unit="%" step="0.1"/>
      <${Num} id="m-absC" label="Coarse absorption" value=${m.absC} onChange=${set('absC')} unit="%" step="0.1"/>
      <${Num} id="m-mcF" label="Sand moisture" value=${m.mcF} onChange=${set('mcF')} unit="%" step="0.1"/>
      <${Num} id="m-absF" label="Sand absorption" value=${m.absF} onChange=${set('absF')} unit="%" step="0.1"/>
     </div>
     <p className="sm mut">Free water from aggregate moisture: ${f(r.freeC+r.freeF,1)} lb. Batch water = design water − free water. Without that correction the effective w/cm would be ${f(r.effUncorr,3)}.</p>
    </details>
    <details className="card fold"><summary><span><b>Admixture</b><small>${m.admix?f(m.admix,1)+' fl oz/cwt':'None'}</small></span></summary>
     <div className="fgrid two"><${Num} id="m-admix" label="Liquid admixture" value=${m.admix} onChange=${set('admix')} unit="fl oz/cwt" step="0.5"/></div>
     <p className="sm mut">US fl oz per 100 lb of total cementitious material. An illustrative input, not a recommended dose. Powder products dosed by weight cannot be entered here.</p>
    </details>
    <details className="card fold"><summary><span><b>Material factors</b><small>Specific gravity, emission factor, clinker fraction</small></span></summary>
     <p className="sm mut">Specific gravity comes from the lab sheet where recorded. The binder emission factor is the EPD 607 reference factor and its applicability to the delivered binder is pending; the others are estimates.</p>
     <${Scroll}><table><thead><tr><th>Material</th><th className="r">SG</th><th className="r">kg CO₂e/kg</th><th className="r">Clinker frac.</th></tr></thead><tbody>${facK.map(([k,l])=>html`<tr key=${k}><td>${l}</td>
      <td className="r">${m.sg[k]!=null?html`<input aria-label=${l+' specific gravity'} type="number" step="0.01" value=${m.sg[k]} onChange=${e=>setSub('sg',k)(+e.target.value||0.01)} style=${{width:74}}/>`:'1.00'}</td>
      <td className="r"><input aria-label=${l+' emission factor'} type="number" step="0.001" value=${m.ef[k]} onChange=${e=>setSub('ef',k)(+e.target.value)} style=${{width:84}}/></td><td className="r">${['opc','ssc','slag','fa'].includes(k)?html`<input aria-label=${l+' clinker fraction'} type="number" step="0.01" placeholder="n/d" value=${m.clk[k]??''} onChange=${e=>setSub('clk',k)(e.target.value===''?null:+e.target.value)} style=${{width:74}}/>`:'—'}</td></tr>`)}</tbody></table></${Scroll}>
    </details>
   </div>
   <section className="mix-out" ref=${resRef} aria-label="Trial calculation results">
    <div className="mo-h"><h3>Trial calculation</h3><${Badge} p="calculated">Not approved</${Badge}></div>
    <p className="mo-b">${good?'Your batch adds up to '+f(r.yieldFt3,2)+' ft³ by calculation. ':''}Weights and carbon below are scaled to a full cubic yard, 27 ft³. Batch basis: ${basisLabel}.</p>
    ${good?null:html`<p className="mo-m" role="alert"><b>Check these inputs:</b> ${probs.join('. ')}.</p>`}
    <dl className="mo-k">
     <div><dt>Modeled carbon</dt><dd>${co2}${epd?html`<${UR}/>`:null}<small>kg CO₂e/${vu}</small></dd></div>
     <div><dt>Calculated yield</dt><dd>${ok(r.yieldFt3,2)}<small>ft³ (${ok(r.relYield,3)} yd³)</small></dd></div>
     <div><dt>Design w/cm</dt><dd>${f(m.wcm,3)}</dd></div>
     <div><dt>Calculated density</dt><dd>${good?uf(UN.dens(r.density,metric)):'—'}</dd></div>
    </dl>
    ${epd?html`<p className="mo-b"><b className="ur">*</b> Materials only, before delivery, mixing and placement. The binder uses the EPD 607 factor for NewCem slag cement; its match to the delivered binder is under review (<a href="#recon/RV-15">RV-15</a>).</p>`:null}
    <h4>Trial weights for one cubic yard</h4>
    ${good?html`<ul className="mo-w">${r.batch.map(b=>html`<li key=${b.l}><span>${b.l}</span><b className="tn">${uf(UN.mass(b.lb,metric))}</b><i aria-hidden="true"><i style=${{width:Math.max(0,b.lb)/maxLb*100+'%'}}/></i></li>`)}</ul>`:null}
    ${r.missing.length?html`<p className="mo-m"><b>Missing inputs:</b> ${r.missing.join(' · ')}.</p>`:null}
    <details><summary>Clinker reduction and basis notes</summary>
     <p><b>Calculated clinker-mass reduction (illustrative): ${r.clkUnknown?'not documented':pct(r.pcRed,0)}.</b> Compared with the same total binder mass modeled entirely with the entered Portland-cement clinker fraction; not a comparison with the saved OPC reference.</p>
     <p>The lab batch is the Point Edwards final laboratory batch scaled nominally ×36 (800 lb/yd³ binder, w/c 0.333, no fiber row). Its absolute volumes leave a gap that is not measured air, so per-yd³ values here differ from the nominal figures until laboratory yield and air are confirmed (<a href="#recon/RV-14">RV-14</a>).</p>
     <p>The EPD 607 factor is a reference for its declared product; applicability to the delivered binder remains unconfirmed (<a href="#recon/RV-15">RV-15</a>). Other material factors are editable estimates.</p></details>
   </section>
  </div>
  <div className="grid g2">
   <${Card} title="Illustrative material quantities" sub="The trial calculation multiplied by the volume you enter" right=${html`<${Badge} p="sample">Not for field batching</${Badge}>`}>
    <div className="fgrid two"><${Num} id="m-vol" label="Concrete volume" value=${m.vol} onChange=${keep('vol')} unit="yd³" step="1"/></div>
    <${Scroll}><table style=${{marginTop:10}}><thead><tr><th>Material</th><th className="r">For ${uf(volU,metric?1:0)}</th></tr></thead><tbody>${r.batch.map(b=>html`<tr key=${b.l}><td>${b.l}</td><td className="r">${good?uf(UN.mass(b.lb*m.vol,metric),0):'—'}</td></tr>`)}</tbody></table></${Scroll}>
   </${Card}>
   <${Card} title="Compare trial calculations" sub="Your current mix and the drafts you save on this device. Each keeps its own basis, so read them as trial sums, not a measured carbon comparison.">
    <div className="row draft"><div className="fld" style=${{flex:'1 1 200px'}}><label htmlFor="m-name">Name this mix</label><input id="m-name" type="text" value=${m.name} onChange=${e=>keep('name')(e.target.value)}/></div><button className="btn" disabled=${!good} onClick=${()=>{setSaved([...saved.slice(-3),{...m,name:m.name+' · v'+(saved.length+1)}]);flash('Draft saved on this device')}}>Save draft on this device</button></div>
    <${Scroll}><table><thead><tr><th>Mix</th><th className="r">Binder</th><th className="r">w/cm</th><th className="r">Modeled kg CO₂e/yd³</th></tr></thead><tbody>${cmp.map((c,i)=>html`<tr key=${i} className=${i===0?'cur':''}><td>${c.x.name}<div className="sm mut">${i===0?'Current mix · ':''}${basisName(c.x.basis)}</div>${i>0?html`<div><button className="back" aria-label=${'Load '+c.x.name} onClick=${()=>{setMix({...c.x});flash('Draft loaded')}}>Load</button></div>`:null}</td><td className="r">${f(c.x.binder)}</td><td className="r">${f(c.x.wcm,2)}</td><td className="r">${mixProblems(c.x,c.r).length?'—':f(c.r.co2Yd,0)}${c.x.ssc>0?html`<${UR}/>`:null}</td></tr>`)}</tbody></table></${Scroll}>
    ${saved.length?html`<button className="btn sec sm" style=${{marginTop:10}} onClick=${()=>setSaved([])}>Clear saved drafts</button>`:null}
   </${Card}>
  </div>
  <button className="mixbar" onClick=${()=>resRef.current&&resRef.current.scrollIntoView({block:'start'})}><span><small>Modeled kg CO₂e/${vu}</small>${co2}</span><span><small>Yield, ft³</small>${ok(r.yieldFt3,2)}</span><span><small>w/cm</small>${f(m.wcm,3)}</span><span className="mb-g">Results ›</span></button>
 </div>`}

/* ---------- Technology Profiles (was Product Marketplace): no ordering, no pricing ---------- */
const PROFILES=[
 {id:'PAIL',size:'65 lb',name:'Pre-proportioned dry mix in a reusable pail',pack:'65 lb dry pre-proportioned concrete in a sealed, reusable pail',use:'Smaller projects, specialty contractors and repairs, subject to application-specific qualification',yield:'About 0.49 ft³ per pail (theoretical, assumes about 145 lb/ft³ fresh density)',ret:'Proposed deposit-return: pail scanned at return, inspected, cleaned and refilled'},
 {id:'SACK',size:'3,000 lb',name:'Pre-proportioned dry mix in a supersack',pack:'3,000 lb dry pre-proportioned concrete in a bulk bag for on-site mixing',use:'Slabs, pavements and site work using mobile batching. Phase I used binder supersacks with local aggregate, not a full premix',yield:'About 22.6 ft³ (0.84 yd³) per supersack (theoretical)',ret:'Proposed: reusable bags returned on the delivery backhaul, with an inspection log'},
 {id:'BULK',size:'Bulk',name:'Mobile batching with bulk materials',pack:'Binder in bulk or supersacks, qualified local aggregates, mobile batching equipment',use:'Larger projects and remote sites. This is the method used at Point Edwards Phase I',yield:'Per project mix design and batch records',ret:'Binder bags and containers on project return logistics'}];
function Market(){
 const D=useD();const [sel,setSel]=useState('BULK');const p=PROFILES.find(x=>x.id===sel);
 const s59=mget(D,'strength-day-59');
 const batch='OB-'+p.id+'-20261002-DEMO-0001', url='https://openbatch.app/platform/#lab';
 const rows=[['Method status',p.id==='BULK'?'Used at Point Edwards Phase I (October 2, 2026)':'Proposed method, not tested','x'],['Packaging',p.pack,'proposed'],['Intended applications',p.use,'proposed'],['Validated water addition','Not yet validated','pending'],['Yield',p.yield+'. Verified yield not established.','estimated'],['Strength data',p.id==='BULK'?'Phase I field mix: '+mval(s59)+(needsMark(s59)?'*':'')+' at 59 days, reported; no laboratory report on file yet':'No test data for this format. Phase I results are not transferable to it.','pending'],['Shelf life and storage','Not established; requires a storage study','pending'],['Carbon footprint','Not declared. Requires a product-specific assessment or EPD.','pending'],['Data sheets','Technical and safety data sheets not issued','pending'],['Batch traceability','Proposed: batch ID and QR code linking to production, materials, QC and carbon records','proposed'],['Reusable packaging',p.ret,'proposed'],['Availability','Not offered for sale. Development stage.','pending']];
 return html`<div className="grid">
  <${Head} title="Technology Profiles" lede="Three delivery formats under study. Nothing here is a commercial product or an offer: performance, shelf life and certifications are not claimed, and there is no ordering or pricing." right=${html`<${Badge} p="planned">Development stage</${Badge}>`}/>
  <div className="grid g3">${PROFILES.map(x=>html`<button key=${x.id} className=${'item'+(x.id===sel?' on':'')} aria-pressed=${x.id===sel} onClick=${()=>setSel(x.id)}><div className="big" style=${{fontSize:'var(--t-section)'}}>${x.size}</div><b>${x.name}</b><p className="sm mut">${x.id==='BULK'?'Method used in Phase I':'Proposed method, not tested'}</p></button>`)}</div>
  <div className="grid g21">
   <${Card} title=${p.name} sub="Technology profile">
    <${Scroll}><table className="prof"><tbody>${rows.map(([k,v,pv])=>html`<tr key=${k}><td className="mut" style=${{width:'28%'}}>${k}</td><td>${v}</td><td>${pv==='x'?(p.id==='BULK'?html`<${Badge} p="reported">Used in Phase I</${Badge}>`:html`<${Badge} p="proposed"/>`):html`<${Badge} p=${pv}/>`}</td></tr>`)}</tbody></table></${Scroll}>
   </${Card}>
   <${Card} title="Batch traceability (simulated)" sub="A demonstration code. It opens this platform, not a live batch record." right=${html`<${Badge} p="simulated">Simulated</${Badge}>`}>
    <div className="row" style=${{alignItems:'flex-start'}}><${QR} text=${url}/><div style=${{flex:'1 1 160px'}}><div className="mono" style=${{overflowWrap:'anywhere'}}>${batch}</div><p className="sm">A live code would resolve to production date, plant, binder lot, aggregate source, moisture corrections, QC cylinders, carbon record and return status. None of that is connected here.</p></div></div>
    <h4 style=${{marginTop:12}}>Proposed batch ID pattern</h4><p className="mono" style=${{overflowWrap:'anywhere'}}>OB-{FORMAT}-{YYYYMMDD}-{PLANT}-{SEQ}</p>
   </${Card}>
  </div>
 </div>`}
function QR({text}){
 const svg=useMemo(()=>{try{const q=qrcode(0,'M');q.addData(text);q.make();const n=q.getModuleCount();let d='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c},${r}h1v1h-1z`;return `<svg viewBox="-2 -2 ${n+4} ${n+4}" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`}catch(e){return '<svg viewBox="0 0 10 10" aria-hidden="true"><text x="1" y="6" font-size="2">QR unavailable</text></svg>'}},[text]);
 return html`<div className="qr" dangerouslySetInnerHTML=${{__html:svg}} role="img" aria-label=${'Demonstration QR code that opens '+text}/>`}

/* ---------- Research Network: drafts on this device; participation goes through the website ---------- */
function Network(){
 const [subs,setSubs]=useLS('drafts',[]);const [fm,setFm]=useState({type:'Field observations',title:'',by:'',body:''});const [err,setErr]=useState('');const [ok,setOk]=useState('');
 const save=e=>{e.preventDefault();const probs=[];if(fm.title.trim().length<8)probs.push('Title needs at least 8 characters.');if(/\$\s?\d|price|invoice|customer/i.test(fm.body))probs.push('Leave pricing and customer details out of research drafts.');if(probs.length){setErr(probs.join(' '));setOk('');return}setErr('');setSubs([{id:'DRAFT-'+String(subs.length+1).padStart(3,'0'),...fm,date:new Date().toISOString().slice(0,10)},...subs]);setFm({...fm,title:'',body:''});setOk('Draft saved on this device. It has not been sent.')};
 const text=s=>`${s.type}: ${s.title}\nContributor: ${s.by||'—'}\nDate: ${s.date}\n\n${s.body}`;
 return html`<div className="grid">
  <${Head} title="Contribute Research" lede="Contractors, engineers, scientists, manufacturers and cement masons can add to the record, with attribution and review. Prepare your contribution here, then share it through Get involved." right=${html`<a className="btn sm" href=${SITE+'get-involved/#join'}>Get involved</a>`}/>
  <div className="note sm"><b>Save draft on this device.</b> This page does not send anything to OpenBatch. Drafts stay in this browser until you clear them. To share one, copy it and use <a href=${SITE+'get-involved/#join'}>Get involved</a> on the website.</div>
  <div className="grid g12">
   <${Card} title="Prepare a contribution draft">
    <form onSubmit=${save} className="grid" style=${{gap:10}}>
     <div className="fld"><label htmlFor="n-type">Type</label><select id="n-type" value=${fm.type} onChange=${e=>setFm({...fm,type:e.target.value})}>${['Field observations','Laboratory test results','Mix designs','Material properties','Production information','Research questions','Proposed experiments'].map(t=>html`<option key=${t}>${t}</option>`)}</select></div>
     <div className="fld"><label htmlFor="n-title">Title</label><input id="n-title" type="text" value=${fm.title} onChange=${e=>setFm({...fm,title:e.target.value})}/></div>
     <div className="fld"><label htmlFor="n-by">Contributor (for attribution)</label><input id="n-by" type="text" value=${fm.by} onChange=${e=>setFm({...fm,by:e.target.value})}/></div>
     <div className="fld"><label htmlFor="n-body">Data, method, conditions</label><textarea id="n-body" style=${{minHeight:90,fontFamily:'inherit',fontSize:'var(--t-note)'}} value=${fm.body} onChange=${e=>setFm({...fm,body:e.target.value})}/></div>
     ${err?html`<div className="note bad sm" role="alert">${err}</div>`:null}${ok?html`<div className="sm" role="status">${ok}</div>`:null}
     <div className="row"><button className="btn" type="submit">Save draft on this device</button></div>
    </form>
   </${Card}>
   <div className="grid" style=${{alignContent:'start'}}>
    <${Card} title="How contributions are reviewed" sub="Proposed process"><div className="path" style=${{marginTop:10}}>${['Shared through Get involved','Attribution and schema check','Domain review and provenance','Published with a version'].map((s,i)=>html`<div key=${s} className="ph"><span className="dot"/><b>${s}</b></div>`)}</div></${Card}>
    <${Card} title=${'Drafts on this device ('+subs.length+')'} right=${subs.length?html`<button className="btn sec sm" onClick=${()=>setSubs([])}>Clear drafts</button>`:null}>${subs.length?html`<${Scroll}><table><thead><tr><th>Draft</th><th>Type</th><th></th></tr></thead><tbody>${subs.map(s=>html`<tr key=${s.id}><td>${s.title}<div className="sm mut">${s.date} · ${s.id} · not sent</div></td><td className="sm">${s.type}</td><td className="nw"><${Copy} text=${text(s)} label="Copy text"/></td></tr>`)}</tbody></table></${Scroll}>`:html`<p className="sm mut">No drafts on this device.</p>`}</${Card}>
    <div className="note sm">Reuse terms are agreed with each contributor. Private commercial data are not published.</div>
   </div>
  </div>
 </div>`}

/* ---------- Reports: only cleared files, each with version, age, units, status and limitations ---------- */
function Reports(){
 const D=useD();const ds=D.ds;const rev=D.rev;const today=ds.build&&ds.build.date||ds.dataset.date||'';
 const hdr=(title,status,limits)=>`# OpenBatch ${title}\n# Dataset ${ds.dataset.id} revision ${rev} · platform build ${BUILD}\n# Status: ${status}\n# Limitations: ${limits}\n`;
 const row=m=>({id:m.id,measure:m.measure,value:m.value??'',value_min:m.value_min??'',value_max:m.value_max??'',unit:m.unit,age_days:m.age_days??'',status:m.status,under_review:needsMark(m)?'yes':'no',evidence:m.evidence||'',specimen:m.specimen||'',source:m.source||'',source_id:m.sourceId||'',review:m.review||'',access:m.access||'',note:m.note||''});
 const every=D.all.map(r=>D.M[r.id]),meas=every.filter(m=>!isOld(m)).map(row),gone=every.filter(isOld).map(m=>({...row(m),superseded_by:m.supersededBy||''}));
 const revs=D.reviews.map(r=>({id:r.id,status:r.status,area:r.area,title:r.t,detail:r.d,value_a:r.a||'',value_b:r.b||'',measurements:(r.refs||[]).join(' '),research_question:r.rq||'',date:r.date}));
 const carb=D.cm.items.map(e=>({id:e.id,label:e.label,state:e.state||'reference',module:e.lca,value_kg_co2e:e.value,other_value_on_record:e.alt??'',evidence:e.evidence,source:e.source,open_question:e.open}));
 const hist=[...D.P.history.map(h=>({scope:'platform',version:h.v,date:h.date,change:h.change,retained:h.retained||''})),...(ds.revisions||[]).map(h=>({scope:'dataset',version:h[0],date:h[1],change:h[2],retained:h[3]||''}))];
 const files=[
  ['openbatch-'+ds.dataset.id.toLowerCase()+'-'+rev+'.json','Complete dataset (JSON)','The same file the website and platform read. Includes evidence labels, notes, revision history and the withdrawn values, each marked withdrawn.',JSON.stringify(ds,null,1),'application/json','json'],
  ['openbatch-phase1-measurements-'+rev+'.csv','Phase I measurements (CSV)','Current values only, in US units with the unit column; age in days; status and under-review flag per row.',hdr('Phase I measurements','Reported values; rows flagged under_review=yes need source confirmation','Not an acceptance report. Original laboratory reports are pending for several rows.')+toCSV(meas),'text/csv','csv'],
  ['openbatch-withdrawn-values-'+rev+'.csv','Withdrawn and replaced values (CSV)','The correction history as data: each old figure, why it was withdrawn and the record that replaced it.',hdr('Withdrawn and replaced values','Withdrawn; not results','Kept for the history. Do not cite or use in a calculation.')+toCSV(gone),'text/csv','csv'],
  ['openbatch-review-items-'+rev+'.csv','Review and reconciliation items (CSV)','Every open, corrected and withdrawn item with both values on record.',hdr('Review items','Tracking list; statuses as of the revision above','Items under review are not resolved; withdrawn values are not results.')+toCSV(revs),'text/csv','csv'],
  ['openbatch-carbon-model-inputs-'+rev+'.csv','December carbon model inputs (CSV)','kg CO₂e on the 30 yd³ model basis, with the other value on record where two exist.',hdr('Carbon model inputs','Under review; no current reduction is set','Model basis differs from the latest reported quantities. Not a comparative LCA.')+toCSV(carb),'text/csv','csv'],
  ['openbatch-revision-history-'+rev+'.csv','Revision history (CSV)','Dataset and platform changes, including withdrawn and corrected figures.',hdr('Revision history','Complete as of the revision above','—')+toCSV(hist),'text/csv','csv'],
  ['openbatch-data-dictionary-'+rev+'.csv','Data dictionary (CSV)','What every column and status label in these files means.',hdr('Data dictionary','Describes the files at the revision above','—')+toCSV(DICT),'text/csv','csv']];
 return html`<div className="grid">
  <${Head} title="Reports & Downloads" lede="Only cleared files are offered. Each download states its dataset revision, units, status and limitations. Held reports are listed in the Research Library by title only."/>
  <div className="grid g2">${files.map(([n,t,d,txt,type])=>html`<${Card} key=${n} title=${t} sub=${d} right=${html`<${Badge} p="reported">Rev ${rev}</${Badge}>`}><div className="sm mono mut" style=${{overflowWrap:'anywhere'}}>${n}</div><div className="row" style=${{marginTop:10}}><${DL} name=${n} text=${txt} type=${type}/><${Copy} text=${txt} label="Copy"/></div></${Card}>`)}</div>
  <${Card} title="Not available here" sub="Listed so the gaps are visible"><ul className="sm"><li>Original compressive strength report (MTC series 8843): pending.</li><li>Flexural report (MTC, beam 8846): private until the laboratory approves publication.</li><li>Comparative carbon report: not issued; inventory under review.</li></ul></${Card}>
  <div className="grid g3">
   <${Card} title="Formulas"><div className="sm" dangerouslySetInnerHTML=${{__html:DOCS_FORMULAS}}/></${Card}>
   <${Card} title="Provenance rules"><div className="sm" dangerouslySetInnerHTML=${{__html:DOCS_ATTRIB}}/></${Card}>
   <${Card} title="Standards referenced"><div className="sm" dangerouslySetInnerHTML=${{__html:DOCS_STD}}/></${Card}>
  </div>
 </div>`}
const DICT=[
 ['measurements, withdrawn values','id','Permanent record ID. It never changes or gets reused.'],
 ['measurements, withdrawn values','measure','What was measured, with the test method where one applies.'],
 ['measurements, withdrawn values','value','A single number in the unit column. Blank when the record is a range. Blank is not zero.'],
 ['measurements, withdrawn values','value_min, value_max','The low and high end of a reported range.'],
 ['measurements, withdrawn values','unit','US customary unit of the value.'],
 ['measurements, withdrawn values','age_days','Actual concrete age at the test, in days. 0 is fresh concrete. Blank means no test age applies.'],
 ['measurements, withdrawn values','status','reported: stated by the project team or laboratory. measured: read from a laboratory report. calculated: worked out from other values. under review: being checked against its source. withdrawn: not a result.'],
 ['measurements, withdrawn values','under_review','yes when the figure carries an asterisk on the platform.'],
 ['measurements, withdrawn values','evidence','The kind of source behind the value.'],
 ['measurements, withdrawn values','specimen','The specimens tested, with laboratory series or number where known.'],
 ['measurements, withdrawn values','source, source_id','Who supplied the value, and the Research Library record it came from.'],
 ['measurements, withdrawn values','review','The Data Reconciliation item that tracks it, such as RV-04.'],
 ['measurements, withdrawn values','access','Whether the original record can be opened.'],
 ['withdrawn values','superseded_by','The id of the record that replaced it. Blank when nothing has.'],
 ['review items','value_a, value_b','The two values or states on record. An asterisk means under review.'],
 ['review items','measurements','The measurement ids the item affects, separated by spaces.'],
 ['carbon model inputs','state','1 cement, 2 mixed concrete including state 1, 3 placed pavement. reference: the comparison system.'],
 ['carbon model inputs','value_kg_co2e','Modeled kilograms of CO₂ equivalent on the 30 yd³ December basis. Not measured.'],
 ['carbon model inputs','other_value_on_record','A second recorded value that has not been reconciled.']].map(([file,column,meaning])=>({file,column,meaning}));
const DOCS_FORMULAS=`<ul><li>State 2 = State 1 + other mixed-concrete inputs (cement counted once). State 3 = State 2 + placement + reinforcement + curing.</li><li>Intensity per yd³ = total / basis volume; per m³ = per yd³ / 0.764555; per ft² = total / area; per m² = per ft² / 0.0929.</li><li>Cement GWP factor (kg CO₂e/t) = State 1 / (cement lb/yd³ × yd³ × 0.4536 / 1000).</li><li>Aggregate wet mass = SSD × (1 + MC)/(1 + Abs); free water = wet − SSD; batch water = w/cm · binder − Σ free water.</li><li>Absolute volume = Σ mass/(SG · 62.4) ÷ (1 − air). Yield scale = 27 / volume.</li><li>Unrestrained contraction = length × strain.</li></ul>`;
const DOCS_ATTRIB=`<ol><li>Every value carries its status (reported, measured, calculated, under review, conflicting, withdrawn) and the kind of source.</li><li>Every record cites a source, organization, date and method where known, and keeps a version history.</li><li>Conflicts stay in the reconciliation list; both values remain visible until the original record is confirmed.</li><li>Withdrawn and corrected figures appear only in correction history, with a label.</li><li>Derived values link to their formula and inputs.</li></ol>`;
const DOCS_STD=`<ul><li><b>Binders</b>: ASTM C1157, C595, C989; EN 15743 (reference only)</li><li><b>Testing</b>: ASTM C39, C78, C143, C138, C231, C157, C191, C1581, C666, C672</li><li><b>Environmental</b>: ISO 14025, ISO 14040/14044, ISO 21930:2017, NSF PCR for Slag Cement v2.0</li></ul><p>Verify current editions before submittals.</p>`;

/* ---------- Data Reconciliation: public summaries and history, no editing ---------- */
function Recon({sub}){
 const D=useD();const R=D.reviews;const [st,setSt]=useState('');
 const sel=sub&&R.find(r=>r.id===sub);
 const statuses=Object.keys(D.counts);
 if(sel){const r=sel;return html`<div className="grid">
  <a className="back" href="#recon">← All review items</a>
  <${Head} title=${r.id+' · '+r.t} lede=${r.area.charAt(0).toUpperCase()+r.area.slice(1)+' · last updated '+r.date} right=${html`<${StChip} s=${r.status}/>`}/>
  <div className="grid g21">
   <${Card} title="What is being checked"><p>${r.d}</p>
    ${r.a||r.b?html`<div className="grid g2" style=${{marginTop:10}}><div className="res"><div className="l">Value on record A</div><div className="v sm">${r.a||'—'}</div></div><div className="res"><div className="l">Value on record B</div><div className="v sm">${r.b||'—'}</div></div></div>`:null}
    ${(r.refs||[]).length?html`<h4 style=${{marginTop:14}}>Affected measurements</h4><${MeasureTable} filter=${m=>(r.refs||[]).includes(m.id)||m.review===r.id}/>`:null}
   </${Card}>
   <${Card} title="Trace">
    <dl className="kv"><dt>Status</dt><dd>${r.status}</dd><dt>Severity</dt><dd>${r.sev}</dd>${r.rq?html`<dt>Research question</dt><dd><a href=${SITE+'research/questions/'+r.rq+'/'}>${r.rq}${D.rq[r.rq]?': '+D.rq[r.rq].title:''}</a></dd>`:null}${(r.formerly||[]).length?html`<dt>Earlier IDs</dt><dd className="mono">${r.formerly.join(', ')}</dd>`:null}</dl>
    <h4 style=${{marginTop:12}}>Sources</h4><ul className="sm">${[...new Set((r.refs||[]).map(id=>D.M[id]&&D.M[id].sourceId).filter(Boolean))].map(s=>html`<li key=${s}><${LibLink} id=${s}/></li>`)}<li><a href=${SITE+'field/#record'}>Phase I field record on the website</a></li></ul>
    <p className="sm mut">Corrections are made in the dataset and published with a new revision. This page cannot edit records.</p>
   </${Card}>
  </div>
 </div>`}
 const rows=R.filter(r=>!st||r.status===st);
 const corr=D.ds.phase1.corrections||[];
 return html`<div className="grid">
  <${Head} title="Data Reconciliation" lede=${R.length+' items tracked: '+statuses.map(s=>D.counts[s]+' '+s.toLowerCase()).join(', ')+'. Counts are computed from the current records.'}/>
  <div className="row" role="group" aria-label="Filter by status"><button className=${'chip'+(st===''?' on':'')} aria-pressed=${st===''} onClick=${()=>setSt('')}>All (${R.length})</button>${statuses.map(s=>html`<button key=${s} className=${'chip'+(st===s?' on':'')} aria-pressed=${st===s} onClick=${()=>setSt(s)}>${s} (${D.counts[s]})</button>`)}</div>
  <${Card}><${Scroll}><table className="rvt"><thead><tr><th>ID</th><th>Item</th><th>Area</th><th>Status</th><th>Updated</th></tr></thead><tbody>${rows.map(r=>html`<tr key=${r.id}><td className="mono"><a href=${'#recon/'+r.id}>${r.id}</a></td><td><a href=${'#recon/'+r.id}>${r.t}</a><div className="sm mut">${r.d.length>150?r.d.slice(0,150).replace(/\s+\S*$/,'')+'…':r.d}</div></td><td className="sm">${r.area}</td><td><${StChip} s=${r.status}/></td><td className="sm nw">${r.date}</td></tr>`)}</tbody></table></${Scroll}></${Card}>
  <div className="grid g2">
   <${Card} title="Corrections published on the website"><ul className="sm">${corr.map((c,i)=>html`<li key=${i}><b>${c[0]}.</b> ${c[1]} ${c[2]}</li>`)}</ul></${Card}>
   <${Card} title="Revision history"><ul className="sm">${D.P.history.map(h=>html`<li key=${'p'+h.v}><b>Platform ${h.v} · ${h.date}.</b> ${h.change}</li>`)}${(D.ds.revisions||[]).map(h=>html`<li key=${'d'+h[0]}><b>Dataset ${h[0]} · ${h[1]}.</b> ${h[2]}</li>`)}</ul></${Card}>
  </div>
 </div>`}

/* ---------- Modules kept out of the public build ---------- */
function NotPublic({name}){return html`<div className="grid"><${Head} title=${name}/><div className="lock"><div><p><b>${name} is not part of the public platform.</b></p><p className="sm mut">This module holds internal or commercial material and is kept out of the public build. No data for it is shipped to this page.</p><a className="btn sm" href="#exec">Back to Project Overview</a></div></div></div>`}
function Hyper(){return html`<div className="grid"><${Head} title="Large-site use case (illustrative)" lede="An illustrative description of how the same field-record approach could apply to large sites. No quantities, prices or schedules are modeled here."/><${Card} right=${html`<${Badge} p="sample">Illustrative</${Badge}>`}><p>Large sites place many slabs and pavements over long schedules. The approach demonstrated at Point Edwards (batch records, crew observations, test results at actual ages and a three-state carbon inventory) would need to be repeated across batches and crews before any large-site claim is made. See <a href=${SITE+'research/questions/OB-RQ-011/'}>OB-RQ-011</a>.</p></${Card}></div>`}

/* ---------- App shell ---------- */
/* grouped by what a visitor wants: the project's evidence, the research around it, and tools */
const NAV=[['exec','Project Overview','M3 3h6v8H3zM11 3h6v4h-6zM11 9h6v8h-6zM3 13h6v4H3z'],['lab','Field Results & Lab','M7.5 3h5M8.5 3v5L4 15.5A1.2 1.2 0 0 0 5 17h10a1.2 1.2 0 0 0 1-1.5L11.5 8V3M6.2 12.5h7.6'],['carbon','Carbon Accounting','M3 17h14M5 14V9M10 14V4M15 14v-3'],['recon','Data Reconciliation','M3.5 10.5l3 3 5-6.5M11.5 13.5h5M13.5 9.5h3M15 5.5h1.5'],
 ['library','Research Library','M4 4h3v13H4zM7 4h3v13H7zM11.2 5l2.9-.8 3 12.2-2.9.8z'],['programs','Research Programs','M4 5h12M4 10h12M4 15h7'],['network','Contribute Research','M10 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4.5 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM15.5 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 6.8l-3.5 6.4M11 6.8l3.5 6.4M6.5 15h7'],
 ['mix','Mix Design Studio','M4 6h7M15 6h1M4 14h1M9 14h7M13 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 16a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],['market','Technology Profiles','M10 2.5l6.5 3.7v7.6L10 17.5l-6.5-3.7V6.2zM3.5 6.2L10 10l6.5-3.8M10 10v7.5'],['reports','Reports & Downloads','M10 3v9M6.5 8.5L10 12l3.5-3.5M4 16h12']];
const GROUPS=[['Point Edwards',['exec','lab','carbon','recon']],['Research',['library','programs','network']],['Tools',['mix','market','reports']]];
const Icon=({d})=>html`<svg className="ic" viewBox="0 0 20 20" aria-hidden="true"><path d=${d}/></svg>`;
const HIDDEN={fleet:'Fleet Operations',econ:'Economics',advisor:'Advisor',strategy:'Strategy',risks:'Risk Register',partners:'Partner materials'};
const SYMB=html`<svg viewBox="0 0 124 116" aria-hidden="true" className="symb"><g transform="translate(12 8)"><polygon fill="#BDEB73" points="50,4 94,29 77,39 50,24 23,39 6,29"/><polygon fill="#fff" points="6,37 23,47 23,69 43,81 43,100 6,79"/><polygon fill="#fff" points="94,37 94,79 57,100 57,81 77,69 77,47"/></g></svg>`;
/* ---------- Search: one index over screens, results, review items, library records and questions ---------- */
const norm=t=>String(t||'').toLowerCase().replace(/(\d),(?=\d{3})/g,'$1').replace(/[₂]/g,'2').replace(/[’']/g,'');
function buildIndex(D,metric){
 const x=[];const add=(g,t,d,to,hay,st,old)=>x.push({g,t,d,to,st,old,tt:norm(t),hay:norm([t,d,hay].join(' '))});
 NAV.forEach(([k,l])=>add('Screens',l,'','#'+k,GROUPS.find(g=>g[1].includes(k))[0]));
 LAB_TABS.forEach(([k,l])=>add('Screens',l,'Field Results & Lab','#lab/'+k));
 CARBON_TABS.forEach(([k,l])=>add('Screens',l,'Carbon Accounting','#carbon/'+k));
 D.all.map(r=>D.M[r.id]).forEach(m=>add('Results',mval(m,metric)+(needsMark(m)?'*':'')+' · '+m.measure,(m.age_days?m.age_days+' days. ':'')+(m.note||''),'#lab/results/'+m.id,[m.id,m.source,m.specimen,mval(m,false),mval(m,true),m.age_days?m.age_days+' day':''].join(' '),html`<${StBadge} s=${m.status}/>`,m.status==='withdrawn'));
 D.reviews.forEach(r=>add('Review items',r.id+' · '+r.t,r.d,'#recon/'+r.id,r.area+' '+r.status,html`<${StChip} s=${r.status}/>`));
 (D.ds.libraryRecords||[]).forEach(r=>add('Reports and library',r.t,access(r)[0]==='plan'?'Planned title. No content has been written yet.':r.ab,'#library/'+encodeURIComponent(r.id),[r.id,r.au,r.kd||r.kind].join(' '),html`<span className="sm mut">${access(r)[1]}</span>`));
 ((D.ds.research||{}).questions||[]).forEach(q=>add('Research questions',q.title,q.answer||'',SITE+'research/questions/'+q.id+'/',q.id));
 return x}
const SG=['Screens','Results','Review items','Reports and library','Research questions'];
function runSearch(ix,q){
 const ws=norm(q).split(/\s+/).filter(Boolean);if(!ws.length)return ix.filter(e=>e.g==='Screens'&&!e.d);
 const word=(h,w)=>{const i=h.indexOf(w);return i<0?0:(i===0||/[^a-z0-9]/.test(h[i-1]))?3:1};
 const hits=ix.map(e=>{let sc=0;for(const w of ws){const a=word(e.tt,w),b=word(e.hay,w);if(!a&&!b)return null;sc+=a*4+b}return {...e,sc:e.old?sc/10:sc}}).filter(Boolean);
 const by=SG.map(g=>hits.filter(e=>e.g===g).sort((a,b)=>b.sc-a.sc).slice(0,6)).filter(a=>a.length);
 return by.sort((a,b)=>b[0].sc-a[0].sc).flat()}
function Search({metric,close}){
 const D=useD();const dl=useRef(null),box=useRef(null);const [q,setQ]=useState('');const [i,setI]=useState(0);
 const ix=useMemo(()=>buildIndex(D,metric),[D,metric]);const res=useMemo(()=>runSearch(ix,q),[ix,q]);
 useEffect(()=>{const d=dl.current;d.showModal();box.current.focus();return()=>{d.open&&d.close()}},[]);
 useEffect(()=>{const el=document.getElementById('sr-'+i);el&&el.scrollIntoView({block:'nearest'})},[i,res]);
 const open=e=>{if(!e)return;close(true);if(e.to[0]==='#')location.hash=e.to;else location.href=e.to};
 const key=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(res.length)setI((i+(e.key==='ArrowDown'?1:res.length-1))%res.length)}else if(e.key==='Enter'){e.preventDefault();open(res[i])}};
 return html`<dialog ref=${dl} className="search" aria-label="Search the platform" onCancel=${e=>{e.preventDefault();close()}} onClick=${e=>{if(e.target===dl.current)close()}}>
  <div className="s-box"><${Icon} d=${SEARCH_D}/><input ref=${box} type="text" role="combobox" aria-expanded="true" aria-controls="s-res" aria-activedescendant=${res.length?'sr-'+i:null} aria-label="Search results, reports and review items" placeholder="Search results, reports and review items" autoComplete="off" spellCheck="false" value=${q} onChange=${e=>{setQ(e.target.value);setI(0)}} onKeyDown=${key}/><button className="back" onClick=${()=>close()}>Close</button></div>
  <div className="s-res" id="s-res" role="listbox" aria-label="Matches">${res.map((e,n)=>html`${n===0||res[n-1].g!==e.g?html`<div key=${'g'+e.g} className="s-g" role="presentation">${q.trim()?e.g:'Go to'}</div>`:null}<a key=${e.to+e.t} id=${'sr-'+n} role="option" aria-selected=${n===i} tabIndex="-1" className=${n===i?'on':''} href=${e.to} onPointerMove=${()=>n!==i&&setI(n)} onClick=${ev=>{if(ev.metaKey||ev.ctrlKey)return;ev.preventDefault();open(e)}}><span><b>${e.t}</b>${e.d?html`<small>${e.d}</small>`:null}</span>${e.st}</a>`)}
   ${res.length?null:html`<p className="s-none">Nothing matches “${q}”. Try a value such as 4,050, a review number such as RV-04, or a word such as shrinkage.</p>`}</div>
  <div className="vh" role="status">${q.trim()?res.length+' matches':''}</div>
 </dialog>`}
const SEARCH_D='M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12zM13.5 13.5L17 17';
function parseHash(){const h=decodeURIComponent((location.hash||'').replace(/^#\/?/,''));const [m,...rest]=h.split('/');return {mod:m||'exec',sub:rest.join('/')}}
function App({D}){
 const [route,setRoute]=useState(parseHash());
 const [metric,setMetric]=useLS('metric',false);
 const [theme,setTheme]=useLS('theme',(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light');
 const [open,setOpen]=useState(false);const [find,setFind]=useState(false);const findRef=useRef(null);
 const closeFind=moved=>{setFind(false);if(!moved)setTimeout(()=>findRef.current&&findRef.current.focus(),0)};
 useEffect(()=>{const k=e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();setOpen(false);setFind(true)}};addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
 useEffect(()=>{const on=()=>{setRoute(parseHash());setOpen(false)};addEventListener('hashchange',on);return()=>removeEventListener('hashchange',on)},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
 /* the site menu's skip link points at #main, which is not one of this page's own addresses */
 useEffect(()=>{const a=document.querySelector('a.smk');if(!a)return;const k=e=>{e.preventDefault();const h=document.getElementById('pageh');h&&h.focus()};a.addEventListener('click',k);return()=>a.removeEventListener('click',k)},[]);
 /* phone drawer: focus moves in on open; Escape or the backdrop closes it and returns focus to the menu button */
 const sideRef=useRef(null),menuRef=useRef(null);
 const closeSide=()=>{setOpen(false);menuRef.current&&menuRef.current.focus()};
 useEffect(()=>{if(!open)return;const a=sideRef.current&&sideRef.current.querySelector('a,button');a&&a.focus();
  const onKey=e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]'))closeSide()};
  addEventListener('keydown',onKey);return()=>removeEventListener('keydown',onKey)},[open]);
 const first=useRef(true);
 useEffect(()=>{const n=NAV.find(x=>x[0]===route.mod);document.title=(n?n[1]:HIDDEN[route.mod]||'OpenBatch Platform')+' · OpenBatch Platform';if(first.current){first.current=false;return}const h=document.getElementById('pageh');if(h)h.focus({preventScroll:false});window.scrollTo(0,0)},[route.mod,route.sub]);
 const {mod,sub}=route;
 let body;
 if(mod==='exec')body=html`<${Overview} metric=${metric}/>`;
 else if(mod==='library')body=html`<${Library} sub=${sub}/>`;
 else if(mod==='programs')body=html`<${Programs} metric=${metric}/>`;
 else if(mod==='mix')body=html`<${MixStudio} metric=${metric}/>`;
 else if(mod==='carbon')body=html`<${Carbon} metric=${metric} sub=${sub}/>`;
 else if(mod==='lab')body=html`<${Lab} metric=${metric} sub=${sub}/>`;
 else if(mod==='market')body=html`<${Market}/>`;
 else if(mod==='network')body=html`<${Network}/>`;
 else if(mod==='reports')body=html`<${Reports}/>`;
 else if(mod==='recon')body=html`<${Recon} sub=${sub}/>`;
 else if(mod==='hyper')body=html`<${Hyper}/>`;
 else if(HIDDEN[mod])body=html`<${NotPublic} name=${HIDDEN[mod]}/>`;
 else body=html`<div className="grid"><${Head} title="Page not found"/><p>There is no platform page at this address. <a href="#exec">Go to Project Overview</a>.</p></div>`;
 const cur=NAV.find(x=>x[0]===mod),grp=GROUPS.find(g=>g[1].includes(mod)),dark=theme==='dark';
 return html`<${Ctx.Provider} value=${D}><div className="app">
  <a className="vh skipl" href="#main" onClick=${e=>{e.preventDefault();const h=document.getElementById('pageh');h&&h.focus()}}>Skip to content</a>
  <aside ref=${sideRef} className=${'side'+(open?' open':'')} aria-label="Platform navigation">
   <a href="#exec" className="brand" aria-label="OpenBatch Platform, Project Overview">${SYMB}<span>OpenBatch${" "}<small>Platform</small></span></a>
   <nav aria-label="Platform sections">${GROUPS.map(([g,ks])=>html`<div key=${g} className="ng"><h2>${g}</h2><ul>${ks.map(k=>{const [,l,d]=NAV.find(n=>n[0]===k);return html`<li key=${k}><a className=${mod===k?'on':''} aria-current=${mod===k?'page':null} href=${'#'+k}><${Icon} d=${d}/><span>${l}</span>${k==='recon'&&D.open.length?html`<span className="ct" aria-label=${D.open.length+' open'}>${D.open.length}</span>`:null}</a></li>`})}</ul></div>`)}</nav>
   <nav className="sitelinks" aria-label="OpenBatch website"><a href=${SITE}>← Back to OpenBatch</a><a href=${SITE+'get-involved/#join'}>Get involved</a></nav>
   <div className="sidefoot">Dataset ${D.ds.dataset.id}, revision ${D.rev}. Public build ${BUILD}. Drafts stay on your device.</div>
  </aside>
  <div className=${'scrim'+(open?' on':'')} onClick=${closeSide}/>
  <div className="main">
   <header className="top">
    <button ref=${menuRef} type="button" className="ib menu" aria-label=${open?"Close navigation":"Open navigation"} aria-expanded=${open} onClick=${()=>open?closeSide():setOpen(true)}>☰</button>
    <span className="ttl">${grp?html`<span className="crumb">${grp[0]}</span>`:null}${cur?cur[1]:HIDDEN[mod]||'OpenBatch Platform'}</span>
    <button ref=${findRef} type="button" className="find" onClick=${()=>setFind(true)}><${Icon} d=${SEARCH_D}/><span>Search</span><kbd aria-hidden="true">${/Mac|iPhone|iPad/.test(navigator.platform||'')?'⌘K':'Ctrl K'}</kbd></button>
    <${Seg} label="Units" opts=${[[false,'US'],[true,'Metric']]} v=${metric} set=${setMetric}/>
    <button type="button" className="ib" aria-label=${dark?'Switch to light theme':'Switch to dark theme'} title=${dark?'Light theme':'Dark theme'} onClick=${()=>setTheme(dark?'light':'dark')}><${Icon} d=${dark?'M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1':'M16.5 11.8A7 7 0 0 1 8.2 3.5a7 7 0 1 0 8.3 8.3z'}/></button>
   </header>
   <main className="wrap" id="main">${body}</main>
   <footer className="foot">OpenBatch Platform public build ${BUILD} · dataset ${D.ds.dataset.id} revision ${D.rev}. <span className="ur" aria-hidden="true">*</span> Under review: the note beside each figure says what is being checked. Simulated features are labeled. <a href=${SITE}>Back to OpenBatch</a></footer>
  </div>
 </div>${find?html`<${Search} metric=${metric} close=${closeFind}/>`:null}</${Ctx.Provider}>`}

function Fail({msg}){return html`<div className="err" role="alert"><h1>The platform data could not be loaded</h1><p>${msg}</p><p>No sample or cached figures are shown in its place. Try reloading the page. The same records are on the website's <a href=${SITE+'field/#record'}>Phase I field record</a>.</p><p><button className="btn sm" onClick=${()=>location.reload()}>Reload</button></p></div>`}

const root=ReactDOM.createRoot(document.getElementById('root'));
fetch(DATA_URL,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('The dataset file returned HTTP '+r.status+'.');return r.json()}).then(ds=>{const D=buildModel(ds);window.__OBP={rev:D.rev,ok:true};root.render(html`<${App} D=${D}/>`)}).catch(e=>{window.__OBP={ok:false,error:String(e&&e.message||e)};root.render(html`<${Fail} msg=${String(e&&e.message||e)}/>`)});
})();
