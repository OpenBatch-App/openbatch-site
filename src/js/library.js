{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const evTag=k=>{const e=OBV.ev[k];return e?`<span class="tag ${e[0]}">${e[1]}</span>`:''};
const libHref=id=>'/research/library/'+encodeURIComponent(id)+'/';
/* figures */
function figHTML(id,opt={}){const v=OBV.items[id];if(!v)return '';const src=OBV.dir+v.f;
 return `<figure class="obfig" id="fig-${esc(id)}"><button class="obfig-btn" type="button" data-figzoom="${esc(id)}" aria-label="View full size: ${esc(v.t)}"><img src="${src}" alt="${esc(v.alt)}" width="2400" height="1600" loading="lazy"></button>
 <figcaption><b class="ft">${esc(v.t)}</b><span>${esc(v.cap)}</span><span class="fq">${esc(v.q)}</span>
 <span class="fm">${evTag(v.ev)}<span>Graphic ${esc(id)} · ${esc(v.st)} · ${OBV.rev}</span></span>
 <span class="fa"><button type="button" data-figzoom="${esc(id)}">View graphic</button><a href="${libHref('VIS-'+id)}">Library record</a>${opt.go?`<a href="${opt.go[0]}">${esc(opt.go[1])}</a>`:''}</span></figcaption></figure>`}
window.OBfig=figHTML;
$$('[data-vis]').forEach(el=>{const go=el.dataset.go?el.dataset.go.split('|'):null;el.outerHTML=figHTML(el.dataset.vis,{go})});
const fd=$('#figDlg');let figFrom=null;
function zoom(id,from){const v=OBV.items[id];if(!v)return;figFrom=from;$('#figDlgImg').src=OBV.dir+v.f;$('#figDlgImg').alt=v.alt;
 $('#figDlgCap').innerHTML=`<b id="figDlgT" style="font-size:18px">${esc(v.t)}</b><span>${esc(v.cap)}</span><span class="sm mut">${esc(v.q)}</span><span class="sm">${evTag(v.ev)} Graphic ${esc(id)} · ${esc(v.st)} · ${OBV.rev}. Source: ${esc(v.src)}</span><span class="sm"><a href="${OBV.dir+v.f}" target="_blank" rel="noopener" style="color:var(--em);font-weight:600">Open the image on its own (2400 × 1600 PNG)</a> · Downloads open after author and rights review.</span>`;
 fd.showModal?fd.showModal():fd.setAttribute('open','');$('#figDlgX').focus()}
function unzoom(){if(fd.open)fd.close?fd.close():fd.removeAttribute('open');if(figFrom&&document.body.contains(figFrom))figFrom.focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-figzoom]');if(b){e.preventDefault();zoom(b.dataset.figzoom,b)}});
$('#figDlgX').onclick=unzoom;fd.addEventListener('click',e=>{if(e.target===fd)unzoom()});fd.addEventListener('cancel',e=>{e.preventDefault();unzoom()});

/* library records. st: public | external | review | planned | hold | restricted */
const {COLS,PH}=OBLIBmeta,L=OBLIB,avail=OBavail;
const byId=Object.fromEntries(L.map(r=>[r.id,r]));
/* controls */
const SHORT=[['Foundational References',['ref']],['Field Research',['field']],['Materials Science',['chem']],['Constructability',['con']],['Environmental Accounting',['env']],['Technical Publications',['tn','ti']]];
const pubSt=r=>r.st==='public'||r.st==='external';
const st={q:'',cols:[],ev:'',ph:'',av:''};
const FEAT=['OB-DS-PE1','VIS-27R','EXT-NCSEA'];
const featCard=r=>{const a=avail(r);return `<a class="rcard" href="${libHref(r.id)}"><span class="li">${esc(r.id)} · ${esc(r.kd||r.kind)}</span><h3>${esc(r.t)}</h3><p>${esc(r.ab.length>150?r.ab.slice(0,150).replace(/\s+\S*$/,'')+'…':r.ab)}</p><span class="rmeta">${esc(a[1])}</span></a>`};
{const fh=$('#featHome');if(fh)fh.innerHTML=FEAT.map(id=>byId[id]&&featCard(byId[id])).join('')}
/* the search page */
if($('#libFind')){
const fill=(sel,html)=>{const e=$(sel);if(e.options.length<2)e.insertAdjacentHTML('beforeend',html)};
fill('#lbEv',Object.entries(OBV.ev).map(([k,e])=>`<option value="${k}">${e[1]}</option>`).join(''));
fill('#lbPh',PH.map((p,i)=>`<option value="${i}">${p}</option>`).join(''));
fill('#lbCol',COLS.map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join(''));
$('#lbShort').innerHTML=SHORT.map(([l],i)=>`<button class="chip" type="button" data-sh="${i}" aria-pressed="false">${esc(l)}</button>`).join('');
$('#lbFeat').innerHTML=FEAT.map(id=>byId[id]&&featCard(byId[id])).join('');
/* recently updated: from each record's own dated history, newest first */
{const dated=L.filter(r=>avail(r)[0]!=='plan').map(r=>{const d=(r.hist||[]).map(h=>h[0]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)).sort().pop();return d?[d,r]:null}).filter(Boolean).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,5);
 $('#lbRecent').innerHTML=dated.map(([d,r])=>`<li><b>${esc(d)}</b> · <a href="${libHref(r.id)}">${esc(r.t)}</a></li>`).join('')}
const narrow=matchMedia('(max-width:620px)');const setOpen=()=>{$('#lbFilt').open=!narrow.matches};setOpen();narrow.addEventListener&&narrow.addEventListener('change',setOpen);
function visible(r){const a=avail(r)[0];if(st.av)return a===st.av;return a!=='plan'||!!st.q.trim()}
function card(r){const a=avail(r);const v=r.vis&&OBV.items[r.vis];
 const thumb=r.c==='vis'?(v?`<img src="${OBV.dir+v.f}" alt="" loading="lazy" width="2400" height="1600">`:`<div class="ph0">${esc(a[1])}</div>`):'';
 const showAb=avail(r)[0]!=='plan';
 return `<a class="lcard" href="${libHref(r.id)}">${thumb}<span class="li">${esc(r.id)} · ${esc(r.kd||r.kind)}</span><h3>${esc(r.t)}</h3><p>${esc(showAb?r.ab.slice(0,150)+(r.ab.length>150?'…':''):'Planned title. No content has been written yet.')}</p><span class="lt2"><span class="lacc">${esc(a[1])}</span>${evTag(r.ev)}</span></a>`}
function draw(){const q=st.q.trim().toLowerCase();
 const rows=L.filter(r=>visible(r)&&(!st.cols.length||st.cols.includes(r.c)||st.cols.includes(r.also))&&(!st.ev||r.ev===st.ev)&&(st.ph===''||String(r.ph)===st.ph)&&(!q||[r.id,r.t,r.ab,r.au,(COLS.find(c=>c[0]===r.c)||[])[1]].join(' ').toLowerCase().includes(q)));
 const nf=(st.cols.length?1:0)+(st.ev?1:0)+(st.ph!==''?1:0)+(st.av?1:0);const active=nf||q;
 $('#lbFiltS').textContent=nf?`Filters (${nf} active)`:'Filters';
 $('#lbClear').hidden=!active;$('#lbIntro').hidden=!!active;
 $('#lbGrid').innerHTML=rows.length?rows.map(card).join(''):`<div class="lempty"><b>No records match${q?` “${esc(st.q.trim())}”`:''} with these filters.</b><br>Try a different word, or <button class="sbtn" type="button" data-lbclear>clear filters</button>.</div>`;
 $('#lbCount').textContent=`${rows.length} record${rows.length===1?'':'s'} shown`;
 /* the search stays in the address, so Back, refresh and a shared link bring it back */
 const qs=new URLSearchParams(Object.entries({q:st.q.trim(),in:st.cols.join(),ev:st.ev,ph:st.ph,av:st.av}).filter(([,v])=>v)).toString(),want=qs?'?'+qs:'';
 if(want!==location.search)history.replaceState(null,'',location.pathname+want+location.hash)}
const syncCols=()=>{$('#lbCol').value=st.cols.length===1?st.cols[0]:'';$$('#lbShort .chip').forEach(b=>b.setAttribute('aria-pressed',String(SHORT[b.dataset.sh][1].join()===st.cols.join()&&st.cols.length>0)))};
$('#lbQ').addEventListener('input',e=>{st.q=e.target.value;draw()});
$('#lbEv').onchange=e=>{st.ev=e.target.value;draw()};$('#lbPh').onchange=e=>{st.ph=e.target.value;draw()};$('#lbAv').onchange=e=>{st.av=e.target.value;draw()};
$('#lbCol').onchange=e=>{st.cols=e.target.value?[e.target.value]:[];syncCols();draw()};
$$('#lbShort .chip').forEach(b=>b.onclick=()=>{const c=SHORT[b.dataset.sh][1];st.cols=(st.cols.join()===c.join())?[]:c.slice();syncCols();draw()});
const clearAll=()=>{Object.assign(st,{q:'',cols:[],ev:'',ph:'',av:''});$('#lbQ').value='';['#lbEv','#lbPh','#lbAv','#lbCol'].forEach(x=>$(x).value='');syncCols();draw();$('#lbQ').focus()};
$('#lbClear').onclick=clearAll;document.addEventListener('click',e=>{if(e.target.closest('[data-lbclear]'))clearAll()});
{const g=new URLSearchParams(location.search),opt=(s,v)=>[...$(s).options].some(o=>o.value===v)?v:'';
 Object.assign(st,{q:g.get('q')||'',cols:(g.get('in')||'').split(',').filter(c=>COLS.some(x=>x[0]===c)),ev:opt('#lbEv',g.get('ev')||''),ph:opt('#lbPh',g.get('ph')||''),av:opt('#lbAv',g.get('av')||'')});
 $('#lbQ').value=st.q;$('#lbEv').value=st.ev;$('#lbPh').value=st.ph;$('#lbAv').value=st.av;syncCols()}
draw();
}
/* one record: /research/library/<ID>/ */
function detail(r,box){
 const col=(COLS.find(c=>c[0]===r.c)||[])[1],v=r.vis&&OBV.items[r.vis];const showBody=pubSt(r)||r.st==='review';
 const rel=(r.rel||[]).map(x=>byId[x]?`<li><a href="${libHref(x)}">${esc(byId[x].t)}</a> <span class="xs mut">${esc(x)}</span></li>`:'').join('');
 const ac=avail(r);const fx=[['ID',esc(r.id)],['Collection',esc(col)+(r.also?' · also '+esc((COLS.find(c=>c[0]===r.also)||[])[1]):'')],['Record type',esc(r.kd||r.kind)],['Project / phase',esc(PH[r.ph])],['Author / contributors',esc(r.au)],['Date',esc(r.d)],['Version',esc(r.v)],['Source type',evTag(r.ev)],['Access',`<span class="lacc">${esc(ac[1])}</span>`],['Status',esc(r.ap)]];
 box.innerHTML=`<p class="crumb"><a href="/research/library/">← OpenLibrary</a> · ${esc(col)}</p><div class="ldet"><div>
  <div class="qv-id">${esc(r.id)}</div><h1 id="ldTitle" class="ldt">${esc(r.t)}</h1>
  ${v?'':showBody?`<p style="font-size:17px">${esc(r.ab)}</p>`:`<p style="font-size:17px">This title is listed so researchers know it is planned. Nothing has been written or posted yet.</p>`}
  ${v?figHTML(r.vis):''}
  <div class="lacts">${r.id==='OB-DS-PE1'?`<button class="btn dark" type="button" data-dljson>Download JSON</button>`:''}${r.go&&/^https?:/.test(r.go[0])?`<a class="btn dark" href="${esc(r.go[0])}" target="_blank" rel="noopener">${/\.pdf($|\?)/i.test(r.go[0])?'Open source PDF':'Open source'}<span class="sr"> (opens in a new tab)</span></a>`:''}${r.go&&!/^https?:/.test(r.go[0])?`<a class="btn line" href="${r.go[0]}">${esc(r.go[1])}</a>`:''}${r.st==='restricted'?`<button class="btn line" type="button" data-mail="g" data-subj="${esc('Access request: '+r.id)}">Request access</button>`:''}</div>
  ${r.kind==='Reference'&&r.src&&r.src.length?`<details class="cite"><summary>View citation</summary><p>${esc(r.au)}. ${esc(r.t)}. ${esc(r.d)}.${r.go&&/^https?:/.test(r.go[0])?' '+esc(r.go[0]):''}</p></details>`:''}
  ${rel?`<h2 class="ldh">Related records</h2><ul class="rel-l">${rel}</ul>`:''}
  ${(()=>{const qs=(OB.research?OB.research.questions:[]).filter(q=>(q.related||[]).includes(r.id));return qs.length?`<h2 class="ldh">Research questions this source informs</h2><ul class="rel-l">${qs.map(q=>`<li><a href="/research/questions/${q.id}/">${esc(q.title)}</a> <span class="xs mut">${q.id}</span></li>`).join('')}</ul><p class="sm">Program: <a href="/research/programs/alternative-binders/">Alternative Binder Validation</a></p>`:''})()}
 </div><div><dl>${fx.map(([k,val])=>`<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl>
  ${r.src&&r.src.length?`<h2 class="ldh sm2">Sources</h2><ul class="sm">${r.src.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  <h2 class="ldh sm2">Version history</h2>${r.hist&&r.hist.length?`<ul class="sm">${r.hist.map(([d,t])=>`<li><b>${esc(d)}</b> ${esc(t)}</li>`).join('')}</ul>`:'<p class="sm mut">No revisions recorded.</p>'}
  <div class="lnote"><b>Access:</b> ${esc(ac[1])}. ${r.vis?'The graphic is shown in full on this page; a separate download file has not been posted.':ac[0]==='soon'?'The source file is not posted yet.':ac[0]==='plan'?'This title is planned; nothing has been written yet.':''}</div>
 </div></div>`}
{const box=$('#libDetIn'),r=box&&byId[box.dataset.id];if(r&&!box.firstElementChild)detail(r,box)}
document.addEventListener('click',e=>{if(e.target.closest('[data-dljson]')&&window.OBdl)window.OBdl()});
}
