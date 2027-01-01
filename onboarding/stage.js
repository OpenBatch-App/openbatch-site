/* OpenOnboarding: the interactive picture at the top of every lesson. The lesson's drawing is in scenes/; this file draws it, moves the camera,
   places the buttons on the picture and builds the panel beside it. Nothing is scored or sent anywhere.
   A lesson with its own shot list has cam(i, p, s), which gives [x, y, width] at p seconds into stop i, and names its distant layer in far.
   A lesson with scene.ride also has a narrated ride: the recording's own clock sets the stop and the moment, so the picture keeps to the words.
   Without this script the same words are in the page as a plain list. */
(()=>{
const C=window.__obCourse,stage=document.querySelector('.oo-stage'),data=document.getElementById('ooData');if(!C||!stage||!data)return;
const L=JSON.parse(data.textContent),D=L.scene,A=C.scenes[D.name];if(!A)return;
const {f,clamp,mix,ease}=C,items=D.items,NS='http://www.w3.org/2000/svg';C.items=items;
const view=stage.querySelector('.oo-view'),panel=stage.querySelector('.oo-panel'),plain=stage.querySelector('.oo-plain');
const h=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const k in o)k==='html'?e.innerHTML=o[k]:k==='on'?e.onclick=o[k]:k in e&&k!=='list'?e[k]=o[k]:e.setAttribute(k,o[k]);e.append(...kids.filter(k=>k!=null));return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- the drawing ---------- */
const kit=[...document.querySelectorAll('#homeScene defs>[id^="hs-"]')].map(g=>g.outerHTML).join('').replace(/id="hs-/g,'id="ok-'),own=s=>s.replace(/url\(#hs-/g,'url(#ok-');
const svg=(id,art)=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 900 520');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');s.id=id;s.innerHTML=own(art);return s};
const pic=svg('ooPic',`<defs>${kit}${A.defs||''}</defs><g id="oo-root">${A.art()}</g>`);view.querySelector('img')?.remove();view.prepend(pic);
let ctx=null,cv=null;if(A.draw){cv=h('canvas');pic.after(cv);ctx=cv.getContext('2d')}if(A.over)(cv||pic).after(svg('ooOver',A.over()));
C.wire(pic);const $=id=>document.getElementById(id),one=q=>pic.querySelector(q),all=q=>[...pic.querySelectorAll(q)];
const s={on:D.kind==='steps'||D.kind==='pick'||D.kind==='sort'||D.kind==='match'?0:-1,p:0,dt:0,still:calm.matches,jump:true,has:[0,0,0,0],p0:[9,9,9,9],v:0,dry:false,placed:{},fix:{},done:false,strokes:[]};
const FULL=[(A.W>900?450:A.W/2),260,900],camOf=i=>i<0||!A.cams?(A.cams&&A.W>900?A.cams[0]:FULL):A.cams[i];
let cam=[...camOf(s.on)],from=cam,to=cam,cq=1;const far=A.far&&document.getElementById(A.far);const go=i=>{from=[...cam];to=camOf(i);cq=s.still?1:0;if(s.still)cam=[...to]};
const spots=[];
function place(){const w=cam[2],hh=w*520/900,x0=clamp(cam[0]-w/2,0,Math.max(0,A.W-w)),y0=clamp(cam[1]-hh/2,0,520-hh);pic.setAttribute('viewBox',`${x0.toFixed(2)} ${y0.toFixed(2)} ${w.toFixed(2)} ${hh.toFixed(2)}`);if(far){const x=x0+w/2,k=Math.pow(w/560,.45);far.setAttribute('transform',`translate(${x.toFixed(2)} 302) scale(${k.toFixed(4)}) translate(${(-.6*x-336).toFixed(2)} -302)`)}spots.forEach((b,i)=>{const [x,y]=A.spots[i],px=(x-x0)/w,py=(y-y0)/hh;b.style.left=px*100+'%';b.style.top=py*100+'%';b.hidden=px<.02||px>.98||py<.02||py>.98})}
function frame(t){if(A.cam&&!s.still)to=A.cam(s.on,s.p,s);if(cq<1){cq=Math.min(1,cq+s.dt/(A.cam?1.5:.95));const e=ease(cq);cam=from.map((v,i)=>mix(v,to[i],e))}else if(A.cam&&!s.still)cam=A.cam(s.on,s.p,s)
 if(A.tick)A.tick(t,s,$,one,all);place();if(ctx){const k=cv.width/900;ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,900,520);A.draw(ctx,t,s)}s.jump=false}
function size(){if(!cv)return;const w=Math.round(view.clientWidth*Math.min(2,devicePixelRatio||1));if(w&&cv.width!==w){cv.width=w;cv.height=Math.round(w*520/900);if(!playing)still()}}
let ride=null,raf=0,last=0,clock=2.2,seen=false,paused=false,playing=false;
function step(now){raf=0;s.dt=Math.min(.05,(now-last)/1000||.016);last=now;clock+=s.dt;if(ride)ride.tick();else s.p+=s.dt;for(let i=0;i<4;i++)s.p0[i]+=s.dt;for(const m of [s.placed,s.fix])for(const k in m)m[k]+=s.dt;if(s.play){s.v=Math.min(1,s.v+s.dt/11);s.onv?.();if(s.v>=1)s.play=false}frame(clock);if(playing)raf=requestAnimationFrame(step)}
const still=()=>{const w=s.still;s.still=true;s.dt=.016;s.p=Math.max(s.p,20);if(cq<1){cq=1;cam=[...to]}frame(clock);s.still=w};
const run=()=>{const on=seen&&!paused&&!s.still&&!document.hidden;if(on===playing)return;playing=on;if(on){last=performance.now();raf=requestAnimationFrame(step)}else cancelAnimationFrame(raf)};
const moved=()=>{if(!ride?.on)s.p=0;if(!playing)still()};
const btn=view.querySelector('.pausebtn'),draw=()=>{btn.innerHTML=`<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="${paused?'M3 1.5v11l9-5.5z':'M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z'}"/></svg><span>${paused?'Play motion':'Pause motion'}</span>`};
btn.onclick=()=>{if(ride?.on){ride.toggle();return}paused=!paused;draw();run()};draw();btn.hidden=s.still;calm.addEventListener('change',()=>{s.still=calm.matches;btn.hidden=s.still;run();if(s.still)still()});
new IntersectionObserver(e=>{seen=e[0].isIntersecting;run()},{rootMargin:'60px'}).observe(view);document.addEventListener('visibilitychange',run);new ResizeObserver(size).observe(view);

/* ---------- the panel ---------- */
const box=h('div',{className:'oo-box'}),status=h('p',{className:'oo-status',role:'status'});plain.hidden=true;panel.append(box);
const said=t=>{status.innerHTML=t};
/* a list where one item is open at a time */
function list(names,bodies,pick,o={}){const ul=h(o.ol?'ol':'ul',{className:'oo-list'+(o.ol?' num':'')}),li=names.map((n,i)=>{const id='oo-b'+i,b=h('button',{type:'button',className:'oo-li','aria-expanded':'false','aria-controls':id,on:()=>pick(b.getAttribute('aria-expanded')==='true'&&o.shut?-1:i)},h('span',{},n)),d=h('div',{id,html:bodies[i],hidden:true}),r=h('li',{},b,d);ul.append(r);return{r,b,d}});
 return{ul,li,open(i){li.forEach((x,j)=>{x.b.setAttribute('aria-expanded',j===i);x.d.hidden=j!==i;x.r.classList.toggle('on',j===i)});if(i>=0)requestAnimationFrame(()=>{if(panel.scrollHeight<=panel.clientHeight+2)return;const a=panel.getBoundingClientRect(),b=li[i].r.getBoundingClientRect();if(b.bottom>a.bottom-96)panel.scrollTop+=b.bottom-a.bottom+96;else if(b.top<a.top)panel.scrollTop+=b.top-a.top-12})}}}
const go2=(t,on,c='lime')=>h('button',{type:'button',className:'btn '+c+' oo-go',textContent:t,on});
const back=go2('See the whole picture',()=>select(-1),'line');
let select=()=>{};
const spotButtons=(name,on)=>A.spots.forEach((p,i)=>{const b=h('button',{type:'button',className:'oo-spot',on:()=>on(i)});b.setAttribute('aria-label',name(i));spots.push(b);view.append(b)});

const KIND={
 find(){const found=new Set(),n=items.length,l=list(items.map(x=>x[0]),items.map(x=>`<p>${x[1]}</p>`),i=>select(i),{shut:1}),hint=go2('Show me one',()=>{const i=items.findIndex((_,j)=>!found.has(j));if(i<0)return;spots.forEach(b=>b.classList.remove('pulse'));spots[i].classList.add('pulse');spots[i].focus({preventScroll:true});view.scrollIntoView({block:'nearest',behavior:s.still?'auto':'smooth'})},'line');
  view.classList.add('seek');spotButtons(()=>'Something here. Select to look closer',i=>select(i));l.li.forEach(x=>x.r.hidden=true);
  select=i=>{if(i>=0){found.add(i);const b=spots[i];b.classList.remove('pulse');b.classList.add('got');b.setAttribute('aria-label',items[i][0]);l.li[i].r.hidden=false}s.on=i;l.open(i);spots.forEach((b,j)=>b.classList.toggle('on',j===i));go(i);back.hidden=i<0;hint.hidden=i>=0||found.size===n;said(found.size===n?`<b>That’s all ${n}.</b>`:`<b>${found.size} of ${n}</b> found`);moved()};
  box.append(status,l.ul,hint,back);back.hidden=true;said(`<b>0 of ${n}</b> found`)},
 steps(){const n=items.length,l=list(items.map(x=>x[0]),items.map(x=>`<p>${x[1]}</p>`),i=>select(i),{ol:1}),nx=go2('Next stop',()=>select((s.on+1)%n));select=i=>{if(ride?.seek(i))return;show(i);moved()};const show=i=>{s.on=i;l.open(i);go(i);nx.textContent=i===n-1?'Back to the start':'Next stop'};box.append(l.ul,nx);l.open(0);if(D.ride&&A.cam)ride=rider(show)},
 pick(){const l=list(items.map(x=>x[0]),items.map(x=>`<p>${x[1]}</p><dl class="oo-dl"><dt>Tells you</dt><dd>${x[2]}</dd><dt>Can’t tell you</dt><dd>${x[3]}</dd></dl>`),i=>select(i)),ag=go2('Run it again',()=>moved(),'line');select=i=>{s.on=i;l.open(i);go(i);moved()};box.append(l.ul,ag);l.open(0)},
 explore(){const l=list(items.map(x=>x[0]),items.map(x=>`<p>${x[1]}</p><p class="oo-need"><b>Needs:</b> ${x[2]}</p>`),i=>select(i),{shut:1});spotButtons(i=>items[i][0],i=>select(i));view.classList.add('ring');select=i=>{s.on=i;l.open(i);spots.forEach((b,j)=>b.classList.toggle('on',j===i));go(i);back.hidden=i<0;view.classList.toggle('zoom',i>=0);moved()};box.append(l.ul,back);back.hidden=true},
 mix(){const ready=Promise.resolve(A.init(s)),res=h('div',{className:'oo-res',role:'status'}),show=()=>{const [a,b,win]=A.names(s.has);res.innerHTML=`<b>${a}</b><p>${b}</p>`;res.classList.toggle('win',!!win)};
  const bs=items.map((x,i)=>h('button',{type:'button',className:'oo-add',html:`<b>${x[0]}</b><small>${x[1]}</small>`,on:async()=>{if(s.has[i])return;await ready;s.has[i]=1;s.p0[i]=0;A.add(i,s);bs[i].setAttribute('aria-pressed','true');again.hidden=false;show();moved()}}));bs.forEach(b=>b.setAttribute('aria-pressed','false'));
  const again=go2('Start over',()=>{s.has=[0,0,0,0];A.reset();bs.forEach(b=>b.setAttribute('aria-pressed','false'));again.hidden=true;show();moved();bs[0].focus()},'line');again.hidden=true;box.append(res,h('div',{className:'oo-adds'},...bs),again);show()},
 time(){A.init(s);const res=h('div',{className:'oo-res',role:'status'}),r=h('input',{type:'range',min:0,max:100,value:0,id:'ooTime',className:'oo-range'}),pl=go2('Play it through',()=>{if(s.v>=.99)s.v=0;s.play=!s.still;if(s.still)s.v=1;s.onv();moved()}),dr=h('button',{type:'button',className:'oo-tog','aria-pressed':'false',html:'<i></i>Let it dry out early',on:()=>{s.dry=!s.dry;dr.setAttribute('aria-pressed',s.dry);if(s.dry&&s.v<.5){s.v=1;}s.onv();moved()}});let was='';
  s.onv=()=>{r.value=Math.round(s.v*100);const k=A.stage(s.v),dry=s.dry&&k>2,key=k+''+dry;r.setAttribute('aria-valuetext',items[k][0]);if(key===was)return;was=key;res.innerHTML=dry?'<b>It ran out of water</b><p>The growing has nearly stopped, and the gaps stay open. Concrete left to dry out can lose as much as half the strength it could have had.</p>':`<b>${items[k][0]}</b><p>${items[k][1]}</p>`};
  r.oninput=()=>{s.play=false;s.v=r.value/100;s.onv();moved()};box.append(res,h('label',{className:'oo-rl',htmlFor:'ooTime',textContent:'Time since mixing'}),r,h('div',{className:'oo-rt','aria-hidden':'true',html:'<span>Mixed</span><span>Hours</span><span>Days</span><span>Months</span>'}),pl,dr);s.onv()},
 sort(){const n=items.length,q=h('h3',{className:'oo-q',tabIndex:-1}),fb=h('div',{className:'oo-fb',role:'status'});let right=0;const bins=h('div',{className:'oo-bins'},...D.bins.map((b,i)=>h('button',{type:'button',className:'oo-opt',textContent:b,on:()=>put(i)}))),nx=go2('Next one',()=>{if(Object.keys(s.placed).length===n){s.placed={};right=0;s.on=0}else s.on++;ask();q.focus({preventScroll:true})});
  const put=i=>{const x=items[s.on],ok=x[2]===i;right+=ok;s.placed[s.on]=0;fb.className='oo-fb '+(ok?'ok':'no');fb.innerHTML=`<p><b>${ok?'Yes.':`Usually ${D.bins[x[2]].toLowerCase()}.`}</b> ${x[1]}</p>`;bins.hidden=true;nx.hidden=false;const end=Object.keys(s.placed).length===n;if(end)fb.innerHTML+=`<p>You placed ${right} of ${n} the first time.</p>`;nx.textContent=end?'Sort them again':'Next one';moved()};
  const ask=()=>{q.textContent=items[s.on][0];bins.hidden=false;nx.hidden=true;fb.className='oo-fb';fb.innerHTML='';moved()};box.append(q,bins,fb,nx);ask()},
 match(){const n=items.length,c=h('p',{className:'oo-count'}),q=h('h3',{className:'oo-q',tabIndex:-1}),fb=h('div',{className:'oo-fb',role:'status'}),bs=D.tools.map((x,i)=>h('button',{type:'button',className:'oo-opt',textContent:x[0],on:()=>{const a=items[s.on],ok=a[2]===i;bs[i].classList.add(ok?'ok':'no');fb.className='oo-fb '+(ok?'ok':'no');fb.innerHTML=ok?`<p><b>Yes. ${x[0]}.</b> ${a[1]}</p>`:`<p><b>Not this time.</b> ${x[1]}</p>`;if(!ok){bs[i].disabled=true;return}s.fix[s.on]=0;bs.forEach(b=>b.disabled=true);nx.hidden=false;nx.textContent=s.on===n-1?'Start again':'Next job';moved()}})),nx=go2('Next job',()=>{if(s.on===n-1){s.fix={};s.on=0}else s.on++;ask();go(s.on);q.focus({preventScroll:true})});
  const ask=()=>{c.textContent=`Job ${s.on+1} of ${n}`;q.textContent=items[s.on][0];bs.forEach(b=>{b.disabled=false;b.className='oo-opt'});fb.className='oo-fb';fb.innerHTML='';nx.hidden=true;moved()};box.append(c,q,h('div',{className:'oo-tools'},...bs),fb,nx);ask()},
 guess(){const res=h('div',{role:'status'}),bs=h('div',{className:'oo-tools'},...items.map((x,i)=>h('button',{type:'button',className:'oo-opt',textContent:x[0],on:()=>{s.done=true;bs.hidden=true;again.hidden=false;res.innerHTML=`<p class="oo-fb ${i?'no':'ok'}"><b>${i?'It’s the ingredients.':'Yes.'}</b></p><dl class="oo-gs">${items.map(y=>`<dt>${y[0]}</dt><dd>${y[1]}</dd>`).join('')}</dl><p class="sm mut">Solid is the low end of the range. Striped goes up to the high end.</p>`;moved()}}))),again=go2('Guess again',()=>{s.done=false;bs.hidden=false;again.hidden=true;res.innerHTML='';moved()},'line');again.hidden=true;box.append(bs,res,again)},
 sign(){const K='ob-onboard-sign',res=h('p',{className:'oo-status',role:'status'}),store=()=>{try{s.strokes.length?localStorage.setItem(K,JSON.stringify(s.strokes)):localStorage.removeItem(K)}catch(e){}said2()},said2=()=>{res.innerHTML=s.strokes.length?'<b>That’s yours.</b> It will be on your learning record. It’s saved only in this browser.':'Nothing written yet.';clr.hidden=!s.strokes.length},inp=h('input',{id:'ooIni',maxLength:4,autocomplete:'off',className:'oo-ini'}),clr=go2('Smooth it out and start over',()=>{s.strokes=[];inp.value='';store();moved()},'line');
  try{const o=JSON.parse(localStorage.getItem(K));if(Array.isArray(o))s.strokes=o}catch(e){}
  const [bx,by,bw,bh]=A.box,pos=e=>{const r=view.getBoundingClientRect();return[((e.clientX-r.left)/r.width*900-bx)/bw,((e.clientY-r.top)/r.height*520-by)/bh]},inside=p=>p[0]>-.02&&p[0]<1.02&&p[1]>-.06&&p[1]<1.06,rd=p=>p.map(v=>Math.round(clamp(v)*1e3)/1e3);let cur=null;view.classList.add('write');
  cv.addEventListener('pointerdown',e=>{const p=pos(e);if(!inside(p)||e.button)return;e.preventDefault();cv.setPointerCapture(e.pointerId);cur=[rd(p)];s.strokes.push(cur);if(!playing)still()});cv.addEventListener('pointermove',e=>{if(!cur)return;const p=rd(pos(e)),q=cur[cur.length-1];if(Math.hypot(p[0]-q[0],(p[1]-q[1])*.42)>.006&&cur.length<600)cur.push(p);if(!playing)still()});for(const v of ['pointerup','pointercancel'])cv.addEventListener(v,()=>{if(cur){cur=null;store()}});
  const F={A:'0,6 2,0 4,6|1,4 3,4',B:'0,0 0,6 3,6 4,5 3,3 0,3|3,3 4,1 3,0 0,0',C:'4,1 3,0 1,0 0,2 0,4 1,6 3,6 4,5',D:'0,0 0,6 2,6 4,4 4,2 2,0 0,0',E:'4,0 0,0 0,6 4,6|0,3 3,3',F:'4,0 0,0 0,6|0,3 3,3',G:'4,1 3,0 1,0 0,2 0,4 1,6 3,6 4,5 4,3 2,3',H:'0,0 0,6|4,0 4,6|0,3 4,3',I:'2,0 2,6',J:'4,0 4,5 3,6 1,6 0,5',K:'0,0 0,6|4,0 0,3 4,6',L:'0,0 0,6 4,6',M:'0,6 0,0 2,3 4,0 4,6',N:'0,6 0,0 4,6 4,0',O:'1,0 0,2 0,4 1,6 3,6 4,4 4,2 3,0 1,0',P:'0,6 0,0 3,0 4,1 4,2 3,3 0,3',Q:'1,0 0,2 0,4 1,6 3,6 4,4 4,2 3,0 1,0|2,4 4,6',R:'0,6 0,0 3,0 4,1 4,2 3,3 0,3|2,3 4,6',S:'4,1 3,0 1,0 0,1 1,3 3,3 4,5 3,6 1,6 0,5',T:'0,0 4,0|2,0 2,6',U:'0,0 0,4 1,6 3,6 4,4 4,0',V:'0,0 2,6 4,0',W:'0,0 1,6 2,3 3,6 4,0',X:'0,0 4,6|4,0 0,6',Y:'0,0 2,3 4,0|2,3 2,6',Z:'0,0 4,0 0,6 4,6'};
  inp.oninput=()=>{const w=[...inp.value.toUpperCase()].filter(c=>F[c]),n=w.length,cw=.15,x0=.5-(n*cw+(n-1)*.05)/2;s.strokes=w.flatMap((c,i)=>F[c].split('|').map(q=>q.split(' ').map(v=>{const [a,b]=v.split(',').map(Number);return[x0+i*(cw+.05)+a/4*cw+(b-3)*-.004,.18+b/6*.62]})));store();moved()};
  box.append(res,h('label',{className:'oo-rl',htmlFor:'ooIni',textContent:'Or type your initials'}),inp,clr);said2()}
};
/* ---------- the narrated ride ---------- */
function rider(show){const {file,starts,caps}=D.ride,au=new Audio(),cap=()=>h('p',{className:'oo-cap','aria-hidden':'true',hidden:true}),c1=cap(),c2=cap(),go=h('button',{type:'button',className:'oo-ride'}),mm=t=>`${Math.floor(t/60)}:${String(Math.round(t%60)).padStart(2,'0')}`;c2.classList.add('under');au.preload='none';au.src=file;
 let at=-1,line=-1;const R={on:false,au,label(){go.innerHTML=`<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M4 2v14l12-7z"/></svg><span>${R.on?'Keep going':au.ended?'Play it again':'Play the ride'}</span>${R.on?'':`<small>${mm(D.ride.seconds)}</small>`}`},
  /* stop 0 begins with its lead-in, so its clock starts below zero */
  put(t){let i=0;while(i<starts.length-1&&t>=starts[i+1])i++;if(i!==at){at=i;show(i)}s.p=t-starts[i];let k=-1;while(k<caps.length-1&&t>=caps[k+1][0])k++;if(k!==line){line=k;for(const c of [c1,c2]){c.textContent=k<0?'':caps[k][1];c.hidden=k<0}}},
  tick(){if(!R.on){s.p+=s.dt;return}if(au.paused)return;const t=au.currentTime;R.v=Math.abs(t-R.v)>.25?t:Math.max(R.v,R.v+s.dt+(t-R.v-s.dt)*.12);R.put(R.v)},v:0,
  seek(i){if(!R.on)return false;R.v=au.currentTime=i?starts[i]+.01:0;at=-1;R.put(R.v);if(au.paused)au.play().catch(stop);return true},
  toggle(){au.paused?au.play().catch(stop):au.pause()}};
 const stop=()=>{R.on=false;at=line=-1;c1.hidden=c2.hidden=true;stage.classList.remove('riding');go.hidden=false;R.label();draw()};
 const sync=()=>{if(!R.on)return;paused=au.paused;go.hidden=!au.paused;stage.classList.toggle('riding',!au.paused);R.label();draw();btn.hidden=false;run()};
 go.onclick=()=>{if(R.on){R.toggle();return}document.querySelectorAll('.oo-play audio').forEach(a=>a.pause());R.on=true;R.v=0;at=line=-1;au.currentTime=0;const q=au.play();R.put(0);q.catch(()=>{stop();go.querySelector('span').textContent='The sound didn’t load. Try again'})};
 for(const e of ['play','pause'])au.addEventListener(e,sync);au.addEventListener('ended',()=>{R.on=false;paused=false;stop();btn.hidden=s.still;run()});
 /* with reduced motion the pictures change from stop to stop, without the movement between */
 au.addEventListener('timeupdate',()=>{if(R.on&&!playing&&!au.paused){R.v=au.currentTime;const w=at;R.put(R.v);if(w!==at)still()}});
 document.querySelector('.oo-play audio')?.addEventListener('play',()=>{if(R.on)au.pause()});
 R.label();view.append(c1,go);box.before(c2);return R}
KIND[D.kind]();stage.classList.add('live');size();still();s.p=0;run();
window.__ooStage={s,get ride(){return ride},at(t){if(playing){cancelAnimationFrame(raf);playing=false}const d=t-(s.tt??t-1/30);s.tt=t;s.dt=clamp(d,.001,.05);clock+=s.dt;ride.put(t);frame(clock)},select:i=>select(i),still};
})();
