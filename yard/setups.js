/* Technology page, "Four ways on-site production could be set up": one jobsite that rearranges itself. The road and the slab stay where
   they are; the plant changes. Every machine has a place it comes from and a number from 0 (gone) to 1 (in place).
   These are proposals to compare, not services on offer, and the drawing shows no sizes, outputs or results. */
import{K,PAL,G,FIG,figure,pose,place,TAU,GY,INK,LIME,f,mix,clamp,ease,times,random,show,at,words,own,defs,find,people,stand,land,turf,fir,truck,silo,slabBase,forms,floatArt,reduce,clock,tween,roll,TIP,RIDE}from'./kit.js';
const P='yp',W=1320,H=430,X0=930,X1=1214,SF=392,SB=342,SD=38,{rr,rnd}=random(63);

/* ---------- machines, each drawn round its own middle on the ground ---------- */
const box=(w,h,c,art='')=>`<path d="M${-w/2+6} 0L${w/2+34} -5L${w/2+44} 3H${-w/2+6}z" fill="url(#hs-cast)"/><path d="M${-w/2} ${-h}H${w/2}V0H${-w/2}z" fill="${c}"/><path d="M${-w/2} ${-h}l8 -7H${w/2+8}l-8 7z" fill="#fff" opacity=".75"/><path d="M${w/2} ${-h}l8 -7V-7l-8 7z" fill="#22322E" opacity=".45"/>${art}`;
const cabin=box(74,62,G('paint'),`<path d="M-28 -50h34v24h-34z" fill="url(#hs-glass)"/><path d="M-11 -50v24" stroke="#12332D" stroke-width="2"/><path d="M14 -50h17v50H14z" fill="#173E37"/><circle cx="27" cy="-24" r="2" fill="${LIME}"/>`);
/* a plant that fits a few containers: mixer unit on a frame, two bins and a folding conveyor */
const unit=box(138,58,G('white'),`<path d="M-69 -16H69V0H-69z" fill="#26302D"/><path d="M-69 -48H69v6H-69z" fill="#2F665C"/><path d="M-23 -58V-16M23 -58V-16" stroke="#B3B8AE" stroke-width="1.6"/>${K.logo(-55,-41,.2,'#2F665C')}<path d="M34 -40h24v18H34z" fill="#1B2D28"/><path d="M38 -31l5 -4l4 2l6 -5" stroke="${LIME}" stroke-width="1.8" fill="none"/>`);
const drumBox=`<path d="M-44 0L-52 -46H52L44 0z" fill="${G('paint')}"/><path d="M-52 -46H52" stroke="#A9D2C8" stroke-width="2.4"/><path d="M-30 -40V-6M0 -40V-6M30 -40V-6" stroke="#12332D" stroke-width="1.8" opacity=".6"/>`;
const bin=(c,c2)=>`<path d="M-40 0V-30M40 0V-30" stroke="#4E5C57" stroke-width="5"/><path d="M-32 -80Q0 -102 32 -80z" fill="${c}"/><path d="M-26 -82Q-8 -94 2 -91" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-44 -80H44L30 -30H-30z" fill="${G('steel')}"/><path d="M-44 -80H44" stroke="#fff" stroke-width="2.4"/><path d="M-16 -78L-11 -32M16 -78L11 -32" stroke="#6C7976" stroke-width="1.5"/>`;
/* conveyor from (0,0) up to (w,-h) */
const belt=(w,h,id)=>{const a=Math.atan2(h,w),l=Math.hypot(w,h);return`<g transform="rotate(${f(-a*180/Math.PI)})"><path d="M0 0H${f(l)}" stroke="#3B4643" stroke-width="13" stroke-linecap="round"/><path d="M0 -4.4H${f(l)}" stroke="#A08F6D" stroke-width="5" stroke-linecap="round"/><path id="hs-${id}" d="M4 -5.4H${f(l-4)}" stroke="#D9CBA6" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M0 2H${f(l)}" stroke="#7F8B86" stroke-width="2"/></g>`};
const heap=(w,h,c,c2)=>`<path d="M${-w/2+10} 0L${w/2+30} -4L${w/2+36} 4H${-w/2+6}z" fill="url(#hs-cast)"/><path d="M${-w/2} 2Q${-w*.2} ${-h*.7} -4 ${-h}Q${w*.2} ${-h*.75} ${w/2} 2z" fill="${c}"/><path d="M${-w/2+6} 0Q${-w*.2} ${-h*.7} -4 ${-h}Q${-w*.06} ${-h*.5} ${-w*.14} 0z" fill="${c2}" opacity=".7"/>${times(26,()=>{const u=rr(-.42,.42),m=h*(1-Math.abs(u)*2.1);return`<circle cx="${f(u*w)}" cy="${f(-rnd()*m*.9)}" r="${f(rr(1,2.4))}" fill="${rnd()<.5?'#5E584A':c2}" opacity=".7"/>`})}`;
/* the big plant: a mixing tower the trucks drive under */
const tower=`<path d="M-60 0L110 -8L130 2L-50 6z" fill="url(#hs-cast)"/><path d="M-56 0V-118M56 0V-118" stroke="#3B4643" stroke-width="9"/><path d="M-56 -8L-34 -104M56 -8L34 -104" stroke="#59645F" stroke-width="3.4"/><path d="M-70 -206H70V-112H-70z" fill="${G('white')}"/><path d="M-70 -206l10 -9H80l-10 9z" fill="#fff"/><path d="M70 -206l10 -9v94l-10 9z" fill="#98A19A"/><path d="M-70 -190H70v8H-70z" fill="#2F665C"/><path d="M-35 -182v70M0 -182v70M35 -182v70" stroke="#B3B8AE" stroke-width="1.6"/>${K.logo(-62,-168,.24,'#2F665C')}<path d="M18 -166h38v26H18z" fill="url(#hs-glass)"/><path d="M-22 -112H22L10 -88H-10z" fill="${G('steel')}"/><path d="M-70 -112H70v6H-70z" fill="#26302D"/>`;
const fence=times(7,i=>`<path d="M${i*34} 0V-30" stroke="#59645F" stroke-width="3"/>`)+`<path d="M0 -28H204M0 -8H204" stroke="#8E9C97" stroke-width="2"/>${times(24,i=>`<path d="M${i*8.6} -28l8 20M${i*8.6+8} -28l-8 20" stroke="#8E9C97" stroke-width=".7"/>`)}`;
/* a small footing form, the part of a hybrid job batched on site */
const footing=`<path d="M-40 0H34L48 -22H-26z" fill="#A9B1AC"/><path d="M-26 -22H48" stroke="#8A5C33" stroke-width="5"/><path d="M34 0L48 -22" stroke="#8A5C33" stroke-width="5"/><path d="M-44 -6H36V6H-44z" fill="#B27C46"/><path d="M-6 -10v-24M8 -10v-24M22 -12v-24" stroke="#6C4A33" stroke-width="2.4"/>`;
/* the existing plant a hybrid job would share, far off by the hills */
const far=`<path d="M-54 0H60V-26H-54z" fill="#A9B8B0"/><path d="M-54 -26l8 -9H52l8 9z" fill="#C7D1C8"/>${[-30,-8,14].map(x=>`<path d="M${x-8} -22V-64Q${x} -72 ${x+8} -64V-22z" fill="#DDE2D8"/><path d="M${x-8} -64Q${x} -72 ${x+8} -64z" fill="#6F8E85"/>`).join('')}<path d="M24 -26L50 -58" stroke="#8E9C97" stroke-width="5"/>`;

/* ---------- which machines each set-up uses: [name, art, x, y, size, from x, from y, how it arrives] ---------- */
const M=[
 ['far',far,520,318,1,0,0,'fade',[3]],
 ['s0',silo(50,176),34,350,1.4,0,0,'rise',[2]],['s1',silo(50,176),108,350,1.4,0,0,'rise',[2]],['s2',silo(50,176),182,350,1.4,0,0,'rise',[2]],['s3',silo(50,176),256,350,1.4,0,0,'rise',[2]],
 ['tower',tower,380,350,1.5,0,0,'rise',[2]],['bt',belt(150,268,'b0'),640,356,1,0,0,'grow',[2],-1],
 ['h1',heap(128,58,'#9A8F78','#C9BFA4'),650,372,1,0,0,'rise',[2]],['h2',heap(104,46,'#7B8488','#AAB3B5'),548,378,1,0,0,'rise',[2]],
 ['fence',fence,880,340,1,0,0,'fade',[1]],
 ['cab',cabin,800,352,1.6,420,0,'slide',[1]],['ms',silo(46,128),72,350,1.8,0,0,'rise',[1]],['bn',bin('#B9AE90','#DDD3B8'),206,356,1.4,0,-430,'slide',[1]],['mb',belt(172,118,'b1'),214,330,1,0,0,'grow',[1]],['dr',drumBox,432,268,1.5,0,-430,'slide',[1]],['md',belt(166,92,'b2'),496,340,1,0,0,'grow',[1]],['un',unit,432,358,1.5,0,-430,'slide',[1]],
 ['plant',K.plant(0),318,384,1.78,-620,0,'slide',[0,3]],
 ['k0',K.sack(0,0),54,392,.8,0,-430,'slide',[0]],['k1',K.sack(0,0),122,396,.8,0,-430,'slide',[0]],
 ['bug',`<g transform="scale(1.63)">${K.buggy}</g>${figure('pc',1,{hat:1,glove:'glove',skin:'s2',beard:1,pants:'navy',hair:'#17110E'})}`,0,0,1,0,0,'own',[0,1,3]],
 ['t0',truck(0),209,360,1,-700,0,'slide',[2],-1],['t1',truck(1),648,376,1.1,-1100,0,'slide',[2],-1],
 ['t2',truck(2,0),660,368,1.02,-1100,0,'slide',[3],-1],['ft',footing,842,410,1,0,0,'rise',[3]]];
const by=n=>M.find(m=>m[0]===n);
const NAME=['Portable','Modular','Industrial','Hybrid'],FOCUS=[330,390,420,560];

export function start(root){
 const view=root.querySelector('.yd-view'),svg=view.querySelector('svg'),cards=[...root.querySelectorAll('.pp-who>li')];
 const g=m=>`<g id="hs-m-${m[0]}">${m[1]}</g>`,back=g(by('far')),rest=M.filter(m=>m[0]!=='far'&&m[0]!=='bug').map(g).join('');
 const art=`${land(W,71,[[24,120],[560,96],[596,126],[860,112],[894,84],[1290,122]],-160)}${back}
 <path d="M-300 384Q300 372 940 388V410Q300 396 -300 408z" fill="#8D8673" opacity=".5"/>
 <g transform="translate(1066 322)"><path d="M-60 -172V-246M10 -172V-246M80 -172V-246M-64 -244H124M118 -178V-246M-60 -176L10 -244" stroke="#7E918B" stroke-width="5" fill="none"/><path d="M-86 0V-172H120V0z" fill="#D9DDD2"/><path d="M120 -172l16 -6V-4l-16 4z" fill="#9EABA4"/><path d="M-86 -172l16 -7H136l-16 7z" fill="#EEF0E6"/>${times(8,i=>`<path d="M${-72+i%4*48} ${i<4?-154:-78}h30v40h-30z" fill="url(#hs-pane)"/><path d="M${-57+i%4*48} ${i<4?-154:-78}v40" stroke="#fff" stroke-width="2.4"/>`)}<path d="M-86 -22H120M-86 -94H120" stroke="#B9C2B9" stroke-width="3"/></g>
 ${rest}${slabBase(X0,X1,SF,SB,SD,17)}<path id="hs-wet" fill="#A9B1AC"/><path id="hs-lines" stroke="#EEF1EB" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".7"/>${forms(X0,X1,SF,SB,SD)}<path id="hs-drop" d="M928 344Q946 348 954 382H930Q930 362 922 352z" fill="#8F9893"/><path id="hs-pour" fill="#8F9893"/>${g(by('bug'))}
 <g id="hs-hand">${figure('pa',1,{hat:1,glove:'glove',skin:'s3',belt:1,pants:'denim',hair:'#2A1C14'})}</g><g id="hs-flt"></g>${figure('pb',-1,{hat:1,glove:'glove',skin:'s4',boots:'rubber',sleeve:'navy',cut:'long',hair:'#15100E'})}
 ${turf(-20,W+20,421,1.15,5)}<g id="hs-name"><rect id="hs-nr" y="-19" height="38" rx="7" fill="${INK}"/><rect id="hs-nb" x="3" y="-16" height="32" rx="5" fill="none" stroke="${LIME}" stroke-width="1.4" opacity=".75"/><text id="hs-nt" y="6.6" text-anchor="middle" font-family="Noto Sans,Arial,sans-serif" font-weight="700" font-size="19" fill="#fff"></text></g>`;
 svg.innerHTML=`<defs>${defs(P)}</defs>`+own(P,art);const el=find(svg,P);people(el,['pa','pb','pc']);
 const S={T:0,cx:FOCUS[0],px:196,nw:120},V=Object.fromEntries(M.map(m=>[m[0],{v:0}]));let shape=3,sel=0,auto=true,left=7,cam=null,want=0;
 const label=i=>{const w=NAME[i].length*11.4+34;el.nt.textContent=NAME[i];el.nt.setAttribute('x',f(w/2));el.nr.setAttribute('width',w);el.nb.setAttribute('width',w-6);S.nw=w};
 function draw(){const T=S.T,w=(s,o=0)=>Math.sin(TAU*T/s+o);
  for(const[n,,x,y,s,dx,dy,how,,flipX]of M){const v=V[n].v,e=el['m-'+n];if(how==='own')continue;show(e,v>.004);if(v<=.004)continue;const q=ease(v);
   let X=x+dx*(1-v),Y=y+dy*(1-ease(v)),sx=s,sy=s,o=1;if(how==='rise')sy=s*Math.max(.01,q);if(how==='fade')o=v;if(how==='grow'){sx=s*Math.max(.02,q);sy=sx}
   e.setAttribute('transform',`translate(${f(X)} ${f(Y)}) scale(${(flipX?-sx:sx).toFixed(3)} ${sy.toFixed(3)})`);e.setAttribute('opacity',o.toFixed(2))}
  for(const n of['b0','b1','b2'])el[n].setAttribute('stroke-dashoffset',f(-T*26));for(const n of[0,1,2]){const v=V['t'+n].v,go=v>.01&&v<.99?1:0;if(v>.004)roll(P,n,(n?-1100:-700)*(v-1),T,{go,ext:n?clamp(v*8-7):0,pour:n&&v>.97?1:0,spin:30})}
  /* the industrial trucks load and leave in turn; elsewhere a tracked buggy carries each batch to the slab */
  const b=V.bug.v,from=612,end=sel===3?672:812,k=(T%9)/9,go=ease(clamp((k-.14)/.3)),home=ease(clamp((k-.6)/.32)),x=mix(from,end,go-home),tip=ease(clamp((k-.46)/.05))*ease(clamp((.6-k)/.05));
  show(el['m-bug'],b>.01);at(el['m-bug'],x-900*(1-ease(b)),404);el.tub.setAttribute('transform',`rotate(${f(48*tip)} ${TIP})`);const full=k>.08&&k<.5;show(el.ld,full);el.tread.setAttribute('stroke-dashoffset',f(-x));
  {const c=1.63,X=RIDE[0]*c,Y=RIDE[1]*c-GY;pose('pc',{hip:[X,Y+318],lean:5+3*tip,head:2*w(3.9),hf:[X+26,Y+322],hb:[X+22,Y+327],ff:[X+9,Y+GY],fb:[X-9,Y+GY-1]})}
  const dp=tip*b*(k<.56?1:0);show(el.drop,dp>.3);el.drop.setAttribute('transform',`translate(${f(x-806)} ${sel===3?14:4})`);
  show(el.pour,Math.max(V.t1.v,V.t2.v)>.97);el.pour.setAttribute('d',`M944 346Q954 348 958 362L${f(964+w(1.3))} 384H948Q950 364 940 354z`);
  /* the crew keeps finishing the same slab */
  const s=.82;el.wet.setAttribute('d',`M${X0} ${SF}H${X1}L${X1+SD} ${SB}H${X0+SD}z`);const r=.5-.5*Math.cos(TAU*T/5.4),bl=[mix(1160,1050,r),mix(368,364,r)],hf=[mix(1262,1232,r),mix(312,306,r)],hb=[hf[0]+20,hf[1]-8];
  el.lines.setAttribute('d',times(5,i=>`M${f(1040+i*8)} ${SF-8-i*9}H${f(X1-10+i*7)}`));el.flt.innerHTML=own(P,floatArt([hb[0]+12,hb[1]-5],bl));
  pose('pb',{hip:[mix(1292,1274,r),313],lean:mix(-4,-12,r),head:2,hf,hb,ff:[1272,GY+4],fb:[1300,GY+2]});
  /* someone looks after the plant */
  const px=[172,212,560,172][sel];S.px+=(px-S.px)*.12;const hx=S.px;stand('pa',hx,{lean:3,head:1.5*w(3.3)-3,hf:[hx+mix(22,34,.5+.5*w(4)),mix(322,296,.5+.5*w(4))],hb:[hx+6,334],hip:[hx,315],ff:[hx+12,GY+8],fb:[hx-11,GY+6]});show(el.hand,true);
  const wide=shape>2.4,vh=wide?W/shape:470,vw=wide?W:vh*shape,cx=clamp(wide?W/2:S.cx,vw/2,W-vw/2),x0=cx-vw/2;svg.setAttribute('viewBox',`${f(x0)} ${f(436-vh)} ${f(vw)} ${f(vh)}`);const z=wide?1:1.45;el.name.setAttribute('transform',wide?`translate(${f(x0+W/2-S.nw/2)} ${f(470-vh)})`:`translate(${f(x0+21)} ${f(436-vh+112)}) scale(${z})`)}

 const c=clock(view,d=>{S.T+=d;if(auto&&(left-=d)<=0){left=7;pick((sel+1)%4)}},draw);
 let timers=[];
 function pick(i,user){if(user)auto=false;sel=want=i;label(i);cards.forEach((e,k)=>{e.classList.toggle('on',k===i);e.querySelector('button').setAttribute('aria-pressed',k===i)});
  let n=0;for(const m of M){const on=m[8].includes(i),q=V[m[0]];if(on===(q.to===1))continue;q.to=on?1:0;q.a?.pause?.();q.a=tween(q,{v:q.to},{duration:on?1100:520,delay:on?420+110*n++:0,ease:on?'outCubic':'inCubic',onUpdate:draw})}
  cam?.pause?.();cam=tween(S,{cx:FOCUS[i]},{duration:1000,onUpdate:draw});c.wake()}
 cards.forEach((e,i)=>{const b=e.querySelector('button');b.disabled=false;b.addEventListener('click',()=>pick(i,true))});
 const phone=matchMedia('(max-width:820px)');const read=new IntersectionObserver(es=>{if(!phone.matches)return;for(const e of es)if(e.isIntersecting)pick(cards.indexOf(e.target),true)},{rootMargin:'-58% 0px -30% 0px'});cards.forEach(e=>read.observe(e));
 root.classList.add('js');label(0);for(const m of M)if(m[8].includes(0))Object.assign(V[m[0]],{v:1,to:1});pick(0);
 new ResizeObserver(()=>{const a=view.clientWidth,h=view.clientHeight;if(a&&h){shape=a/h;draw()}}).observe(view);
 window.__obSetups={S,V,set:i=>pick(i,true),clock:c}}
