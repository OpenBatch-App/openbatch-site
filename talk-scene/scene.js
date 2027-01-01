/* Speaking page. Two things share the pictures in talk-scene/art.js:
   1. "Who will be in the room?": an auditorium seen from the back row. Choosing an audience fills the seats with those people,
      in different places each time, and puts the talks that suit them on the screen. With nothing chosen, a mixed crowd watches all eight.
   2. The eight topic cards, which tilt with depth under a mouse.
   The choice itself, the learning points and the form are handled by src/js/site.js and work without this file.
   Movement: Anime.js 5 (MIT, start-scene/vendor/). Depth: Atropos (MIT, talk-scene/vendor/). Both load only when near the screen.
   With reduced motion nobody moves while you watch, the seats are simply full and the screen holds one talk. */
(()=>{
const K=window.__obKit,A8=window.__obTalkArt,room=document.getElementById('talkRoom');if(!K||!A8||!room)return;
const src=document.currentScript.src,{G,figure,pose}=K,{art,own}=A8;
const NS='http://www.w3.org/2000/svg',H=720,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:1320px)'),hover=matchMedia('(hover:hover) and (pointer:fine)');
let seed=77;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),times=(n,fn)=>many(n,fn).join('');
const cards=[...document.querySelectorAll('.topics .topic')],titles=cards.map(c=>c.querySelector('h3').textContent.trim());

/* ---------- people, seen from behind: origin where the neck meets the shoulders ---------- */
const SKIN=['#CB8F68','#7D4F34','#B0774D','#5B3827','#DBA380','#E3B18C'],HAIR=['#17110E','#33251B','#5A3A22','#8A6A45','#9A948A','#6E3B22','#241A16'];
const tone=(c,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.substr(i,2),16)*k))).toString(16).padStart(2,'0')).join('');
function person(o){
 const sk=pick(SKIN),hr=pick(o.cut==='long'?HAIR.filter(h=>h!=='#9A948A'):HAIR),c=o.top,arm=`<g class="arm"><path d="M31 26L44 -36L40 -66" fill="none" stroke="${c}" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 -64L39 -76" stroke="${sk}" stroke-width="12" stroke-linecap="round"/><path d="M35 -80l-3 -14M40 -82v-16M45 -80l4 -13" stroke="${sk}" stroke-width="5" stroke-linecap="round"/></g>`;
 const body=`<path d="M-9 -20H9V4H-9z" fill="${tone(sk,.8)}"/><path d="M-43 90C-46 30 -38 8 -11 0H11C38 8 46 30 43 90z" fill="${c}"/><path d="M-41 40C-39 16 -30 7 -11 1H11C30 7 39 16 41 40" fill="none" stroke="#DDF7C6" stroke-opacity=".38" stroke-width="2.4"/>`;
 const vest=o.vest?`<path d="M-30 90V14Q-24 5 -14 2L0 12L14 2Q24 5 30 14V90z" fill="${o.vest}"/><path d="M-22 7L20 60M22 7L-20 60M-30 56H30" stroke="#F2F6F5" stroke-width="6.5"/>`:'';
 const extra={collar:`<path d="M-13 3Q0 -7 13 3L10 9Q0 0 -10 9z" fill="${tone(c,1.35)}"/>`,hood:`<path d="M-21 6Q0 -12 21 6Q17 30 0 32Q-17 30 -21 6z" fill="${tone(c,.78)}"/>`,pack:`<path d="M-27 90V34Q-26 18 -10 18H10Q26 18 27 34V90z" fill="${tone(c,.55)}"/><path d="M-16 44H16" stroke="#BDEB73" stroke-width="3.5"/><path d="M-23 24L-20 5M23 24L20 5" stroke="${tone(c,.55)}" stroke-width="7"/>`,scarf:`<path d="M-17 -4Q0 8 17 -4L19 7Q0 19 -19 7z" fill="#BDEB73"/>`}[o.extra]||'';
 const head=`<path d="M-19 -36q-5 0 -4 7t6 6zM19 -36q5 0 4 7t-6 6z" fill="${sk}"/><path d="M-18 -42C-18 -64 18 -64 18 -42C19 -22 11 -10 0 -10C-11 -10 -19 -22 -18 -42z" fill="${sk}"/>`;
 const cut={short:`<path d="M-19 -36C-23 -70 23 -70 19 -36Q14 -20 10 -20H-10Q-14 -20 -19 -36z" fill="${hr}"/>`,long:`<path d="M-20 -38C-24 -72 24 -72 20 -38C22 -14 25 2 19 12Q0 20 -19 12C-25 2 -22 -14 -20 -38z" fill="${hr}"/><path d="M-6 -54Q-10 -20 -8 10M7 -54Q10 -20 9 10" stroke="#fff" stroke-opacity=".12" stroke-width="2.4" fill="none"/>`,
  bun:`<path d="M-19 -36C-23 -70 23 -70 19 -36Q14 -18 0 -16Q-14 -18 -19 -36z" fill="${hr}"/><circle cy="-66" r="11" fill="${hr}"/><path d="M-9 -59Q0 -55 9 -59" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>`,curly:`<path d="M-22 -36C-34 -50 -24 -70 -10 -70C-2 -78 14 -76 17 -66C30 -62 30 -44 22 -36C22 -20 10 -16 0 -17C-10 -16 -22 -20 -22 -36z" fill="${hr}"/>`,
  bald:`<path d="M-19 -38Q-17 -22 -10 -20H10Q17 -22 19 -38Q0 -28 -19 -38z" fill="${hr}"/><path d="M-9 -56Q-3 -60 4 -59" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" fill="none"/>`}[o.cut||'short'];
 const h=o.hatc||'#F1EFE6',hat={hard:`<path d="M-23 -40C-25 -78 25 -78 23 -40z" fill="${h}"/><path d="M-26 -42Q0 -34 26 -42L25 -36Q0 -28 -25 -36z" fill="${tone(h,.78)}"/><path d="M-5 -67Q-7 -54 -6 -39M5 -67Q7 -54 6 -39" stroke="${tone(h,.7)}" stroke-width="2.2" fill="none"/><path d="M-16 -56Q-11 -65 -4 -67" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  cap:`<path d="M-20 -40C-21 -72 21 -72 20 -40Q0 -34 -20 -40z" fill="${h}"/><path d="M-9 -38Q0 -52 9 -38z" fill="${hr}"/><path d="M-10 -38H10" stroke="${tone(h,.7)}" stroke-width="3.4"/>`,
  grad:`<path d="M-19 -40C-19 -62 19 -62 19 -40z" fill="#14201D"/><path d="M0 -76L36 -62L0 -50L-36 -62z" fill="#1F302B"/><path d="M0 -76L36 -62" stroke="#BDEB73" stroke-width="2"/><path d="M0 -62L26 -58V-38" stroke="#BDEB73" stroke-width="2.6" fill="none"/><circle cx="26" cy="-36" r="4" fill="#BDEB73"/>`}[o.hat]||'';
 return arm+body+vest+extra+head+cut+hat}
const LIME='#B4E365',ORG='#EE8A3A',HATS=['#F1EFE6','#F1EFE6','#F2C14B','#3E7FA3','#C2543B'],CUT=['short','short','long','bun','curly','bald'];
const DARK=['#26343A','#2E4A46','#3B3F4A','#54483C','#1F2A2B'],SHIRT=['#3E566E','#6F8FA6','#7F5A46','#476B60','#8A8F86','#A5673F'],GREEN=['#3F7A55','#5E8F4E','#2F6B62','#8DA35A','#C9B27A'];
const CROWD=[
 ()=>rnd()<.5?{top:pick(SHIRT),hat:'hard',hatc:pick(['#F1EFE6','#F1EFE6','#3E7FA3']),extra:'collar',cut:pick(['short','long'])}:{top:pick(SHIRT),extra:'collar',cut:pick(CUT)},
 ()=>({top:pick(SHIRT),vest:rnd()<.75?LIME:ORG,hat:'hard',hatc:pick(HATS),cut:pick(['short','short','long'])}),
 ()=>rnd()<.6?{top:pick(['#2F665C','#2F665C','#4B647C']),hat:'cap',hatc:pick(['#123B32','#C2543B','#D9D2BC','#3E566E']),extra:'collar'}:{top:'#2F665C',vest:ORG,hat:'hard',hatc:pick(HATS)},
 ()=>({top:pick(DARK),cut:pick(['bun','long','curly','bald','short','bun']),extra:rnd()<.3?'scarf':'collar'}),
 ()=>({top:pick(GREEN),cut:pick(CUT),extra:rnd()<.35?'scarf':rnd()<.4?'pack':'collar'}),
 ()=>rnd()<.22?{top:'#1F302B',hat:'grad',cut:pick(['short','long'])}:{top:pick(['#A5474A','#4B647C','#D09A3E','#5E8F4E','#7A5C8E','#C9C4B4']),extra:pick(['hood','hood','pack']),cut:pick(CUT),...(rnd()<.2?{hat:'cap',hatc:'#26343A'}:{})},
 ()=>rnd()<.45?{top:pick(['#6F8FA6','#8A8F86']),vest:LIME,cut:pick(CUT)}:{top:pick(['#28394B','#3B3F4A','#4A3F38']),extra:'collar',cut:pick(['short','bun','bald','long'])}];
const mixed=()=>CROWD[Math.floor(rnd()*7)]();

/* ---------- the room ---------- */
const SX=610,SY=64,SW=560,SH=315,FY=478,X0=-640,X1=2080;
const ROWS=[{y:560,s:.66,gap:74},{y:622,s:.86,gap:97},{y:700,s:1.1,gap:126}];
const view=room.querySelector('.tr-view'),svg=view.querySelector('svg'),btn=room.querySelector('.pausebtn');
const seat=`<path d="M-41 130V34Q-40 20 -26 18Q0 13 26 18Q40 20 41 34V130z" fill="url(#tk-seat)"/><path d="M-40 38Q-39 21 -26 19Q0 14 26 19Q39 21 40 38" fill="none" stroke="#5FA08E" stroke-width="2.4"/>`;
const kit=document.querySelector('#homeScene defs').innerHTML;
svg.innerHTML=`<defs>${own(kit)}${A8.defs}
<linearGradient id="tk-seat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#225B4E"/><stop offset=".6" stop-color="#0D2E27"/></linearGradient>
<linearGradient id="tk-wallr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071F1A"/><stop offset="1" stop-color="#174A3F"/></linearGradient>
<linearGradient id="tk-stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98A55"/><stop offset="1" stop-color="#5F4024"/></linearGradient>
<linearGradient id="tk-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6D8" stop-opacity=".04"/></linearGradient>
<linearGradient id="tk-scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061713" stop-opacity="0"/><stop offset=".55" stop-color="#061713" stop-opacity=".86"/><stop offset="1" stop-color="#061713" stop-opacity=".96"/></linearGradient>
<linearGradient id="tk-dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061713" stop-opacity="0"/><stop offset="1" stop-color="#061713" stop-opacity=".8"/></linearGradient>
<radialGradient id="tk-halo"><stop offset="0" stop-color="#CFF39A" stop-opacity=".42"/><stop offset="1" stop-color="#CFF39A" stop-opacity="0"/></radialGradient></defs>
<path d="M${X0} -40H${X1}V${H}H${X0}z" fill="url(#tk-wallr)"/>${times(46,i=>`<path d="M${X0+i*60} -40V${FY-40}" stroke="#0A2822" stroke-width="7"/><path d="M${X0+i*60+5} -40V${FY-40}" stroke="#2A6A5C" stroke-opacity=".35" stroke-width="2"/>`)}
<ellipse cx="${SX+SW/2}" cy="${SY+SH/2}" rx="560" ry="330" fill="url(#tk-halo)"/>
<path d="M${X0} ${FY-44}H${X1}V${FY+20}H${X0}z" fill="url(#tk-stage)"/><path d="M${X0} ${FY-44}H${X1}" stroke="#E3B77E" stroke-width="2.4"/>${times(28,i=>`<path d="M${X0+i*100} ${FY-44}l-26 64" stroke="#4A301A" stroke-opacity=".5" stroke-width="1.6"/>`)}
<path d="M${X0} ${FY+20}H${X1}V${H}H${X0}z" fill="#0A2822"/><path d="M${X0} ${FY+21}H${X1}" stroke="#BDEB73" stroke-width="3"/>
<path d="M${SX-30} ${FY-40}L${SX+20} ${FY+12}H${SX+SW-60}L${SX+SW-10} ${FY-40}z" fill="#CFF39A" opacity=".16"/>
<path d="M${SX+90} -40V${SY}M${SX+SW-90} -40V${SY}" stroke="#04130F" stroke-width="5"/><rect x="${SX-13}" y="${SY-13}" width="${SW+26}" height="${SH+26}" rx="8" fill="#04130F"/><rect x="${SX-12}" y="${SY-12}" width="${SW+24}" height="${SH+24}" rx="8" fill="none" stroke="#3C7F70" stroke-width="2"/><g id="tk-screen"></g>
<ellipse cx="1246" cy="${FY-4}" rx="104" ry="20" fill="#FFF6D8" opacity=".5"/><g id="tk-who"><g transform="translate(1108 ${f(FY-4-398*1.34)}) scale(1.34)">${own(figure('speaker',-1,{skin:'s5',top:'navy',sleeve:'navy',pants:'navy',hair:'#7D746A',boots:'boot'}))}</g></g>
<g transform="translate(1206 ${FY+4})"><path d="M-34 0L-24 -92H26L34 0z" fill="${own(G('wood'))}"/><path d="M-34 0L-24 -92H-6L-8 0z" fill="#EBC793" opacity=".45"/><path d="M-36 -98L30 -104L36 -90H-30z" fill="#735230"/><g transform="translate(-13 -66) scale(.27)" fill="#123B32"><path d="M50 4L94 29L77 39L50 24L23 39L6 29zM6 37L23 47V69L43 81V100L6 79zM94 37V79L57 100V81L77 69V47z"/></g><path d="M-8 -100Q-6 -128 8 -136" stroke="#1C2321" stroke-width="3" fill="none"/><ellipse cx="11" cy="-138" rx="7" ry="4.6" fill="#1C2321" transform="rotate(-24 11 -138)"/></g>
<clipPath id="tk-behind"><path d="M-90 -160H90V60H-90z"/></clipPath><g id="tk-beams"><path d="M1330 -40L1150 ${FY}H1350z" fill="url(#tk-beam)"/><path d="M400 -40L560 ${FY}H780L430 -40z" fill="url(#tk-beam)" opacity=".5"/><path d="M1560 -40L1330 ${FY}H1500L1600 -40z" fill="url(#tk-beam)" opacity=".45"/></g>
${ROWS.map((r,i)=>`<g class="row" data-r="${i}"><g class="ppl"></g><g>${seats(r,i).map(x=>`<g transform="translate(${f(x)} ${r.y}) scale(${r.s})">${seat}</g>`).join('')}</g></g><path d="M${X0} ${r.y-10}H${X1}V${H}H${X0}z" fill="url(#tk-dim)" opacity="${[.35,.3,.7][i]}"/>`).join('')}`;
function seats(r,i){const o=[];for(let x=720-r.gap*(18-i*3)+(i%2)*r.gap/2;x<X1-100;x+=r.gap)o.push(x);return o}
A8.rig('speaker',svg);
const hand={v:0},stand=()=>{const v=hand.v;pose('speaker',{hip:[104,317],lean:3+2*v,head:mix(3,-7,v),hf:[mix(80,52,v),mix(301,246,v)],hb:[86,304],ff:[96,396],fb:[116,395]})};stand();

/* seats fill from the middle of each row outwards. Each person is cut off behind their own chair, so nobody who ducks shows between the chairs in front */
const spots=[];ROWS.forEach((r,i)=>{const at=svg.querySelector(`.row[data-r="${i}"] .ppl`);seats(r,i).forEach(x=>{const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${f(x)} ${r.y}) scale(${r.s})`);g.setAttribute('clip-path','url(#tk-behind)');g.innerHTML='<g class="p"></g>';at.append(g);spots.push({x,r:i,p:g.firstChild,who:null})})});
const order=spots.slice().sort((a,b)=>Math.abs(a.x-820)*.8+a.r*110-Math.abs(b.x-820)*.8-b.r*110);
/* each audience is the same people every time, but they are dealt new seats, and nobody gets the seat they had before. The few empty seats, all in the far row, move too */
const crowds={},any=n=>Math.floor(Math.random()*n),deal=a=>{for(let i=a.length-1;i>0;i--){const j=any(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const back=spots.filter(s=>!s.r),free=Math.round(back.length*.1),sit=(s,w)=>{s.who=w;s.p.innerHTML=w?w.art:''};
const cast=n=>{seed=77+n*991;const c=crowds[n]||(crowds[n]=many(spots.length-free,()=>({art:person(n?CROWD[n-1]():mixed()),seat:null})));
 const none=new Set(deal(back.slice()).slice(0,free)),seats=spots.filter(s=>!none.has(s)),p=deal(c.slice());
 seats.forEach((s,i)=>{if(p[i].seat===s){const j=(i+1+any(p.length-1))%p.length;if(p[j].seat!==seats[i]&&p[i].seat!==seats[j])[p[i],p[j]]=[p[j],p[i]]}});
 none.forEach(s=>sit(s,null));seats.forEach((s,i)=>{p[i].seat=s;sit(s,p[i])})};
let A=null,job=0,cur=0;
function fill(n){cur=n;const me=++job;if(!A||!live()){spots.forEach(s=>s.p.style.transform='');cast(n);return}
 const els=order.map(s=>{s.busy=false;return s.p});A.utils.remove(els);
 A.animate(els,{translateY:130,duration:300,delay:A.stagger(5),ease:'in(2)'}).then(()=>{if(me!==job)return;cast(n);
  A.animate(els,{translateY:[130,0],duration:620,delay:A.stagger(11),ease:'outBack(1.5)'})})}
/* while a talk runs, a few people duck down and come up in each other's seats */
function trade(){if(!A||!live())return;const s=deal(spots.filter(s=>s.who&&!s.busy&&s.x>wid[0]+30&&s.x<wid[1]-30)).slice(0,10),me=job;if(s.length<2)return;const els=s.map(q=>q.p);s.forEach(q=>q.busy=true);
 A.animate(els,{translateY:130,duration:320,delay:A.stagger(45),ease:'in(2)'}).then(()=>{if(me!==job)return;const w=s.map(q=>q.who);s.forEach((q,i)=>{const p=w[(i+1)%w.length];p.seat=q;sit(q,p)});
  A.animate(els,{translateY:[130,0],duration:620,delay:A.stagger(60),ease:'outBack(1.5)'}).then(()=>{if(me===job)s.forEach(q=>q.busy=false)})})}
function raise(){const s=order.filter(s=>s.r&&s.who&&!s.busy&&s.x>wid[0]+40&&s.x<wid[1]-40);if(!A||!s.length)return;const a=s[Math.floor(Math.random()*s.length)].p.querySelector('.arm');if(!a)return;
 A.createTimeline().add(a,{translateY:[96,0],opacity:[1,1],duration:420,ease:'outBack(1.4)'}).add(a,{translateY:96,duration:340,ease:'in(2)'},1700).add(a,{opacity:0,duration:1})}

/* a picture whose figure moves (talk 07's finisher) takes two strokes in the 4.8 s the other pictures play, then rests */
const strokes=(a,on)=>{if(!a?.tkMove)return;let t0;const tick=n=>{const t=n-(t0??=n),go=on()&&t<4800;a.tkMove(go?(1-Math.cos(t/2400*2*Math.PI))/2:0);if(go)requestAnimationFrame(tick)};requestAnimationFrame(tick)};

/* ---------- the screen ---------- */
const screen=svg.querySelector('#tk-screen');let list=[1,2,3,4,5,6,7,8],at=0,timer=0,shown=null;
const wrap=(t,n)=>t.split(' ').reduce((o,w)=>{const l=o.length-1;(o[l]+' '+w).trim().length>n?o.push(w):o[l]=(o[l]+' '+w).trim();return o},['']);
function show(n,quick){const g=document.createElementNS(NS,'g'),a=art(n);for(const[k,v]of[['x',SX],['y',SY],['width',SW],['height',SH]])a.setAttribute(k,v);
 const l=wrap(titles[n-1],34),y=SY+SH-20-(l.length-1)*32;g.append(a);
 g.insertAdjacentHTML('beforeend',`<path d="M${SX} ${y-84}H${SX+SW}V${SY+SH}H${SX}z" fill="url(#tk-scrim)"/><g font-family="Noto Sans,Arial,sans-serif"><text x="${SX+24}" y="${y-36}" font-size="15" font-weight="700" letter-spacing="1.4" fill="#BDEB73">TALK ${String(n).padStart(2,'0')}</text>${l.map((s,i)=>`<text x="${SX+24}" y="${y+i*32}" font-size="27" font-weight="800" letter-spacing="-.5" fill="#fff"></text>`).join('')}</g>`);
 [...g.querySelectorAll('text')].slice(-l.length).forEach((t,i)=>t.textContent=l[i]);
 const old=shown;shown=g;screen.append(g);if(live())strokes(a,()=>live()&&a.isConnected);
 if(A&&live()&&!quick){A.animate(g,{opacity:[0,1],duration:650,ease:'out(2)'}).then(()=>old?.remove());A.createTimeline().add(hand,{v:1,duration:700,ease:'inOut(3)',onUpdate:stand}).add(hand,{v:0,duration:900,ease:'inOut(3)',onUpdate:stand},2700)}else old?.remove()}
function next(){at=(at+1)%list.length;show(list[at]);trade();if(at%2)raise()}

/* ---------- play, pause, size ---------- */
let seen=false,held=false,wid=[0,1440];
const live=()=>seen&&!held&&!document.hidden&&!reduce.matches;
function run(){clearInterval(timer);const on=live(),was=view.classList.contains('tk-live'),a=shown?.querySelector('.tk-svg');view.classList.toggle('tk-live',on);if(on&&!was)strokes(a,()=>live()&&a.isConnected);if(on)timer=setInterval(next,5200);
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
function size(){const W=view.clientWidth,h=view.clientHeight;if(!W||!h)return;let y=0,k=H/h,x;if(wide.matches)x=720-W*k/2;else{y=34;k=(H-y)/h;x=950-W*k/2}
 wid=[x,x+W*k];svg.setAttribute('viewBox',`${f(x)} ${y} ${f(W*k)} ${H-y}`)}
btn.addEventListener('click',()=>{held=!held;run()});
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);

/* ---------- choosing an audience ---------- */
const chips=[...room.querySelectorAll('.aud-chips .chip')],panels=[...room.querySelectorAll('.aud-p')];
chips.forEach((c,i)=>c.addEventListener('click',()=>{const on=c.getAttribute('aria-pressed')==='true',p=panels[i],ids=[...p.querySelectorAll('[data-topic]')].map(a=>+a.dataset.topic);
 list=on?ids:[1,2,3,4,5,6,7,8];at=0;fill(on?i+1:0);show(list[0]);run();
 if(on&&!p.querySelector('.tk-svg'))p.querySelectorAll('ol li').forEach((li,k)=>{const d=document.createElement('div');d.className='aud-th';d.append(art(ids[k]));li.prepend(d)});
 const some=document.querySelector('.tp-all');if(some){some.hidden=!on;cards.forEach((t,k)=>{t.hidden=on&&!ids.includes(k+1)});some.querySelector('span').textContent=on?`Showing the three that suit ${p.dataset.aud.toLowerCase()}.`:''}
 cards.forEach((t,k)=>{t.querySelector('.fit')?.remove();const y=on&&ids.includes(k+1);t.classList.toggle('is-fit',y);if(y){const b=document.createElement('p');b.className='fit';b.textContent='Suits '+p.dataset.aud.toLowerCase();t.querySelector('.no').after(b)}});
 if(on&&A&&!reduce.matches)A.animate(p.querySelectorAll('li'),{opacity:[0,1],translateY:[18,0],duration:520,delay:A.stagger(60),ease:'out(3)'})}));

document.querySelector('.tp-all button')?.addEventListener('click',()=>{cards.forEach(t=>{t.hidden=false});document.querySelector('.tp-all').hidden=true;cards[0].querySelector('.ask').focus({preventScroll:true})});
/* ---------- topic cards ---------- */
const play=c=>{if(reduce.matches||c.classList.contains('tk-play'))return;c.classList.add('tk-play');strokes(c.querySelector('.tk-svg'),()=>c.classList.contains('tk-play'));setTimeout(()=>c.classList.remove('tk-play'),4800)};
cards.forEach((c,i)=>{c.querySelector('.tk-art').append(art(i+1));c.addEventListener('pointerenter',()=>play(c))});
const enter=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){enter.unobserve(e.target);play(e.target)}}),{threshold:.4});cards.forEach(c=>enter.observe(c));
/* Atropos needs its own nest of boxes; they are added only where there is a mouse */
function tilt(){if(!hover.matches||reduce.matches)return;import(new URL('vendor/atropos.min.mjs',src)).then(({default:Atropos})=>cards.forEach(c=>{
 let b=c;for(const k of['scale','rotate','inner']){const d=document.createElement('div');d.className='atropos-'+k;if(b===c)d.append(...c.childNodes);else d.append(...b.childNodes);b.append(d);b=d}
 c.classList.add('atropos');Atropos({el:c,rotateXMax:5,rotateYMax:5,shadow:false,activeOffset:18,duration:260})})).catch(()=>{})}

room.classList.add('tr-on');size();cast(0);show(1,true);run();
new ResizeObserver(size).observe(view);wide.addEventListener('change',size);
let asked=false;new IntersectionObserver(e=>{if(asked||!e.some(x=>x.isIntersecting))return;asked=true;tilt();if(!reduce.matches)import(new URL('../start-scene/vendor/anime.esm.min.js',src)).then(m=>{A=m;if(seen)fill(cur)}).catch(()=>{})},{rootMargin:'600px'}).observe(room);
new IntersectionObserver(e=>{const was=seen;seen=e[e.length-1].isIntersecting;if(seen&&!was&&A&&!view.dataset.in)fill(cur);if(seen)view.dataset.in=1;run()},{threshold:.2}).observe(view);
})();
