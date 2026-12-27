/* OpenOnboarding: what the course remembers and the parts that aren't the picture. Progress, the chosen job and the learner's name are kept in
   this browser only (localStorage "ob-onboard"); nothing is sent to OpenBatch or to an employer. The pages work without this script. */
(()=>{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],KEY='ob-onboard';
let S={done:{},job:'',name:'',team:''};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')};if(!S.done||typeof S.done!=='object')S.done={}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const day=()=>{const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')},nice=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})};
/* an employer's link can open the course with a job already chosen */
const q=new URLSearchParams(location.search).get('job');if(q&&/^(plant|crew|precast|lab|office)$/.test(q)){S.job=q;save()}

/* ---------- progress ---------- */
const paint=()=>{$$('.oo-strip a,.oo-les').forEach(a=>{const d=!!S.done[a.dataset.id];a.classList.toggle('done',d);const m=$('.oo-st',a);if(m)m.textContent=d?'Done':m.dataset.t})};
$('.oo-done')?.addEventListener('click',e=>{const id=e.currentTarget.dataset.done;S.done[id]=S.done[id]||day();save()});paint();

/* ---------- the part about your job: one at a time once there is a script ---------- */
const job=$('.oo-job');if(job){const rows=$$('[data-job]',job),sel=document.createElement('select'),lab=document.createElement('label');lab.className='oo-sel';lab.innerHTML='<span>I’ll be working in</span>';for(const r of rows){const o=document.createElement('option');o.value=r.dataset.job;o.textContent=$('dt',r).textContent;sel.append(o)}
 sel.value=S.job||'crew';lab.append(sel);$('h2',job).after(lab);job.classList.add('one');const show=()=>rows.forEach(r=>r.hidden=r.dataset.job!==sel.value);sel.onchange=()=>{S.job=sel.value;save();show()};show()}

/* ---------- words: a tap explains one where it stands ---------- */
let pop=null,owner=null;const shut=f=>{if(!pop)return;pop.remove();pop=null;owner.setAttribute('aria-expanded','false');if(f)owner.focus();owner=null};
$$('.oo-w').forEach(a=>{const d=document.getElementById(a.hash.slice(1));if(!d)return;a.setAttribute('role','button');a.setAttribute('aria-expanded','false');const open=e=>{e.preventDefault();const same=owner===a;shut();if(same)return;owner=a;a.setAttribute('aria-expanded','true');pop=document.createElement('span');pop.className='oo-pop';pop.setAttribute('role','note');pop.innerHTML=`<b>${$('dt',d).textContent}</b>${$('dd',d).innerHTML}`;a.after(pop);const host=a.closest('p').getBoundingClientRect(),r=a.getClientRects()[0],w=Math.min(340,host.width);pop.style.width=w+'px';pop.style.left=Math.max(0,Math.min(r.left-host.left,host.width-w))+'px';pop.style.top=r.bottom-host.top+8+'px'};a.onclick=open;a.onkeydown=e=>{if(e.key===' ')open(e)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut(true)});document.addEventListener('click',e=>{if(pop&&!pop.contains(e.target)&&!owner.contains(e.target))shut()});

/* ---------- listen: the paragraph being read is marked ---------- */
const box=$('.oo-play');if(box){const au=$('audio',box),st=JSON.parse(box.dataset.starts),parts=$$('[data-say]').sort((a,b)=>a.dataset.say-b.dataset.say),mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`,len=+box.dataset.len||0;au.controls=false;
 const b=document.createElement('button');b.type='button';b.className='oo-pb';const bar=document.createElement('input');bar.type='range';bar.min=0;bar.max=len;bar.value=0;bar.step=1;bar.className='oo-range';bar.setAttribute('aria-label','Place in the narration');const tm=document.createElement('span');tm.className='oo-tm';const sp=document.createElement('button');sp.type='button';sp.className='oo-sp';let rate=1;
 const ic=()=>{b.innerHTML=`<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="${au.paused?'M4 2v14l12-7z':'M3.5 2.5h4v13h-4zM10.5 2.5h4v13h-4z'}"/></svg><span>${au.paused?(au.currentTime>0&&!au.ended?'Keep listening':'Listen to this lesson'):'Pause'}</span>`;box.classList.toggle('on',!au.paused||(au.currentTime>0&&!au.ended))},sl=()=>{sp.textContent=rate+'×';sp.setAttribute('aria-label',`Speed ${rate} times. Change speed`)};
 const at=()=>{const t=au.currentTime,i=au.ended||(!t&&au.paused)?-1:st.reduce((k,v,j)=>v<=t+.05?j:k,0);parts.forEach((p,j)=>p.classList.toggle('saying',j===i));bar.value=t;bar.setAttribute('aria-valuetext',mm(t));tm.textContent=t?`${mm(t)} / ${mm(len)}`:mm(len)};
 b.onclick=()=>au.paused?au.play().catch(()=>{}):au.pause();bar.oninput=()=>{au.currentTime=+bar.value;at()};sp.onclick=()=>{rate=rate===1?1.25:rate===1.25?1.5:rate===1.5?.8:1;au.playbackRate=rate;sl()};for(const v of ['play','pause','ended'])au.addEventListener(v,()=>{au.playbackRate=rate;ic();at()});au.addEventListener('timeupdate',at);au.addEventListener('error',()=>{tm.textContent='The narration didn’t load. Check your connection and try again.'});
 box.append(b,bar,tm,sp);ic();sl();at()}
/* the first answer opened in a question closes the others when another is chosen */
$$('.oo-qn').forEach(s=>$$('details',s).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('details',s).forEach(o=>{if(o!==d&&!o.classList.contains('right'))o.open=false})})));
/* ---------- the course page: pick a job, and carry on where you left off ---------- */
const start=$('.oo-start');if(start){const les=$$('.oo-les'),n=les.filter(a=>S.done[a.dataset.id]).length,nx=les.find(a=>!S.done[a.dataset.id]);if(n){start.href=nx?nx.href:'/onboarding/record/';start.textContent=nx?`Go on to lesson ${les.indexOf(nx)+1}`:'See your learning record';$('.oo-prog span').textContent=nx?`${n} of ${les.length} panels poured.`:'The whole road is poured. Well done.'}
 const js=$$('.oo-jobs a'),mark=()=>js.forEach(a=>{a.classList.toggle('on',a.dataset.job===S.job);a.setAttribute('aria-pressed',a.dataset.job===S.job)});js.forEach(a=>{a.setAttribute('role','button');const go=e=>{e.preventDefault();S.job=a.dataset.job;save();mark()};a.onclick=go;a.onkeydown=e=>{if(e.key===' ')go(e)}});mark()}
window.__ooCourse={S,save,day,nice,paint};
})();
