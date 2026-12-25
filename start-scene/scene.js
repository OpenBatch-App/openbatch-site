/* Home page, "Where to start": one pour seen by four people. Each asks a question; choosing one moves the
   camera to that person and plays a short answer in three parts. The links under the scene work without it.
   Figures, colours and trees come from home-scene/scene.js. Tweens and timelines use Anime.js 5 (MIT,
   start-scene/vendor/), loaded only when the section is near the screen. The drawn state of every card is its
   finished state, so with reduced motion, or if Anime.js does not load, the whole answer is simply shown.
   Every figure and statement here repeats one already published elsewhere on this site. Strengths are read from OB. */
(()=>{
const K=window.__obKit,sec=document.getElementById('start'),root=document.getElementById('startScene');if(!K||!sec||!root)return;
const src=document.currentScript.src,{PAL,G,FIG,figure,pose,place}=K;
const view=root.querySelector('.ws-view'),svg=view.querySelector('svg'),panel=root.querySelector('.ws-panel'),tabs=[...root.querySelectorAll('.ws-tab')],btn=view.querySelector('.pausebtn'),back=view.querySelector('.ws-back');
const TAU=2*Math.PI,GY=398,f=n=>Math.round(n*10)/10,mix=(a,b,p)=>a+(b-a)*p;
let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const star='<sup class="fl" aria-hidden="true">*</sup><span class="sr"> (under review)</span>';

/* ---------- cards: small drawings, 330 x 150 ---------- */
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" ${o}>${t}</text>`;
const tick=(x,y,t,c)=>`<g class="${c}"><circle cx="${x+8}" cy="${y-4.5}" r="8" fill="#BDEB73"/><path d="M${x+4} ${y-4.5}l3 3l5.4 -6" fill="none" stroke="#123B32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>${T(x+22,y,t)}</g>`;
const open=(x,y,t,c)=>`<g class="${c}"><circle cx="${x+8}" cy="${y-4.5}" r="7.4" fill="#fff" stroke="#B15A26" stroke-width="1.6" stroke-dasharray="3 2.4"/>${T(x+8,y-.6,'?','text-anchor="middle" font-size="11" fill="#B15A26"')}${T(x+22,y,t)}</g>`;
const drop=(x,y,c)=>`<path class="${c}" d="M${x} ${y-9}C${x+5} ${y-3} ${x+5.4} ${y+3} ${x} ${y+3}C${x-5.4} ${y+3} ${x-5} ${y-3} ${x} ${y-9}z" fill="#3F8FB5"/>`;

const cityCard=`${T(165,17,'1,860 ft² of roadway pavement','text-anchor="middle" class="b"')}
<g class="dim" stroke="#123B32" stroke-width="1.6" fill="none"><path class="dl" d="M14 28H316"/><path d="M14 23v10M316 23v10"/></g>
<g class="strip"><path d="M14 38H316V72H14z" fill="#B9C0BA"/><path d="M14 72H316V76H14z" fill="#8B938D"/>${times(10,i=>`<path d="M${f(14+302/11*(i+1))} 38V72" stroke="#7C8580" stroke-width="1.4"/>`)}${times(6,i=>`<path d="M14 ${43+i*5}H316" stroke="#fff" stroke-opacity=".22"/>`)}</g>
${tick(14,104,'Placed by a crew','s1')}${tick(14,132,'Familiar methods','s2')}${open(170,104,'Carbon figures','o1')}${open(170,132,'Durability evidence','o2')}`;

const psi=(typeof OB==='object'?JSON.stringify(OB):'').match(/\{"id":"strength-day-[^}]*\}/g);
const PTS=(psi||[]).map(s=>JSON.parse(s)).filter(m=>m.status!=='withdrawn').sort((a,b)=>a.age_days-b.age_days).map(m=>({d:m.age_days,v:m.value,s:m.status==='under review'}));
const px=d=>f(26+d/59*278),py=v=>f(128-v/4500*104),num=v=>v.toLocaleString('en-US');
const last=PTS[PTS.length-1];
const engCard=`<path d="M16 128H318" stroke="#8B958F" stroke-width="1.4"/><g class="tg"><path d="M16 ${py(4000)}H318" stroke="#123B32" stroke-width="1.6" stroke-dasharray="5 4"/>${T(18,py(4000)-6,'4,000 psi study target','fill="#123B32"')}</g>
${PTS.map(p=>T(px(p.d),143,p===last?p.d+' days':p.d,`text-anchor="${p===last?'end':'middle'}" ${p===last?'dx="13"':''} class="m"`)).join('')}
<path class="ln" d="M${PTS.map(p=>px(p.d)+' '+py(p.v)).join('L')}" fill="none" stroke="#4E8F2E" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
${PTS.map(p=>`<g class="pt"><circle cx="${px(p.d)}" cy="${py(p.v)}" r="4.6" fill="#123B32"/>${p===last?T(318,py(p.v)-10,num(p.v)+(p.s?'*':''),'text-anchor="end" class="b"'):T(px(p.d)+7,py(p.v)+14,num(p.v)+(p.s?'*':''),'class="b"')}</g>`).join('')}
${last?`<g class="o1"><circle cx="${px(last.d)}" cy="${py(last.v)}" r="10" fill="none" stroke="#B15A26" stroke-width="1.8" stroke-dasharray="3.4 2.6"/>${T(318,py(last.v)+26,'no lab report yet','text-anchor="end" fill="#B15A26"')}</g>`:''}`;

const wheels=xs=>xs.map(x=>`<circle cx="${x}" cy="0" r="4" fill="#1C2321"/><circle cx="${x}" cy="0" r="1.5" fill="#C9D0CC"/>`).join('');
const flat=`<path d="M0 -5H30V-2H0z" fill="#3B4643"/><path d="M3 -18q8 -3 11 0v13H3zM16 -18q8 -3 11 0v13H16z" fill="#fff" stroke="#8B958F"/><path d="M31 -17h8l5 7v8H31z" fill="#2F665C"/><path d="M34 -15h4l3 5h-7z" fill="#CFE2DF"/>${wheels([7,22,38])}`;
const mixer=`<path d="M0 -5H32V-2H0z" fill="#3B4643"/><path d="M1 -13L8 -22L26 -19L30 -10L22 -5L6 -5z" fill="#F4F5EF" stroke="#8B958F"/><path d="M9 -21L14 -5M19 -20L24 -6" stroke="#2F665C" stroke-width="2.6"/><path d="M33 -17h8l5 7v8H33z" fill="#2F665C"/><path d="M36 -15h4l3 5h-7z" fill="#CFE2DF"/>${wheels([7,16,40])}`;
const prodCard=`<path d="M214 24V62M214 92V136" stroke="#8B958F" stroke-width="1.4" stroke-dasharray="3 3"/>${T(220,147,'jobsite','class="m"')}
<g class="l1">${T(12,15,'Phase I: mixed beside the pour','class="b"')}<path d="M12 55H318" stroke="#C6CBC2" stroke-width="7" stroke-linecap="round"/><path class="b1" d="M222 55H318" stroke="#7DB83F" stroke-width="7" stroke-linecap="round"/><g class="v1" transform="translate(166 47)">${flat}</g>${drop(224,40,'d1')}${T(234,41,'water in','class="w1" fill="#2B6F90"')}</g>
<g class="l2">${T(12,82,'Phase II plan: ready-mix truck','class="b"')}<path d="M12 122H318" stroke="#C6CBC2" stroke-width="7" stroke-linecap="round"/><path class="b2" d="M18 122H318" stroke="#7DB83F" stroke-width="7" stroke-linecap="round"/><g class="v2" transform="translate(162 114)">${mixer}</g>${drop(18,107,'d2')}${T(28,108,'water in','class="w2" fill="#2B6F90"')}</g>
<g class="o1">${times(5,i=>`<circle class="bb" cx="${[171,178,184,175,182][i]}" cy="${[98,102,99,106,107][i]}" r="${[2.2,1.8,2.4,1.6,2][i]}" fill="#fff" stroke="#3F8FB5" stroke-width="1.1"/>`)}${T(222,103,'air: 5.5% goal?','fill="#B15A26"')}</g>`;

const hx=h=>f(96+h/3*216),ROW=[['Screeding',0,1],['Bleed water',0,1.5],['Floating',1.5,2],['Edging',2.25,2.25],['Broom finish',2.5,2.5]];
const finCard=`${times(4,i=>`<path d="M${hx(i)} ${i>1?54:8}V118" stroke="#D3D7CE"/>${T(hx(i),132,i+':00','text-anchor="middle" class="m"')}`)}${T(204,146,'hours after placement began','text-anchor="middle" class="m"')}
${ROW.map(([n,a,b],i)=>{const y=18+i*23;return`${T(8,y+4,n)}${a===b?`<circle class="rw" cx="${hx(a)}" cy="${y}" r="6.4" fill="${i===4?'#4E8F2E':'#2F665C'}"/>`:`<path class="rw bar" d="M${hx(a)+5} ${y}H${hx(b)-5}" stroke="${i===1?'#8FB9CB':'#2F665C'}" stroke-width="10" stroke-linecap="round"/>`}`}).join('')}
${T(hx(2.5)-11,114,'about 2:30','text-anchor="end" class="b bl"')}<path class="ph" opacity="0" d="M${hx(2.5)} 6V118" stroke="#B15A26" stroke-width="1.8"/>
${tick(212,22,'Familiar finish','s1')}${open(212,46,'Colder pours','o1')}`;

/* ---------- what each person asks, and the answer so far ---------- */
const WHO=[
 {x:120,q:'What was built, and what is still unproven?',card:cityCard,rows:[
  ['What was built','1,860 ft² of roadway pavement in Woodway, Washington, placed October 2, 2026.'],
  ['What we learned','Crews placed and finished it with familiar methods.'],
  ['Still open','The carbon figures are being reconciled, so no reduction is claimed yet. Durability still needs evidence.']]},
 {x:362,q:'How strong did it get, and who tested it?',card:engCard,note:1,rows:[
  ['Who tested it','MTC Inc., an outside laboratory, broke cylinders cast without fibers.'],
  ['What the results show',last?`Strength started slowly, then passed the 4,000 psi study target: a reported ${num(last.v)} psi${last.s?star:''} at ${last.d} days.`:'Strength started slowly, then passed the study target.'],
  ['Still open','No laboratory report is on file yet for the 59-day result.']]},
 {x:602,q:'Does it have to be mixed on site?',card:prodCard,rows:[
  ['Phase I','Mixed beside the pour from dry materials. Water went in on site, so the clock started there.'],
  ['Phase II, planned','Ready-mix trucks. Water goes in at the batch plant, so the drive uses up working time.'],
  ['Still open','Whether the air content stays stable through delivery. The target is 5.5%.']]},
 {x:846,q:'How long do I have to work it?',card:finCard,rows:[
  ['What the crew did','They started broom finishing about 2½ hours after placement began.'],
  ['What the team reported','A longer working time than typical Type IL concrete, with familiar finishing.'],
  ['Still open','How it finishes in colder weather. Phase II is planned at <span class="nw">40–50°F</span>.']]}];

/* ---------- scene ---------- */
const SF=374,SB=316,SD=30,XA=-420,XB=1420,along=(x,u)=>[x+SD*u,SF-(SF-SB)*u];
const joints=times(12,i=>{const x=-380+i*96;return`<path d="M${x} ${SF}L${x+SD} ${SB}" stroke="#7C8580" stroke-width="2"/><path d="M${x+2} ${SF}L${x+SD+2} ${SB}" stroke="#fff" stroke-opacity=".4"/>`});
const broom=times(150,()=>{const u=rnd(),x=rr(XA,690),p=along(x,u);return`<path d="M${f(p[0])} ${f(p[1])}l${f(3+u*2)} ${f(-7)}" stroke="${rnd()<.5?'#fff':'#7F8883'}" stroke-opacity=".3" stroke-width=".9"/>`});
const sheen=times(26,()=>{const u=rnd(),x=rr(700,1360),p=along(x,u),w=rr(26,64);return`<path d="M${f(p[0]-w/2)} ${f(p[1])}q${f(w/2)} -6 ${f(w)} 0" fill="none" stroke="${rnd()<.65?'#E6EAE3':'#77807B'}" stroke-width="1.4" stroke-linecap="round" opacity="${f(rr(.3,.6))}"/>`});
const pebbles=times(170,()=>{const y=rr(382,424),r=rr(.8,2);return`<ellipse cx="${f(rr(XA,XB))}" cy="${f(y)}" rx="${f(r*1.4)}" ry="${f(r*.8)}" fill="${['#6F6A5B','#D9D0B8','#8D8673','#EDE5CF'][Math.floor(rnd()*4)]}" opacity=".8"/>`});
const trees=[];for(let x=XA;x<XB;x+=rr(46,150))trees.push(`<g transform="translate(${f(x)} ${f(rr(308,314))})">${K.firArt(rr(70,138),['#5F8A6B','#35594A'])}</g>`);
const crib=x=>`<path d="M${x-5} 340h10v38h-10z" fill="#3B4643"/><path d="M${x-22} 379h44v19h-44z" fill="${G('wood')}"/>`;
const hopper=x=>`<path d="M${x} 214H${x+108}L${x+86} 264H${x+22}z" fill="${G('steel')}"/><path d="M${x+108} 214l9 -9L${x+94} 256l-8 8z" fill="#6C7976"/><path d="M${x} 214l9 -9h108l-9 9z" fill="#2B3532" stroke="#F4F7F5" stroke-width="2.4"/>`;
const tyre=x=>`<circle cx="${x}" cy="379" r="18" fill="#171D1B"/><circle cx="${x}" cy="379" r="9" fill="${G('steel')}"/>`;
const plant=`<g transform="translate(26 70) scale(.62)">${crib(824)}${crib(1082)}<path d="M800 344H1108V360H800z" fill="#26302D"/>${tyre(916)+tyre(954)+tyre(992)}<path d="M1040 262V222M1096 262V222M1034 226h68" stroke="#5F6B67" stroke-width="3.4"/>${hopper(812)}${hopper(924)}
<path d="M800 262H1104V346H800z" fill="${G('white')}"/><path d="M800 262l9 -8h304l-9 8z" fill="#FDFDF9"/><path d="M1104 262l9 -8v84l-9 8z" fill="#98A19A"/><path d="M800 322H1104V346H800z" fill="#A9AFA6" opacity=".5"/><path d="M800 282H1040V288H800z" fill="#2F665C"/><path d="M892 262v84M968 262v84M1040 262v84" stroke="#B3B8AE" stroke-width="1.6"/><path d="M1050 270h42v44h-42z" fill="#1B2D28"/><circle cx="1085" cy="293" r="4.6" fill="#BDEB73"/>
<path d="M1092 336L1176 272" stroke="#59645F" stroke-width="30" stroke-linecap="round"/><path d="M1092 333L1176 269" stroke="#AEB9B6" stroke-width="22" stroke-linecap="round"/><path d="M1162 254h32v20h-32z" fill="#3B4643"/><path d="M1168 274h24l-4 26h-16z" fill="#1C2321"/></g>`;
const bench=`<path d="M398 400L486 392L500 400L410 406z" fill="url(#hs-cast)"/><path d="M400 360h5v38h-5zM462 360h5v38h-5z" fill="${G('wood')}"/><path d="M392 354H476V361H392z" fill="${G('wood')}"/><path d="M392 354H476" stroke="#F0CD9A" stroke-width="1.6"/>${[408,430,452].map(x=>`<g transform="translate(${x} 354)">${K.cylinder()}</g>`).join('')}`;
svg.innerHTML=`<defs><linearGradient id="ws-road" gradientUnits="userSpaceOnUse" x1="${XA}" y1="0" x2="${XB}" y2="0"><stop offset="0" stop-color="#C9CEC6"/><stop offset=".56" stop-color="#BDC4BD"/><stop offset=".68" stop-color="#9AA39E"/><stop offset="1" stop-color="#848D88"/></linearGradient>
<linearGradient id="ws-sky" x1="0" y1="0" x2=".1" y2="1"><stop offset="0" stop-color="#6F9DA8"/><stop offset=".5" stop-color="#A9C7C5"/><stop offset=".82" stop-color="#F3E4C3"/><stop offset="1" stop-color="#F6DDB0"/></linearGradient></defs>
<rect x="-800" y="-420" width="2700" height="760" fill="url(#ws-sky)"/><g id="ws-l0"><circle cx="-40" cy="150" r="230" fill="url(#hs-sun)"/><g id="ws-cl">${times(4,i=>K.cloud(-300+i*520,70+i%2*50,1.2)+K.cloud(-60+i*520,150,.8))}</g>${[-700,0,700,1400].map(x=>`<g transform="translate(${x} 0)">${K.peaks}</g>`).join('')}</g>
<g id="ws-l1">${times(5,i=>`<g transform="translate(${(i-2)*K.hillP} 0)">${K.hills}</g>`)}</g>
<g id="ws-l2">${times(3,i=>`<g transform="translate(${(i-1)*K.midP} 0)">${K.midBase}${K.mids.map(m=>m[1]).join('')}</g>`)}</g><rect x="-800" y="244" width="2700" height="74" fill="url(#hs-mist)"/>${trees.join('')}
<path d="M-800 304H1900V470H-800z" fill="url(#hs-gnd)"/>${plant}
<path d="M${XA} ${SF}H${XB}L${XB+SD} ${SB}H${XA+SD}z" fill="url(#ws-road)"/><path d="M${XA+SD} ${SB}H${XB}" stroke="${PAL.wood[2]}" stroke-width="3"/>${broom}${joints}${sheen}<path id="ws-track" fill="#EEF3EE" opacity=".3"/>
<path d="M${XA} ${SF}H700V${SF+9}H${XA}z" fill="#8B938D"/><path d="M700 ${SF}H${XB}V${SF+12}H700z" fill="url(#hs-form)"/><path d="M700 ${SF}H${XB}" stroke="#F0CD9A" stroke-width="2"/>${pebbles}
${bench}<g transform="translate(216 118) scale(.7)">${K.sack(648,400)}</g>
<path id="ws-blade" fill="${G('steel')}"/><path id="ws-hub" fill="#3B4643"/>
${figure('p0',1,{skin:'s2',hat:1,sleeve:'coat',pants:'navy',hair:'#17110E'})}${figure('p1',1,{skin:'s5',hat:1,sleeve:'teal',pants:'khaki',glasses:1,hair:'#7A4A2A',cut:'long'})}${figure('p2',-1,{skin:'s4',hat:1,top:'rust',sleeve:'navy',pants:'denim',beard:1,hair:'#15100E'})}${figure('p3',1,{skin:'s3',hat:1,boots:'rubber',glove:'glove',belt:1,hair:'#2A1C14'})}
${times(22,i=>K.tuft(rr(XA,XB),rr(424,430),rr(.8,1.3),['#2C4A35','#3A5D3F'][i%2]))}`;
const $=id=>svg.querySelector('#'+id),el={};['l0','l1','l2','cl','track','blade','hub'].forEach(k=>el[k]=$('ws-'+k));
for(const id of['p0','p1','p2','p3'])FIG[id].el={root:$('hs-'+id),t:$('hs-'+id+'t'),hd:$('hs-'+id+'hd'),ab:$('hs-'+id+'ab'),af:$('hs-'+id+'af'),lb:$('hs-'+id+'lb'),lf:$('hs-'+id+'lf'),hbe:$('hs-'+id+'hb'),hfe:$('hs-'+id+'hf'),fbe:$('hs-'+id+'fb'),ffe:$('hs-'+id+'ff'),sh:$('hs-'+id+'sh'),tool:$('hs-'+id+'tool')};
FIG.p0.el.tool.innerHTML='<path d="M-14 -17L12 -14L9 17L-17 14z" fill="#8A6236"/><path d="M-11.6 -13L9.6 -10.6L7.2 13.6L-14 11.2z" fill="#FFFEF6"/><path d="M-8 -7l13 1.5M-8.6 -1l13 1.5M-9.2 5l9 1" stroke="#7C8580" stroke-width="1.6"/>';
FIG.p1.el.tool.innerHTML='<path d="M-11 -15L11 -12L8 14L-14 11z" fill="#1C2321"/><path d="M-8.6 -11.6L8.4 -9.4L6 10.6L-11 8.4z" fill="#CFE2DF"/><path d="M-7 4l5 -5l4 1l4 -7" fill="none" stroke="#4E8F2E" stroke-width="2"/>';
FIG.p3.el.tool.innerHTML='<path fill="none" stroke="#6C7976" stroke-width="5" stroke-linecap="round"/><path fill="none" stroke="#EAF0EE" stroke-width="2" stroke-linecap="round"/>';

/* questions over each head, and the answer card */
view.insertAdjacentHTML('beforeend',WHO.map((w,i)=>`<button class="ws-q" type="button" tabindex="-1" aria-hidden="true" data-i="${i}">${w.q}</button>`).join('')+'<div class="ws-card" aria-hidden="true" hidden><svg viewBox="0 0 330 150"></svg></div>');
const qs=[...view.querySelectorAll('.ws-q')],card=view.querySelector('.ws-card'),art=card.querySelector('svg');

/* ---------- camera and movement ---------- */
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width:1001px)');
const cam={x:480,h:420},up=WHO.map(()=>({v:0}));/* up: how far each person has raised a hand towards the card */
let W=0,H=0,sel=-1,A=null,tl=null,clock=0,prev=0,raf=0,seen=false,held=false,intro=false,stop=0,tour=0,qa=[];
const goal=()=>{const a=W/H||2;
 if(sel<0)return wide.matches?{x:480,h:960/a}:{x:WHO[stop].x+(stop===3?14:0),h:330};
 const h=200*H/(H-card.offsetTop-card.offsetHeight-14);return{x:WHO[sel].x+(wide.matches?h*a*.23:(sel===3?14:0)),h}};
function draw(){
 if(!W)return;const a=W/H,w=cam.h*a,x0=cam.x-w/2,y0=426-cam.h,t=reduce.matches?0:clock,wave=(p,o=0)=>Math.sin(TAU*t/p+o),off=cam.x-480;
 svg.setAttribute('viewBox',`${f(x0)} ${f(y0)} ${f(w)} ${f(cam.h)}`);
 place(el.l0,off*.85,0);place(el.l1,off*.6,0);place(el.l2,off*.35,0);place(el.cl,(t*2)%520-260,0);
 qs.forEach((q,i)=>{const tall=!wide.matches;q.style.left=tall?'50%':f((WHO[i].x-x0)/w*W)+'px';q.style.bottom=f((426-216)/cam.h*H)+'px'});
 const n=wave(3.4),m=wave(4.3,1);
 {const v=up[0].v,b=[128,318];pose('p0',{hip:[112,317],lean:2+.5*n,head:mix(9,-9,v)+1.2*m,hf:[mix(132,146,v),mix(322,262,v)+n],hb:[b[0],b[1]+.6*n],ff:[122,GY],fb:[100,GY-2]});place(FIG.p0.el.tool,b[0]+8,b[1]-6+.6*n,-4)}
 {const v=up[1].v,b=[374,312];pose('p1',{hip:[354,317],lean:4+.6*m,head:mix(8,-9,v)+n,hf:[mix(402,388,v),mix(326,258,v)+.6*m],hb:[b[0],b[1]+.6*m],ff:[366,GY],fb:[342,GY-2]});place(FIG.p1.el.tool,b[0]+4,b[1]-4+.6*m,-6)}
 {const v=up[2].v;pose('p2',{hip:[612,317],lean:1+.6*n,head:mix(2,-8,v)+1.6*m,hf:[mix(590,572,v),mix(328,262,v)+n],hb:[mix(604,598,v),mix(326,316,v)],ff:[602,GY],fb:[624,GY-2]})}
 {/* bull float: out and back, with the body following */
  const b=wave(4.8),bx=918+26*b,u=.44,p1=along(bx,u-.32),p2=along(bx,u+.32),c=along(bx+5,u);
  el.blade.setAttribute('d',`M${f(p1[0]-7)} ${f(p1[1])}L${f(p2[0]-5)} ${f(p2[1])}L${f(p2[0]+6)} ${f(p2[1]-2)}L${f(p1[0]+8)} ${f(p1[1]-3)}z`);el.hub.setAttribute('d',`M${f(c[0]-7)} ${f(c[1]-1)}l12 -2l-2 -8l-8 1z`);
  el.track.setAttribute('d',`M${f(p1[0]-80)} ${f(p1[1])}L${f(p2[0]-80)} ${f(p2[1])}L${f(p2[0]-4)} ${f(p2[1])}L${f(p1[0]-4)} ${f(p1[1])}z`);
  const h=[838+9*b,300-1.5*b],P=[c[0]-2,c[1]-6],dx=h[0]-P[0],dy=h[1]-P[1],l=Math.hypot(dx,dy),at=q=>[P[0]+dx/l*q,P[1]+dy/l*q],e=at(l+44);
  for(const q of FIG.p3.el.tool.children)q.setAttribute('d',`M${f(P[0])} ${f(P[1])}L${f(e[0])} ${f(e[1])}`);
  pose('p3',{hip:[810+6*b,319+b*b],lean:9+6*b,head:mix(4,-6,up[3].v),hf:at(l-8),hb:at(l+20),ff:[832,GY],fb:[790,GY-2]})}
 /* light on top (scene-fx/fx.js), if it has loaded */
 window.__obFx?.start?.({now:t,left:x0,top:y0,hv:cam.h,sun:[off*.85-40-x0,150,1],still:reduce.matches})}
const tween=(o,to,ms,ease)=>{if(A&&!reduce.matches)A.animate(o,{...to,duration:ms,ease});else Object.assign(o,to)};
const move=ms=>tween(cam,goal(),ms||1300,'inOut(3)');

/* ---------- four questions, before anyone is chosen ---------- */
function ask(){qa.forEach(a=>a.revert());qa=[];
 qs.forEach((q,i)=>{q.hidden=sel>=0||(!wide.matches&&i!==stop)});
 if(sel>=0||!A||reduce.matches||(wide.matches&&intro))return;
 const list=wide.matches?qs:[qs[stop]];intro=wide.matches;
 list.forEach((q,i)=>{const d=wide.matches?350+i*650:1500,k=wide.matches?i:stop;
  qa.push(A.animate(q,{opacity:[0,1],translateX:['-50%','-50%'],translateY:[18,0],scale:[.86,1],duration:650,delay:d,ease:'outBack(1.6)'}));
  qa.push(A.animate(up[k],{v:[0,.55,.55,0],duration:2600,delay:d-150,ease:'inOut(2)'}))});
 if(!live())qa.forEach(a=>a.pause())}

/* ---------- one person's answer ---------- */
const BEAT=[0,4000,8000],END=11000;
function story(){const q=s=>[...art.querySelectorAll(s)],D=s=>A.svg.createDrawable(q(s));
 const rows=[...panel.querySelectorAll('.ws-row')],words=[...panel.querySelectorAll('.ws-h i')];
 const t=A.createTimeline({autoplay:false,defaults:{ease:'out(3)',duration:600}});
 const pop=(s,at,step=0)=>q(s).forEach((e,i)=>{e.style.transformBox='fill-box';e.style.transformOrigin='center';t.add(e,{opacity:[0,1],scale:[.6,1],ease:'outBack(1.7)'},at+i*step)});
 const fade=(s,at)=>t.add(q(s),{opacity:[0,1]},at);
 t.add(words,{opacity:[0,1],translateY:['.5em','0em'],duration:480,delay:A.stagger(45)},150);
 t.add(card,{opacity:[0,1],translateY:[24,0],duration:700},350);
 t.add(up[sel],{v:[0,1],duration:900,ease:'inOut(3)'},450);
 rows.forEach((r,i)=>{t.add(r,{opacity:[0,1],translateX:[18,0]},500+i*140);
  t.add(r.querySelector('.ws-bar i'),{scaleY:[0,1],duration:(BEAT[i+1]||END)-BEAT[i]-300,ease:'linear'},BEAT[i]+300);
  t.call(()=>mark(i),BEAT[i]+(i?0:1))});
 const [,b,c]=BEAT;
 [()=>{t.add(D('.dl'),{draw:['0 0','0 1'],duration:1500,ease:'inOut(3)'},900);fade('text.b',1500);
   q('.strip').forEach(e=>{e.style.transformOrigin='14px 0';t.add(e,{scaleX:[0,1],duration:1700,ease:'inOut(3)'},900)});
   pop('.s1',b+200);pop('.s2',b+1100);pop('.o1',c+200);pop('.o2',c+1000)},
  ()=>{fade('.tg',1000);t.add(D('.ln'),{draw:['0 0','0 1'],duration:2600,ease:'inOut(2)'},b+200);
   q('.pt').forEach((e,i)=>{e.style.transformBox='fill-box';e.style.transformOrigin='center';t.add(e,{opacity:[0,1],scale:[.4,1],ease:'outBack(2)'},b+[200,700,1400,2700][i])});pop('.o1',c+200)},
  ()=>{t.add(q('.v1'),{translateX:[20,166],translateY:[47,47],duration:1700,ease:'inOut(2)'},700);pop('.d1',2300);fade('.w1',2400);t.add(D('.b1'),{draw:['0 0','0 1'],duration:1400,ease:'linear'},2500);
   t.add(q('.l2'),{opacity:[.18,1]},b);pop('.d2',b+300);fade('.w2',b+400);t.add(q('.v2'),{translateX:[62,162],translateY:[114,114],duration:2000,ease:'inOut(2)'},b+700);t.add(D('.b2'),{draw:['0 0','0 1'],duration:3100,ease:'linear'},b+600);
   fade('.o1',c+200);t.add(q('.bb'),{translateY:[4,0],opacity:[0,1],delay:A.stagger(160)},c+400)},
  ()=>{t.add(q('.ph'),{opacity:[0,1],duration:300},500);t.add(q('.ph'),{opacity:0,duration:500},b);t.add(q('.ph'),{translateX:[-hx(2.5)+hx(0),0],duration:3000,ease:'linear'},800);
   q('.rw').forEach((e,i)=>{const at=800+ROW[i][1]/2.5*3000;e.classList.contains('bar')?t.add(A.svg.createDrawable(e),{draw:['0 0','0 1'],duration:(ROW[i][2]-ROW[i][1])/2.5*3000,ease:'linear'},at):(e.style.transformBox='fill-box',e.style.transformOrigin='center',t.add(e,{opacity:[0,1],scale:[.2,1],duration:450,ease:'outBack(2.4)'},at))});
   fade('.bl',3800);pop('.s1',b+300);pop('.o1',c+300)}][sel]();
 t.add(up[sel],{v:0,duration:900,ease:'inOut(3)'},END-600);t.call(()=>mark(-1),END);t.init();return t}
const mark=n=>panel.querySelectorAll('.ws-row').forEach((r,i)=>r.classList.toggle('off',n>=0&&i!==n));

function choose(i,opts={}){
 if(tl){tl.pause();tl=null}up.forEach((u,k)=>{if(k!==i)tween(u,{v:0},400,'out(2)')});
 sel=i;const w=WHO[i];root.classList.toggle('ws-sel',i>=0);
 tabs.forEach((b,k)=>b.setAttribute('aria-expanded',k===i));back.hidden=i<0;card.hidden=i<0;panel.hidden=i<0;clearTimeout(tour);
 if(i>=0){art.innerHTML=w.card;art.dataset.who=i;card.removeAttribute('style');
  panel.innerHTML=`<p class="ws-h"><span class="sr">${w.q}</span><span aria-hidden="true">${w.q.split(' ').map(s=>`<i>${s}</i>`).join(' ')}</span></p><dl>${w.rows.map(([a,b],k)=>`<div class="ws-row${k===2?' open':''}"><dt><span class="ws-bar" aria-hidden="true"><i></i></span>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${w.note?'<p class="ws-note">* Under review. The records say what is being checked.</p>':''}`;
  if(A&&!reduce.matches)tl=story()}
 size();move(opts.ms);ask();run()}
function size(){W=view.clientWidth;H=view.clientHeight}

/* phones show one person at a time and walk along the slab until someone is chosen */
function walk(){clearTimeout(tour);if(sel>=0||wide.matches||!live()||!A)return;
 tour=setTimeout(()=>{stop=(stop+1)%4;move(1700);ask();walk()},4600)}

/* ---------- play, pause, reduced motion ---------- */
const live=()=>seen&&!held&&!document.hidden&&!reduce.matches;
function loop(n){clock+=Math.min(.1,(n-prev)/1000);prev=n;draw();raf=requestAnimationFrame(loop)}
function run(){cancelAnimationFrame(raf);raf=0;const on=live();
 if(tl)on?(tl.completed||tl.play()):tl.pause();qa.forEach(a=>on?(a.completed||a.play()):a.pause());
 if(on){prev=performance.now();raf=requestAnimationFrame(loop)}else draw();walk();
 btn.hidden=reduce.matches;btn.setAttribute('aria-label',held?'Play animation':'Pause animation');btn.querySelector('path').setAttribute('d',held?'M3 1.5v11l9.5-5.5z':'M2 1h3.5v12H2zM8.5 1H12v12H8.5z')}
btn.addEventListener('click',()=>{held=!held;run()});
tabs.forEach((b,i)=>b.addEventListener('click',()=>{held=false;choose(sel===i?-1:i)}));
qs.forEach((q,i)=>q.addEventListener('click',()=>{held=false;choose(i);tabs[i].focus({preventScroll:true})}));
back.addEventListener('click',()=>{const i=sel;choose(-1);tabs[i].focus({preventScroll:true})});
document.addEventListener('visibilitychange',run);
reduce.addEventListener('change',()=>choose(sel));wide.addEventListener('change',()=>{stop=0;choose(sel)});
new ResizeObserver(()=>{size();if(!A||!raf)Object.assign(cam,goal());else move(200);draw()}).observe(view);

root.hidden=false;size();Object.assign(cam,goal());ask();draw();
const load=()=>A||reduce.matches?Promise.resolve():import(new URL('vendor/anime.esm.min.js',src)).then(m=>{A=m;A.engine&&(A.engine.pauseOnDocumentHidden=true);ask();if(sel>=0)choose(sel);else run()}).catch(()=>{});
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'700px 0px'}).observe(root);
reduce.addEventListener('change',load);
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{threshold:.3}).observe(view);
window.__obStart={choose,seek(ms){if(tl){held=true;run();tl.seek(ms);Object.assign(cam,goal());draw()}},get tl(){return tl}};
})();
