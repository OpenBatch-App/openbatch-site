/* How Field Record works (/field-record-guide/): the phone screens and the page around the scenes.
   The screens are simplified drawings of the app in field-app/, filled with its fictional sample pour.
   The page reads complete without this script: every step is plain text in src/pages/field-record-guide.html. */
(()=>{
const page=document.querySelector('[data-page="field-record-guide"]');if(!page||!window.OBGuideScene)return;
const S=OBGuideScene,D=S.D,$=(q,r=page)=>r.querySelector(q),$$=(q,r=page)=>[...r.querySelectorAll(q)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:1181px) and (min-height:560px)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- phone screens. at(t): appears t seconds into the 12 s scene ---------- */
const at=(t,h,c='')=>`<div class="gp-in ${c}" data-at="${t}">${h}</div>`;
const row=(a,b,c='')=>`<div class="gp-row ${c}"><span>${a}</span><b>${b}</b></div>`;
const card=(h,b,c='')=>`<div class="gp-card ${c}">${h?`<h5>${h}</h5>`:''}${b}</div>`;
const pill=(t,c='')=>`<i class="gp-pill ${c}">${t}</i>`;
const TAB=[['Clock','<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.4l3.4 2"/>'],['Specimens','<path d="M7 5v14c0 1.4 10 1.4 10 0V5"/><ellipse cx="12" cy="5" rx="5" ry="1.8"/>'],['Readings','<path d="M4 20h16M7 20v-6M12 20V6M17 20v-9"/>'],['Rate','<path d="M12 4l2.4 5 5.6.7-4 3.8 1 5.5-5-2.7-5 2.7 1-5.5-4-3.8 5.6-.7z"/>'],['Record','<path d="M6 3.5h9l3.5 3.5v13.5H6zM9 11h6M9 15h6"/>']];
const screen=(tab,sub,body)=>`<div class="gp-scr"><div class="gp-top"><svg viewBox="0 0 100 104" width="20" height="21"><path fill="#BDEB73" d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/></svg><em>SAMPLE</em><b>${TAB[tab][0]}</b><span>${sub}</span></div><div class="gp-body">${body}</div><div class="gp-tabs">${TAB.map(([n,p],i)=>`<span class="${i===tab?'on':''}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${n}</span>`).join('')}</div></div>`;
const stamp=(t,n,h,e)=>`<div class="gp-stamp" data-at="${t}"><span>${n}</span><b>${h}</b><small>${e}</small></div>`;
const rate=(t,n,v,why)=>`<div class="gp-rate"><span>${n}</span><div>${[1,2,3,4,5].map(i=>`<i${i===v?` data-at="${t}"`:''}>${i}</i>`).join('')}</div>${why?`<small class="gp-in" data-at="${t+.5}">${why}</small>`:''}</div>`;
const open=(t,lv,x,fix)=>`<div class="gp-open" data-at="${t}">${pill(lv,lv==='Blocks'?'bad':'open')}<span>${x}</span><small>${fix}</small></div>`;
const PHONES=[
 screen(4,'Pour setup',card('Sample pour B',at(.4,row('Pour ID','SAMPLE-B'))+at(1,row('Mix','Sample mix rev C'))+at(1.5,row('Compare to','Type IL ready-mix'))+at(2.6,row('Area A','1,900 ft² × 5 in')))+card('Weather before placement',`<div class="gp-grid">${at(4.2,'<small>Air</small><b>44 °F</b>')}${at(4.6,'<small>Humidity</small><b>72 %</b>')}${at(5,'<small>Wind</small><b>6 mph</b>')}${at(5.4,'<small>Surface</small><b>41 °F</b>')}</div>`)+at(6.4,`${pill('Saved','ok')} Setup ready for the first truck`,'gp-msg')),
 screen(0,'Truck 3',card('',`<p>Truck 3 · batch ID <b>3-1</b></p><div class="gp-clock" data-clock>0:00:00</div><p class="gp-in" data-at="2.2">Since water contact at <b>10:10</b></p>`,'dark')+card('How do you know the time?',`<div class="gp-seg"><i>Witness</i><i data-at="4.6">Ticket</i><i>Estimate</i></div>`+at(5.2,row('Ticket','TK-10443'))+at(5.7,row('Ticketed volume','10 yd³')))+at(6.6,`${pill('Reported','ok')} Source kept with the time`,'gp-msg')),
 screen(0,'Truck 1',card('',`<p>Truck 1 · water contact 09:07</p><div class="gp-stamps">${stamp(1.9,'Truck arrived','09:41','+0:34')}${stamp(3.1,'Discharge start','09:48','+0:41')}${stamp(3.6,'Placement start','09:51','+0:44')}${stamp(7.6,'Discharge end','10:02','+0:55')}</div>`,'dark')+card('Added at the site',at(5,row('09:46 · Water','5 gal'))+at(5.5,row('Approved by','Sample field lead'))+at(6,row('Mixing after','30 revolutions')))),
 screen(2,'1-1A',card('Slump · ASTM C143',at(4,row('09:49 · Crew lead','5.5 in'))+at(5.6,row('09:53 · Field technician','6.0 in'))+at(6.2,`${pill('*','open')} <b>Values differ.</b> Both are kept, never averaged.`,'gp-msg warn'))+card('Same sample',at(7.2,row('Air · C231','5.2 %'))+at(7.7,row('Concrete temp. · C1064','58 °F')))+at(8.4,'Taken from the middle third of the discharge, after addition no. 1','gp-msg')),
 screen(0,'Finishing',card('Area A · Roadway section B',`<div class="gp-line">${[[1,'10:05','Screeding'],[2.4,'10:21','Bleeding first seen'],[3.8,'11:24','Bleeding ends'],[5.2,'11:40','Floating'],[6.6,'11:52','Edging'],[7.6,'12:10','Broom finish']].map(q=>`<div data-at="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span></div>`).join('')}</div>`)+at(8.4,'Placed here: <b>Truck 1, Truck 2</b>','gp-msg')),
 screen(1,'1-1A',card('Specimens',[[.600,'1-1A-1','Cylinder · 7 d','No fiber'],[2,'1-1A-2','Cylinder · 7 d','No fiber'],[3.4,'1-1A-3','Cylinder · 28 d','No fiber'],[4.8,'1-1A-4','Cylinder · 28 d','No fiber']].map(q=>`<div class="gp-sp" data-at="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span>${pill(q[3])}</div>`).join('')+`<div class="gp-sp" data-at="7.6"><b>1-1A-7</b><span>Beam · 14 d</span>${pill('Fiber unknown','bad')}</div>`)+at(8.3,`${pill('Blocks','bad')} Someone must confirm the fiber before this record can be released.`,'gp-msg warn')),
 screen(2,'Volume',card('Does the volume add up?',at(1.2,row('Ticketed, 3 trucks','30.00 yd³'))+at(2.6,row('Area × thickness','29.32 yd³'))+at(4,row('Difference','0.68 yd³ · 2.26%','sum'))+at(4.7,`${pill('Explain','open')} Never counted as waste automatically`,'gp-msg warn'))+card('Before you leave',['Tickets photographed','Specimens protected','Curing in place','Open issues assigned'].map((x,i)=>`<div class="gp-chk" data-at="${6.4+i*.6}"><i></i>${x}</div>`).join(''))),
 screen(3,'Your ratings',card('Against: Type IL ready-mix',rate(1,'Batch consistency',4,'Two trucks matched')+rate(2.6,'Placeability',3)+rate(4.2,'Bleeding and timing',2,'Waited 20 min to float')+rate(6,'Working window',4,'Stayed workable at 44 °F'))+at(7.6,`${pill('Private','ok')} Other raters can’t see your answers.`,'gp-msg')),
 screen(1,'1A-1',card('Chain of custody',`<div class="gp-line">${[[.500,'Day 0','Cast, with sample 1A'],[1.3,'Day 1','Received at lab'],[4.9,'Day 59','Tested']].map(q=>`<div data-at="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span></div>`).join('')}</div>`)+card('Age at test',at(5.6,row('Scheduled','56 days'))+at(6.1,row('Actual','59 days','sum'))+at(6.8,'Report <b>SAMPLE-LAB-0001</b>','gp-msg'))+at(7.6,`${pill('Note','open')} Tested 3 days late. Both ages stay on the result.`,'gp-msg warn')),
 screen(4,'SAMPLE-B',`<div class="gp-states" data-states>${['Draft','Submitted','Technical review','Approved','Released'].map(x=>`<i>${x}</i>`).join('')}</div>`+card('Open items',open(2.2,'Blocks','1-1A-7: fiber unknown','Batch record checked')+open(4,'Blocks','Volume differs by 0.68&nbsp;yd³','Explained and verified')+open(5.8,'Review','Slump, Truck 1: 5.5 vs 6.0&nbsp;in','Both shown, with a note'))+at(8,`${pill('Approved','ok')} Release is a separate decision.`,'gp-msg'))];

/* ---------- build the phones ---------- */
const steps=$$('.g-step'),dock=$('#gDock'),els=PHONES.map((h,i)=>{const d=document.createElement('div');d.className='gp';d.setAttribute('aria-hidden','true');d.innerHTML=h;d._at=[...d.querySelectorAll('[data-at]')].map(e=>[+e.dataset.at,e]);d._clock=d.querySelector('[data-clock]');d._st=[...d.querySelectorAll('[data-states] i')];return d});
function paint(d,u){for(const[t,e]of d._at){const on=u>=t;if(e._on!==on){e._on=on;e.classList.toggle('on',on)}}
 if(d._clock){const s=u<2.2?0:Math.round(clamp((u-2.2)/7,0,1)*1083),x=`0:${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;if(d._clock.textContent!==x)d._clock.textContent=x}
 if(d._st.length){const k=u<.500?0:u<1.3?1:u<7.6?2:3;if(d._k!==k){d._k=k;d._st.forEach((e,i)=>e.classList.toggle('on',i===k))}}}

/* ---------- state ---------- */
const tourBox=$('#gTour'),stageBox=$('#gStage'),capT=$('#gCapT'),chips=$$('.g-jump button'),pbs=$$('.g-pause'),sN=$('#gNow');
const DWELL=5,TOUR=DWELL*S.N,CAPS=steps.map(s=>s.dataset.cap);
let tour=null,stage=null,seenT=false,seenS=false,held=false,clock=0,last=0,raf=0,act=0,since=0,cam=null,capOn=-1,visible=new Set();
const smooth=x=>x*x*(3-2*x);
const END=9.3;/* a moment with every entry made, for the still pictures */
function tourFrame(t){const p=t/DWELL,i=Math.floor(p),q=p-i,x=S.x(0)+S.STEP*(i+q*.3+smooth(clamp((q-.35)/.65,0,1))*.7),on=Math.floor(p+.42)%S.N;
 tour.render(x,clock,k=>{let e=((t-k*DWELL+TOUR*1.5)%TOUR)-TOUR/2;return((e+2.2)%D+D)%D},on);if(on!==capOn){capOn=on;capT.textContent=CAPS[on];chips.forEach((b,k)=>b.classList.toggle('on',k===on))}}
const SHIFT={4:-34,6:-52};  // where the crew stands left of the middle, so nobody is cut off beside the phone
const target=()=>{const w=stageBox.clientWidth,room=wide.matches?dock.offsetWidth+40:0;return S.x(act)+(w?stage.V*room/w/2:0)+(wide.matches&&SHIFT[act]||0)};
function stageFrame(dt){const to=target();if(cam==null||reduce.matches||held||Math.abs(to-cam)>S.STEP*2.5)cam=to;else cam+=(to-cam)*(1-Math.exp(-dt*3.6));
 const u=reduce.matches?END:(clock-since)%D;stage.render(cam,clock,k=>k===act?u:END,act);if(wide.matches)paint(els[act],u)}
function frame(dt=0){if(tour&&(seenT||!raf))reduce.matches?tour.render(S.x(0),0,()=>END,-1):tourFrame(clock%TOUR);if(stage&&(seenS||!raf))stageFrame(dt);
 if(!wide.matches)els.forEach((d,i)=>{if(reduce.matches||held&&d._t0==null)paint(d,END);else if(visible.has(i)){if(d._t0==null)d._t0=clock;paint(d,(clock-d._t0)%D)}})}
function tick(n){const dt=Math.min(.1,(n-last)/1000);last=n;clock+=dt;frame(dt);raf=requestAnimationFrame(tick)}
const active=()=>page.classList.contains('on');
function run(){cancelAnimationFrame(raf);raf=0;if(!active())return;const m=reduce.matches;
 if((seenT||seenS||visible.size)&&!held&&!document.hidden&&!m){last=performance.now();raf=requestAnimationFrame(tick)}else frame();
 pbs.forEach(b=>{b.hidden=m;const s=held?'Play animation':'Pause animation';b.querySelector('span').textContent=s;b.setAttribute('aria-label',s);b.querySelector('svg').innerHTML=`<path d="${held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z'}" fill="currentColor"/>`});
 if(m&&capOn!==-2){capOn=-2;capT.textContent='Still image: the site is set up before the first truck arrives'}}
function layout(){if(!stage)return;const a=tourBox.clientWidth,b=tourBox.clientHeight,c=stageBox.clientWidth,d=stageBox.clientHeight;tour.size(a,b,384);stage.size(c,d,wide.matches?clamp(d*410/(c-dock.offsetWidth-40),440,640):384);
 els.forEach((e,i)=>{const home=wide.matches?dock:steps[i].querySelector('.g-slot');if(e.parentElement!==home)home.append(e);e.classList.toggle('show',!wide.matches||i===act)});cam=null;if(!raf)frame()}
function choose(i){if(i===act)return;act=i;since=clock;els.forEach((e,k)=>e.classList.toggle('show',!wide.matches||k===act));steps.forEach((s,k)=>s.classList.toggle('on',k===act));sN.textContent=`Step ${act+1} of ${S.N}`;turn();if(!raf)frame()}
/* on a narrow screen one step shows at a time, with Back and Next; on a wide one the phone stays beside the steps as they scroll */
const pager=$('.g-nav'),[back,next]=pager.querySelectorAll('button');
function turn(){pager.hidden=wide.matches;page.classList.toggle('g-one',!wide.matches);back.disabled=!act;next.disabled=act===S.N-1;pager.querySelector('p').textContent=`Step ${act+1} of ${S.N}`;chips.forEach((b,k)=>{if(!wide.matches&&k===act)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})}
const go=i=>{choose(i);const h=steps[i].querySelector('h3');(wide.matches?steps[i]:stageBox).scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});h.focus({preventScroll:true})};
const named=()=>{const i=steps.findIndex(s=>'#'+s.id===location.hash);if(i>=0&&!wide.matches){choose(i);stageBox.scrollIntoView({block:'start'})}};
let due=0;function onScroll(){if(due||!stage||!active()||!wide.matches)return;due=requestAnimationFrame(()=>{due=0;const line=wide.matches?innerHeight*.5:stageBox.getBoundingClientRect().bottom+(innerHeight-stageBox.getBoundingClientRect().bottom)*.45;let k=0;steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)k=i});choose(k)})}

/* ---------- start when the page is first opened ---------- */
function start(){if(stage||!active())return;tour=S.mount($('#gTourSvg'),{tags:true,fx:'tour'});stage=S.mount($('#gStageSvg'));page.classList.add('g-live');steps[0].classList.add('on');
 const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.target===tourBox)seenT=e.isIntersecting;else seenS=e.isIntersecting});run()});io.observe(tourBox);io.observe(stageBox);
 const ip=new IntersectionObserver(es=>{es.forEach(e=>{const i=els.indexOf(e.target);if(e.isIntersecting)visible.add(i);else{visible.delete(i);els[i]._t0=null}});if(!wide.matches)run()},{threshold:.35});els.forEach(e=>ip.observe(e));
 new ResizeObserver(layout).observe(stageBox);new ResizeObserver(layout).observe(tourBox);
 addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',run);reduce.addEventListener('change',()=>{capOn=-1;run()});wide.addEventListener('change',()=>{turn();layout();run();onScroll()});
 pbs.forEach(b=>b.addEventListener('click',()=>{held=!held;run()}));
 const nav=document.querySelector('.nav');if(nav)new ResizeObserver(()=>page.style.setProperty('--navh',nav.getBoundingClientRect().height+'px')).observe(nav);
 turn();layout();run();onScroll();named()}
/* the numbered buttons go to the step itself; the address stays on this page */
chips.forEach((b,i)=>b.addEventListener('click',()=>go(i)));back.addEventListener('click',()=>go(act-1));next.addEventListener('click',()=>go(act+1));addEventListener('hashchange',named);
start();run();
window.__obGuide={set(t,i){held=true;cancelAnimationFrame(raf);raf=0;clock=t;since=0;if(i!=null)choose(i),since=0;cam=null;run()},get act(){return act}};
})();
