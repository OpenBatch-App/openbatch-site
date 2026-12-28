/* Research page, "Laboratory cause and effect. Field system behavior.": the same slab and the same two people drawn twice, in a
   laboratory and on a jobsite. The visitor drags the divider between them. In the lab one thing changes at a time and the gauge holds
   still; outside, the wind, light, traffic and temperature all move together. Illustration only: no reading or result is shown. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,clamp,ease,times,random,show,at,words,own,defs,find,people,land,turf,fir,truck,slabBase,forms,floatArt,reduce,clock,anime,tween}from'./kit.js';
const P='yb',W=1320,X0=500,X1=830,SF=392,SB=342,SD=38,{rnd,rr}=random(37);
const slab=n=>`${slabBase(X0,X1,SF,SB,SD,17)}<path d="M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z" fill="#A9B1AC"/><path id="hs-sh${n}" fill="#DDE3DC" opacity=".6"/>${forms(X0,X1,SF,SB,SD)}`;
const gauge=(x,y,id)=>`<g transform="translate(${x} ${y})"><path d="M-9 -66Q-9 -75 0 -75T9 -66V-10A15 15 0 1 1 -9 -10z" fill="#FDFCF6" stroke="${INK}" stroke-width="2.6"/><path d="M13 -60h7M13 -48h4M13 -36h7M13 -24h4" stroke="${INK}" stroke-width="2"/><circle r="9.6" fill="#C2543B"/><path id="hs-${id}" stroke="#C2543B" stroke-width="7" stroke-linecap="round"/></g>`;
const lab=`<path d="M-80 -80H1400V372H-80z" fill="url(#hs-wall)"/><path d="M-80 366H1400V460H-80z" fill="url(#hs-floor)"/><path d="M-80 365H1400" stroke="#8FA097" stroke-width="3"/><path d="M-80 60H1400" stroke="#C4CEC6" stroke-width="3"/>${times(5,i=>`<path d="M${60+i*280} 64h150v9h-150z" fill="#fff"/><path d="M${60+i*280} 73h150l40 60h-230z" fill="#fff" opacity=".22"/>`)}
${gauge(472,216,'tl')}
<path d="M40 404L300 396L322 405H50z" fill="url(#hs-cast)"/><path d="M52 338h9v64h-9zM282 338h9v64h-9z" fill="${G('steel')}"/><path d="M40 328H304V340H40z" fill="${G('paint')}"/><path d="M40 328H304" stroke="#A9D2C8" stroke-width="2"/>
${times(4,i=>`<g transform="translate(${70+i*34} 328)">${K.cylinder()}</g>`)}<g transform="translate(244 328)"><path d="M-26 0h52v-6h-52z" fill="#59645F"/><path d="M-20 -6h40l5 -34h-50z" fill="${G('steel')}"/><path d="M-25 -40h50" stroke="#fff" stroke-width="2"/><path id="hs-stir" d="M0 -78V-22" stroke="#3B4643" stroke-width="4"/><path d="M-13 -92h26v18h-26z" fill="${G('paint')}"/><path d="M16 -6V-84H10" stroke="#3B4643" stroke-width="4" fill="none"/></g>
<path d="M70 180h196v8H70z" fill="${G('wood')}"/>${times(3,i=>`<path d="M${92+i*56} 180v-30l5 -8h16l5 8v30z" fill="#DCEBEA" stroke="#7FA5A5" stroke-width="1.4"/><path d="M${92+i*56} 180v-17h26v17z" fill="${i===1?LIME:'#D9C7A0'}"/>`)}${words(168,206,13,'One change at a time',INK,1)}
<path d="M1010 404L1262 396L1284 405H1020z" fill="url(#hs-cast)"/><path d="M1020 176H1262V398H1020z" fill="${G('steel')}"/><path d="M1034 192H1248V384H1034z" fill="#22322E"/>${[252,316,380].map(y=>`<path d="M1034 ${y}H1248" stroke="#8E9C97" stroke-width="4"/>${times(6,i=>`<g transform="translate(${1056+i*34} ${y-2})">${K.cylinder()}</g>`)}`).join('')}<path d="M1034 192H1248V384H1034z" fill="#CFE6E4" opacity=".2"/><path d="M1052 196L1150 380M1090 196L1180 370" stroke="#fff" stroke-width="7" opacity=".16"/>${words(1141,168,13,'Same room, same day',INK,1)}`;
const field=`${land(W,61,[[30,130],[330,104],[366,82],[906,126],[944,92],[1270,120]],-120)}<path d="M-60 350Q500 338 1400 350V372Q500 360 -60 372z" fill="#8D8673" opacity=".5"/><path id="hs-shade" fill="#0E2F28" opacity=".13"/>
<g id="hs-tk">${truck(0)}</g><path d="M472 344V210" stroke="#6C4A33" stroke-width="7"/>${gauge(472,216,'tr')}
<path d="M1010 398V150" stroke="#59645F" stroke-width="5"/><path id="hs-sock" fill="#E08B4C"/><path id="hs-sock2" stroke="#fff" stroke-width="7" fill="none" opacity=".85"/>${figure('bc',-1,{hat:1,glove:'glove',belt:1,skin:'s5',beard:1,pants:'denim',hair:'#7A4A2A'})}<g transform="translate(1194 402)">${K.sack(-36,0)}</g>`;
const A={d:1,cut:'long',hair:'#2A1C14',skin:'s3'},B={d:-1,skin:'s4',hair:'#15100E'};
const crew=(n,a,b)=>`${figure(n+'a',1,{...A,...a})}${figure(n+'b',-1,{...B,...b})}<g id="hs-fl${n}"></g>`;
const art=`<g clip-path="url(#yb-cl)">${lab}${slab('l')}${crew('l',{top:'coat',coat:1,sleeve:'coat',pants:'navy',glasses:1},{top:'coat',coat:1,sleeve:'coat',pants:'pants',glove:'nitrile'})}</g>
<g clip-path="url(#yb-cr)">${field}${slab('r')}${crew('r',{hat:1,top:'teal',sleeve:'teal',pants:'khaki'},{hat:1,glove:'glove',belt:1,boots:'rubber',pants:'denim'})}<g id="hs-wind" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"></g>${times(7,i=>`<path id="hs-leaf${i}" d="M-6 0Q0 -6 7 -1Q1 5 -6 0z" fill="${['#C99F58','#7FA947','#B56C3B'][i%3]}"/>`)}<g id="hs-grass">${turf(-40,W+40,421,1.15,5)}</g></g>
<g id="hs-div"><path d="M0 -200V460" stroke="#fff" stroke-width="5"/><g id="hs-sg"><g id="hs-sgl"><rect x="-140" y="-19" width="124" height="38" rx="7" fill="${INK}"/>${words(-78,6,17,'Laboratory','#fff',1)}</g><g id="hs-sgr"><rect x="16" y="-19" width="94" height="38" rx="7" fill="${LIME}"/>${words(63,6,17,'Jobsite',INK,1)}</g></g><g transform="translate(0 236)"><circle r="22" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-6 -7L-13 0L-6 7M6 -7L13 0L6 7" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),bar=root.querySelector('input[type=range]');
 svg.innerHTML=`<defs>${defs(P)}<clipPath id="yb-cl"><rect id="yb-rl" x="-100" y="-300" height="900"/></clipPath><clipPath id="yb-cr"><rect id="yb-rr" y="-300" width="1600" height="900"/></clipPath></defs>`+own(P,art);
 const el=find(svg,P);people(el,['la','lb','ra','rb','bc']);
 for(const n of'lr')FIG[n+'a'].el.tool.innerHTML='<path d="M-6 -22h25v31h-25z" fill="#437778"/><path d="M-4 -19h21v26h-21z" fill="#fff"/><path d="M-1 -13h15M-1 -8h15M-1 -3h10" stroke="#8FA097" stroke-width="1.6"/>';
 const S={T:0,p:.5};let shape=3.3,vx=0,vw=W;
 const gust=T=>.55+.3*Math.sin(TAU*T/4.3)+.15*Math.sin(TAU*T/1.7+1);
 function draw(){const T=S.T,w=(s,o=0)=>Math.sin(TAU*T/s+o),g=gust(T),wide=shape>2.4,vh=wide?W/shape:384;vw=wide?W:vh*shape;vx=clamp(680-vw/2,0,W-vw);if(wide)vx=0;svg.setAttribute('viewBox',`${f(vx)} ${f(438-vh)} ${f(vw)} ${f(vh)}`);
  const x=vx+vw*S.p;el.rl.setAttribute('width',f(Math.max(0,x+100)));el.rr.setAttribute('x',f(x));at(el.div,x,0);at(el.sg,0,438-vh+(wide?34:98));show(el.sgl,x-vx>(wide?250:150));show(el.sgr,vx+vw-x>(wide?190:120));
  /* both pairs make the same movements; outside, the gusts get into everything */
  const m=.5-.5*Math.cos(TAU*T/5.6),r=mix(0,1,m);
  for(const n of'lr'){const o=n==='r'?1:0,bl=[mix(X1-52,X0+74,r),mix(369,364,r)],hf=[mix(874,842,r),mix(312,306,r)+o*1.2*w(.7)],hb=[hf[0]+20,hf[1]-8];el['fl'+n].innerHTML=own(P,floatArt([hb[0]+12,hb[1]-5],bl));el['sh'+n].setAttribute('d',`M${f(bl[0])} ${SF}H${X1}L${X1+SD} ${SB}H${f(bl[0]+SD)}z`);
   pose(n+'b',{hip:[mix(906,886,r),312],lean:mix(-4,-13,r)-o*g,head:2,hf,hb,ff:[886,GY+4],fb:[914,GY+2]});
   const bd=[422,304];place(FIG[n+'a'].el.tool,bd[0],bd[1]+4,o*4*(g-.5));pose(n+'a',{hip:[392,311],lean:o*3*g,head:3+3*w(3.1),hf:[bd[0]+7+2.4*w(.42),bd[1]-2+w(.9)],hb:[bd[0]-2,bd[1]+7],ff:[404,GY],fb:[381,GY-2]})}
  el.stir.setAttribute('d',`M${f(3*w(.5))} -78V-22`);el.tl.setAttribute('d','M0 -4V-40');el.tr.setAttribute('d',`M0 -4V${f(-38-15*w(7)-3*w(1.9))}`);
  at(el.tk,mix(176,206,.5+.5*w(17)),376,1.12);el.spin0.setAttribute('transform',`translate(${f(T*13%24)} 0)`);
  const sy=mix(56,6,g),sx=mix(30,86,g),q=5*w(.6)*g;el.sock.setAttribute('d',`M1010 152Q${f(1010+sx*.5)} ${f(150+sy*.3+q)} ${f(1010+sx)} ${f(158+sy-q)}L${f(1010+sx-3)} ${f(170+sy-q)}Q${f(1010+sx*.5)} ${f(176+sy*.5+q)} 1010 180z`);el.sock2.setAttribute('d',`M${f(1010+sx*.42)} ${f(153+sy*.27+q)}L${f(1010+sx*.4)} ${f(176+sy*.42+q)}`);
  const ho=[1088,mix(330,276,.5+.5*w(3.7))];pose('bc',{hip:[1110,312],lean:-3-2*g,head:-4+2*w(2.4),hf:ho,hb:[1104,336],ff:[1097,GY],fb:[1121,GY-2]});
  el.wind.innerHTML=times(6,i=>{const k=(T*(.16+.02*i)+i*.37)%1,X=-120+k*1560,Y=[150,196,118,240,286,172][i];return`<path d="M${f(X)} ${Y}q34 -9 66 0t62 -2" opacity="${(.7*Math.sin(Math.PI*k)*g).toFixed(2)}"/>`});
  for(let i=0;i<7;i++){const k=(T*(.12+.015*i)+i*.29)%1;at(el['leaf'+i],-60+k*1460,[300,250,340,210,320,270,230][i]+16*w(1.9,i),1.1,T*190+i*50)}
  const cs=(T*46)%2200-500;el.shade.setAttribute('d',`M${f(cs)} 338Q${f(cs+220)} 318 ${f(cs+470)} 340L${f(cs+520)} 440H${f(cs-60)}z`);el.grass.setAttribute('transform',`translate(${f(4*g)} 0) skewX(${f(-3*(g-.5))})`);
  bar.style.setProperty('--at',`${f(S.p*100)}%`)}
 const c=clock(view,d=>{S.T+=d},draw);let run=null,touched=false;
 const say=()=>{const l=Math.round(S.p*100);bar.setAttribute('aria-valuetext',l<3?'All jobsite':l>97?'All laboratory':`${l}% laboratory, ${100-l}% jobsite`)};
 const set=v=>{touched=true;run?.pause?.();S.p=clamp(v,.0,1);bar.value=f(S.p*100);say();draw();c.wake()};
 bar.disabled=false;bar.addEventListener('input',()=>set(bar.value/100));say();
 let from=null;const to=e=>set((e.clientX-view.getBoundingClientRect().left)/view.clientWidth);
 svg.addEventListener('pointerdown',e=>{from=e.clientX;svg.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')to(e)});svg.addEventListener('pointermove',e=>{if(from!=null&&Math.abs(e.clientX-from)>3)to(e)});for(const n of['pointerup','pointercancel'])svg.addEventListener(n,()=>{from=null});
 new ResizeObserver(()=>{const a=view.clientWidth,b=view.clientHeight;if(a&&b){shape=a/b;draw()}}).observe(view);
 /* the divider slides once each way by itself, to show that it moves */
 if(!reduce.matches)new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();anime.then(()=>{const step=(L)=>{if(touched||!L.length)return;run=tween(S,{p:L[0]},{duration:1700,onUpdate(){bar.value=f(S.p*100);say();draw()},onComplete:()=>step(L.slice(1))})};step([.8,.24,.5])})},{threshold:.55}).observe(view);
 root.classList.add('js');window.__obBoth={S,set:v=>set(v/100),clock:c}}
